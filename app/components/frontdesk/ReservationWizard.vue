<script setup lang="ts">
import type {
  AvailabilityResponse,
  AvailableRoom,
  RoomSearchCriteria,
} from '~/types/availability'
import type {
  CreateFrontDeskReservationPayload,
  FrontDeskBookingSource,
  FrontDeskReservationResult,
  FrontDeskReservationStatus,
} from '~/types/frontdeskReservation'
import { getRoomAvailability } from '~/services/availabilityService'
import { createFrontDeskReservation } from '~/services/frontDeskReservationService'
import { isNormalizedApiError } from '~/utils/normalizeApiError'
import { validateRoomSearch } from '~/utils/searchValidation'

type WizardStep = 1 | 2 | 3 | 4

const steps: Array<{ number: WizardStep; label: string }> = [
  { number: 1, label: 'Room Selection' },
  { number: 2, label: 'Guest Info' },
  { number: 3, label: 'Price Calculation' },
  { number: 4, label: 'Confirmation' },
]

const formatDateInput = (date: Date): string => {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

const getDefaultDates = () => {
  const start = new Date()
  const end = new Date(start)
  end.setDate(start.getDate() + 3)
  return {
    today: formatDateInput(start),
    checkOut: formatDateInput(end),
  }
}

const defaults = getDefaultDates()
const currentStep = ref<WizardStep>(1)

// Step 1: Stay Criteria & Room Selection (Shared Issue #8 Contract)
const criteria = reactive<RoomSearchCriteria>({
  checkIn: defaults.today,
  checkOut: defaults.checkOut,
  adults: 2,
  children: 0,
  rooms: 1,
})

const loadingAvailability = ref(false)
const availabilityError = ref('')
const availabilityResponse = ref<AvailabilityResponse | null>(null)
const selectedRoomTypeId = ref<number | string | null>(null)
const step1Errors = ref<Record<string, string>>({})

// Step 2: Guest Info
const bookingSource = ref<FrontDeskBookingSource>('WALK_IN')
const guestForm = reactive({
  fullName: '',
  phone: '',
  email: '',
  idNumber: '',
})
const specialRequests = ref('')
const guestErrors = ref<Record<string, string>>({})
const pendingIntentNotice = ref('')

// Step 3 & 4: Review, Submission & Confirmation
const staffConfirmed = ref(false)
const isSubmitting = ref(false)
const submittingMode = ref<FrontDeskReservationStatus | null>(null)
const pendingDialogOpen = ref(false)
const submitError = ref('')
const idempotencyKey = ref('')
const confirmedReservation = ref<FrontDeskReservationResult | null>(null)

const generateRequestKey = (): string => {
  if (import.meta.client && typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `fd-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

// Computed helpers
const totalGuests = computed(() => Number(criteria.adults) + Number(criteria.children))

const nightsCount = computed(() => {
  if (!criteria.checkIn || !criteria.checkOut) return 0
  const start = new Date(`${criteria.checkIn}T00:00:00`)
  const end = new Date(`${criteria.checkOut}T00:00:00`)
  const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  return diff > 0 ? diff : 0
})

const availableRooms = computed<AvailableRoom[]>(
  () => availabilityResponse.value?.rooms ?? [],
)

const selectedRoom = computed<AvailableRoom | null>(() => {
  if (selectedRoomTypeId.value === null) return null
  return (
    availableRooms.value.find(
      (room) => String(room.roomTypeId) === String(selectedRoomTypeId.value),
    ) ?? null
  )
})

const estimatedTotal = computed(() => {
  if (!selectedRoom.value) return 0
  const nightly = selectedRoom.value.price.perNight
  const quoted = selectedRoom.value.price.amount
  if (nightly > 0 && nightsCount.value > 0) {
    const calculated = nightly * nightsCount.value * Number(criteria.rooms)
    return quoted > nightly ? quoted : calculated
  }
  return quoted
})

const isRoomEligible = (room: AvailableRoom): boolean => {
  if (room.availabilityStatus === 'UNAVAILABLE') return false
  if (room.availableQuantity < criteria.rooms) return false
  if (room.maxGuests * criteria.rooms < totalGuests.value) return false
  return true
}

const getIneligibleReason = (room: AvailableRoom): string => {
  if (room.availabilityStatus === 'UNAVAILABLE' || room.availableQuantity <= 0) {
    return 'Unavailable'
  }
  if (room.availableQuantity < criteria.rooms) {
    return `Only ${room.availableQuantity} left`
  }
  if (room.maxGuests * criteria.rooms < totalGuests.value) {
    return `Max ${room.maxGuests * criteria.rooms} guests`
  }
  return ''
}

const formatBedSummary = (room: AvailableRoom): string => {
  const parts: string[] = []
  if (room.beds?.length) {
    parts.push(
      room.beds
        .map((b) => (b.quantity > 1 ? `${b.quantity} ${b.bedType} Beds` : `${b.bedType} Bed`))
        .join(', '),
    )
  }
  parts.push(`Max ${room.maxGuests} Guest${room.maxGuests === 1 ? '' : 's'}`)
  parts.push(`${room.availableQuantity} Available`)
  return parts.join(' · ')
}

const formatCurrency = (amount: number, currency = 'USD'): string => {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount)
  } catch {
    return `${currency} ${amount.toFixed(2)}`
  }
}

const extractErrorMessage = (err: unknown, fallback: string): string => {
  if (isNormalizedApiError(err)) return err.message
  if (err instanceof Error) return err.message
  return fallback
}

// Fetch availability using Issue #8 shared contract
const fetchAvailability = async (): Promise<void> => {
  const errors = validateRoomSearch({ ...criteria })
  step1Errors.value = { ...errors }

  if (Object.keys(errors).length > 0) {
    availabilityResponse.value = null
    selectedRoomTypeId.value = null
    return
  }

  availabilityError.value = ''
  loadingAvailability.value = true

  try {
    const response = await getRoomAvailability({ ...criteria })
    availabilityResponse.value = response

    const stillValid = response.rooms.find(
      (r) => String(r.roomTypeId) === String(selectedRoomTypeId.value) && isRoomEligible(r),
    )

    if (!stillValid) {
      const firstEligible = response.rooms.find((r) => isRoomEligible(r))
      selectedRoomTypeId.value = firstEligible ? firstEligible.roomTypeId : null
    }
  } catch (err: unknown) {
    availabilityError.value = extractErrorMessage(
      err,
      'Unable to retrieve room availability. Please try again.',
    )
  } finally {
    loadingAvailability.value = false
  }
}

onMounted(() => {
  idempotencyKey.value = generateRequestKey()
  fetchAvailability()
})

watch(
  () => [criteria.checkIn, criteria.checkOut, criteria.adults, criteria.children, criteria.rooms],
  () => {
    staffConfirmed.value = false
    fetchAvailability()
  },
)

const selectRoom = (room: AvailableRoom): void => {
  if (!isRoomEligible(room)) return
  selectedRoomTypeId.value = room.roomTypeId
  step1Errors.value.room = ''
  submitError.value = ''
}

// Validations
const validateStep1 = (): boolean => {
  const errors: Record<string, string> = { ...validateRoomSearch({ ...criteria }) }

  if (!selectedRoom.value || !isRoomEligible(selectedRoom.value)) {
    errors.room = 'Please select an available room to continue.'
  }

  step1Errors.value = errors
  return Object.keys(errors).length === 0
}

const validateGuestInfo = (): boolean => {
  const errors: Record<string, string> = {}

  if (!guestForm.fullName.trim()) {
    errors.fullName = 'Guest full name is required.'
  }

  const trimmedPhone = guestForm.phone.trim()
  if (!trimmedPhone) {
    errors.phone = 'Phone number is required.'
  } else if (!/^[+\d\s()-]{7,20}$/.test(trimmedPhone)) {
    errors.phone = 'Please enter a valid phone number.'
  }

  const trimmedEmail = guestForm.email.trim()
  if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.'
  }

  guestErrors.value = errors
  return Object.keys(errors).length === 0
}

// Navigation
const goBack = (): void => {
  submitError.value = ''
  pendingIntentNotice.value = ''
  if (currentStep.value === 2) currentStep.value = 1
  else if (currentStep.value === 3) currentStep.value = 2
}

const handleNext = async (): Promise<void> => {
  submitError.value = ''
  pendingIntentNotice.value = ''

  if (currentStep.value === 1) {
    if (!validateStep1()) return
    currentStep.value = 2
    return
  }

  if (currentStep.value === 2) {
    if (!validateGuestInfo()) return
    staffConfirmed.value = false
    currentStep.value = 3
    return
  }

  if (currentStep.value === 3) {
    await submitReservation('CONFIRMED')
  }
}

const handleSavePendingClick = (): void => {
  submitError.value = ''

  if (currentStep.value === 1) {
    if (!validateStep1()) return
    pendingIntentNotice.value =
      'Enter guest name and phone number below, then click "Save Pending Reservation".'
    currentStep.value = 2
    return
  }

  if (!validateGuestInfo()) return
  pendingDialogOpen.value = true
}

const confirmSavePending = async (): Promise<void> => {
  pendingDialogOpen.value = false
  await submitReservation('PENDING')
}

// Submit with mandatory backend availability recheck
const submitReservation = async (status: FrontDeskReservationStatus): Promise<void> => {
  if (isSubmitting.value || confirmedReservation.value) return
  if (!selectedRoom.value) return
  if (status === 'CONFIRMED' && !staffConfirmed.value) return

  submitError.value = ''
  isSubmitting.value = true
  submittingMode.value = status

  try {
    const freshAvailability = await getRoomAvailability({ ...criteria })
    availabilityResponse.value = freshAvailability

    const matchedRoom = freshAvailability.rooms.find(
      (r) => String(r.roomTypeId) === String(selectedRoomTypeId.value),
    )

    if (!matchedRoom || !isRoomEligible(matchedRoom)) {
      selectedRoomTypeId.value = null
      staffConfirmed.value = false
      availabilityError.value =
        'The selected room is no longer available for these dates. Please choose another available option.'
      currentStep.value = 1
      return
    }

    const payload: CreateFrontDeskReservationPayload = {
      bookingSource: bookingSource.value,
      reservationStatus: status,
      guest: {
        fullName: guestForm.fullName.trim(),
        phone: guestForm.phone.trim(),
        email: guestForm.email.trim() || undefined,
        idNumber: guestForm.idNumber.trim() || undefined,
      },
      checkIn: criteria.checkIn,
      checkOut: criteria.checkOut,
      roomTypeId: matchedRoom.roomTypeId,
      roomQuantity: Number(criteria.rooms),
      adults: Number(criteria.adults),
      children: Number(criteria.children),
      specialRequests: specialRequests.value.trim() || undefined,
    }

    const result = await createFrontDeskReservation(payload, idempotencyKey.value)
    confirmedReservation.value = result
    currentStep.value = 4
  } catch (err: unknown) {
    submitError.value = extractErrorMessage(
      err,
      'Failed to create reservation. Please verify the details and try again.',
    )
  } finally {
    isSubmitting.value = false
    submittingMode.value = null
  }
}

const startNewReservation = (): void => {
  const nextDefaults = getDefaultDates()
  criteria.checkIn = nextDefaults.today
  criteria.checkOut = nextDefaults.checkOut
  criteria.adults = 2
  criteria.children = 0
  criteria.rooms = 1
  bookingSource.value = 'WALK_IN'
  guestForm.fullName = ''
  guestForm.phone = ''
  guestForm.email = ''
  guestForm.idNumber = ''
  specialRequests.value = ''
  step1Errors.value = {}
  guestErrors.value = {}
  availabilityError.value = ''
  pendingIntentNotice.value = ''
  staffConfirmed.value = false
  submitError.value = ''
  confirmedReservation.value = null
  idempotencyKey.value = generateRequestKey()
  currentStep.value = 1
}
</script>

<template>
  <div class="space-y-5">
    <!-- 4-Step Wizard Stepper -->
    <nav
      aria-label="Reservation progress"
      class="rounded-2xl border border-[#EAE6DF] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
    >
      <ol class="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <li
          v-for="step in steps"
          :key="step.number"
          :class="[
            'flex items-center gap-3 rounded-xl border px-4 py-3 transition-colors',
            currentStep === step.number
              ? 'border-[#1E293B] bg-[#1E293B] text-white'
              : currentStep > step.number
                ? 'border-[#E6E2DA] bg-[#F7F5F0] text-[#1E293B]'
                : 'border-[#EEEAE2] bg-[#F8F6F2] text-[#475569]',
          ]"
        >
          <span
            :class="[
              'flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
              currentStep === step.number
                ? 'bg-[#C8B08A] text-[#1E293B]'
                : currentStep > step.number
                  ? 'bg-emerald-600 text-white'
                  : 'border border-[#E2DDD4] bg-white text-[#64748B]',
            ]"
          >
            {{ currentStep > step.number ? '✓' : step.number }}
          </span>
          <span class="truncate text-sm font-medium">
            {{ step.label }}
          </span>
        </li>
      </ol>
    </nav>

    <!-- STEP 1: Room Selection -->
    <section
      v-if="currentStep === 1"
      class="rounded-2xl border border-[#EAE6DF] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-7"
    >
      <div class="border-b border-[#EFECE6] pb-4">
        <h2 class="font-serif text-2xl font-bold text-[#1E293B]">
          Step 1: Room Selection
        </h2>
        <p class="mt-1 text-sm text-[#64748B]">
          Select stay dates, guest count, and an available room.
        </p>
      </div>

      <!-- Date & Guest Inputs -->
      <div class="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
        <CommonBaseInput
          v-model="criteria.checkIn"
          label="Check-in Date"
          type="date"
          required
          :error="step1Errors.checkIn"
        />

        <CommonBaseInput
          v-model="criteria.checkOut"
          label="Check-out Date"
          type="date"
          required
          :error="step1Errors.checkOut"
        />

        <div>
          <CommonFormLabel for-id="guest-count" required>
            Number of Guests
          </CommonFormLabel>
          <select
            id="guest-count"
            v-model.number="criteria.adults"
            class="mt-1 w-full rounded-lg border border-[#E2E6EC] bg-white px-3.5 py-2.5 text-sm text-[#1E293B] focus:border-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#1E293B]/10"
          >
            <option v-for="n in 6" :key="n" :value="n">
              {{ n }} {{ n === 1 ? 'Guest' : 'Guests' }}
            </option>
          </select>
          <CommonValidationMessage id="guest-count-error" :message="step1Errors.adults" />
        </div>
      </div>

      <!-- Available Rooms Section -->
      <div class="mt-6">
        <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 class="text-sm font-semibold text-[#1E293B]">Available Rooms</h3>

          <div class="flex items-center gap-3 text-xs text-[#64748B]">
            <label class="inline-flex items-center gap-1.5">
              <span>Rooms:</span>
              <select
                v-model.number="criteria.rooms"
                class="rounded-md border border-[#E2E6EC] bg-white px-2 py-1 text-xs font-medium text-[#1E293B] focus:border-[#1E293B] focus:outline-none"
              >
                <option v-for="r in 5" :key="r" :value="r">{{ r }}</option>
              </select>
            </label>

            <CommonBaseButton
              variant="outline"
              size="sm"
              :loading="loadingAvailability"
              @click="fetchAvailability"
            >
              Refresh
            </CommonBaseButton>
          </div>
        </div>

        <div
          v-if="availabilityError"
          class="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
          role="alert"
        >
          {{ availabilityError }}
        </div>

        <div
          v-if="loadingAvailability && availableRooms.length === 0"
          class="grid grid-cols-1 gap-4 md:grid-cols-2"
        >
          <div
            v-for="i in 2"
            :key="i"
            class="h-28 animate-pulse rounded-xl border border-[#ECE8E0] bg-[#F8F6F2]"
          />
        </div>

        <CommonEmptyState
          v-else-if="availableRooms.length === 0"
          title="No available rooms found"
          description="Try selecting different check-in/check-out dates or adjusting guest count."
        />

        <div v-else class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <button
            v-for="room in availableRooms"
            :key="room.roomTypeId"
            type="button"
            :disabled="!isRoomEligible(room)"
            :aria-pressed="String(selectedRoomTypeId) === String(room.roomTypeId)"
            :class="[
              'flex items-start justify-between gap-4 rounded-xl border p-4 text-left transition',
              !isRoomEligible(room)
                ? 'cursor-not-allowed border-[#ECE8E0] bg-[#FAF9F6] opacity-60'
                : String(selectedRoomTypeId) === String(room.roomTypeId)
                  ? 'border-[#1E293B] bg-white ring-1 ring-[#1E293B]'
                  : 'border-[#E6E2DA] bg-white hover:border-[#94A3B8]',
            ]"
            @click="selectRoom(room)"
          >
            <div class="flex items-start gap-3">
              <span
                :class="[
                  'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition',
                  String(selectedRoomTypeId) === String(room.roomTypeId) && isRoomEligible(room)
                    ? 'border-[#1E293B] bg-[#1E293B]'
                    : 'border-[#CBD5E1] bg-white',
                ]"
              >
                <span
                  v-if="String(selectedRoomTypeId) === String(room.roomTypeId) && isRoomEligible(room)"
                  class="h-1.5 w-1.5 rounded-full bg-white"
                />
              </span>

              <div>
                <p class="text-sm font-semibold text-[#1E293B]">
                  {{ room.roomName }}
                </p>
                <p class="mt-0.5 text-xs text-[#64748B]">
                  {{ formatBedSummary(room) }}
                </p>

                <div class="mt-2.5 flex flex-wrap items-center gap-2">
                  <span
                    :class="[
                      'inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium',
                      !isRoomEligible(room)
                        ? 'bg-red-50 text-red-700'
                        : room.availabilityStatus === 'LIMITED'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-emerald-50 text-emerald-700',
                    ]"
                  >
                    {{
                      !isRoomEligible(room)
                        ? getIneligibleReason(room)
                        : room.availabilityStatus === 'LIMITED'
                          ? 'Limited'
                          : 'Ready'
                    }}
                  </span>
                </div>
              </div>
            </div>

            <div class="shrink-0 text-right">
              <span class="text-sm font-bold text-[#1E293B]">
                {{ formatCurrency(room.price.perNight, room.price.currency) }}/nt
              </span>
            </div>
          </button>
        </div>

        <CommonValidationMessage id="room-selection-error" :message="step1Errors.room" />
      </div>
    </section>

    <!-- STEP 2: Guest Info -->
    <section
      v-else-if="currentStep === 2"
      class="rounded-2xl border border-[#EAE6DF] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-7"
    >
      <div class="border-b border-[#EFECE6] pb-4">
        <h2 class="font-serif text-2xl font-bold text-[#1E293B]">
          Step 2: Guest Info
        </h2>
        <p class="mt-1 text-sm text-[#64748B]">
          Enter walk-in or manual booking guest details.
        </p>
      </div>

      <div
        v-if="pendingIntentNotice"
        class="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800"
      >
        {{ pendingIntentNotice }}
      </div>

      <div class="mt-5 space-y-5">
        <div>
          <CommonFormLabel>Booking Source</CommonFormLabel>
          <div class="mt-1.5 flex flex-wrap gap-2">
            <CommonBaseButton
              v-for="src in ([
                { value: 'WALK_IN', label: 'Walk-In' },
                { value: 'PHONE', label: 'Phone' },
                { value: 'DIRECT_MANUAL', label: 'Direct Manual' },
              ] as const)"
              :key="src.value"
              size="sm"
              :variant="bookingSource === src.value ? 'primary' : 'outline'"
              @click="bookingSource = src.value"
            >
              {{ src.label }}
            </CommonBaseButton>
          </div>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <CommonBaseInput
            v-model="guestForm.fullName"
            label="Guest Full Name"
            placeholder="e.g. Sokha Chan"
            autocomplete="name"
            required
            :error="guestErrors.fullName"
          />

          <CommonBaseInput
            v-model="guestForm.phone"
            label="Phone Number"
            type="tel"
            placeholder="e.g. +855 12 345 678"
            autocomplete="tel"
            required
            :error="guestErrors.phone"
          />

          <CommonBaseInput
            v-model="guestForm.email"
            label="Email Address"
            type="email"
            hint="Optional"
            placeholder="guest@example.com"
            autocomplete="email"
            :error="guestErrors.email"
          />

          <CommonBaseInput
            v-model="guestForm.idNumber"
            label="ID / Passport Number"
            hint="Optional"
            placeholder="National ID or Passport"
          />
        </div>

        <div>
          <CommonFormLabel for-id="special-requests" hint="Optional">
            Special Requests
          </CommonFormLabel>
          <textarea
            id="special-requests"
            v-model="specialRequests"
            rows="3"
            placeholder="Early check-in, extra pillow, quiet floor..."
            class="mt-1 w-full rounded-lg border border-[#E2E6EC] px-3.5 py-2.5 text-sm text-[#1E293B] focus:border-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#1E293B]/10"
          />
        </div>
      </div>

      <div
        v-if="submitError"
        class="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        role="alert"
      >
        {{ submitError }}
      </div>
    </section>

    <!-- STEP 3: Price Calculation & Staff Confirmation -->
    <section
      v-else-if="currentStep === 3 && selectedRoom"
      class="rounded-2xl border border-[#EAE6DF] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-7"
    >
      <div class="border-b border-[#EFECE6] pb-4">
        <h2 class="font-serif text-2xl font-bold text-[#1E293B]">
          Step 3: Price Calculation
        </h2>
        <p class="mt-1 text-sm text-[#64748B]">
          Review stay summary, pricing breakdown, and confirm reservation details.
        </p>
      </div>

      <div class="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div class="rounded-xl border border-[#ECE8E0] bg-[#FAF9F6] p-4">
          <h3 class="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Guest & Stay Summary
          </h3>
          <dl class="mt-3 space-y-2 text-sm">
            <div class="flex justify-between gap-2">
              <dt class="text-[#64748B]">Guest Name</dt>
              <dd class="font-medium text-[#1E293B]">{{ guestForm.fullName }}</dd>
            </div>
            <div class="flex justify-between gap-2">
              <dt class="text-[#64748B]">Phone</dt>
              <dd class="font-medium text-[#1E293B]">{{ guestForm.phone }}</dd>
            </div>
            <div v-if="guestForm.email" class="flex justify-between gap-2">
              <dt class="text-[#64748B]">Email</dt>
              <dd class="font-medium text-[#1E293B]">{{ guestForm.email }}</dd>
            </div>
            <div class="flex justify-between gap-2">
              <dt class="text-[#64748B]">Source</dt>
              <dd class="font-medium text-[#1E293B]">{{ bookingSource.replace('_', ' ') }}</dd>
            </div>
            <div class="flex justify-between gap-2">
              <dt class="text-[#64748B]">Stay Dates</dt>
              <dd class="font-medium text-[#1E293B]">
                {{ criteria.checkIn }} → {{ criteria.checkOut }}
              </dd>
            </div>
            <div class="flex justify-between gap-2">
              <dt class="text-[#64748B]">Guests & Rooms</dt>
              <dd class="font-medium text-[#1E293B]">
                {{ criteria.adults }} Guest(s) · {{ criteria.rooms }} Room(s)
              </dd>
            </div>
          </dl>
        </div>

        <div class="rounded-xl border border-[#ECE8E0] bg-[#FAF9F6] p-4">
          <h3 class="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Price Breakdown
          </h3>
          <dl class="mt-3 space-y-2 text-sm">
            <div class="flex justify-between gap-2">
              <dt class="text-[#64748B]">Selected Room</dt>
              <dd class="font-medium text-[#1E293B]">{{ selectedRoom.roomName }}</dd>
            </div>
            <div class="flex justify-between gap-2">
              <dt class="text-[#64748B]">Nightly Rate</dt>
              <dd class="font-medium text-[#1E293B]">
                {{ formatCurrency(selectedRoom.price.perNight, selectedRoom.price.currency) }}/nt
              </dd>
            </div>
            <div class="flex justify-between gap-2">
              <dt class="text-[#64748B]">Duration</dt>
              <dd class="font-medium text-[#1E293B]">
                {{ nightsCount }} night{{ nightsCount === 1 ? '' : 's' }} × {{ criteria.rooms }} room(s)
              </dd>
            </div>
            <div class="flex justify-between gap-2 border-t border-[#E6E2DA] pt-3">
              <dt class="font-semibold text-[#1E293B]">Total Amount</dt>
              <dd class="text-lg font-bold text-[#1E293B]">
                {{ formatCurrency(estimatedTotal, selectedRoom.price.currency) }}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div
        v-if="specialRequests.trim()"
        class="mt-4 rounded-xl border border-[#ECE8E0] px-4 py-3 text-sm"
      >
        <span class="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
          Special Requests
        </span>
        <p class="mt-1 text-[#1E293B]">{{ specialRequests }}</p>
      </div>

      <!-- Mandatory Staff Confirmation -->
      <label class="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-[#E6E2DA] bg-[#FAF9F6] p-4 text-sm">
        <input
          v-model="staffConfirmed"
          type="checkbox"
          :disabled="isSubmitting"
          class="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] text-[#1E293B] focus:ring-[#1E293B]"
        />
        <span class="text-[#1E293B]">
          I confirm that guest details, room selection, stay dates, and pricing have been verified. Live availability will be rechecked before creating the reservation.
        </span>
      </label>

      <div
        v-if="submitError"
        class="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        role="alert"
      >
        {{ submitError }}
      </div>
    </section>

    <!-- STEP 3 fallback: selection lost before review -->
    <section
      v-else-if="currentStep === 3"
      class="rounded-2xl border border-[#EAE6DF] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-7"
    >
      <CommonEmptyState
        title="Room selection is no longer valid"
        description="The selected room is no longer available for these dates. Please choose another available option."
      />
      <div class="mt-5 flex justify-end">
        <CommonBaseButton variant="primary" @click="currentStep = 1">
          Choose a Room
        </CommonBaseButton>
      </div>
    </section>

    <!-- STEP 4: Confirmation -->
    <section
      v-else-if="currentStep === 4 && confirmedReservation"
      class="rounded-2xl border border-[#EAE6DF] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-7"
    >
      <div class="flex items-start gap-3 border-b border-[#EFECE6] pb-4">
        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-lg font-bold text-emerald-700">
          ✓
        </div>
        <div>
          <h2 class="font-serif text-2xl font-bold text-[#1E293B]">
            Step 4: Confirmation
          </h2>
          <p class="mt-0.5 text-sm text-[#64748B]">
            Booking Reference:
            <span class="font-mono font-semibold text-[#1E293B]">
              {{ confirmedReservation.bookingReference }}
            </span>
          </p>
        </div>
      </div>

      <dl class="mt-5 grid grid-cols-1 gap-4 rounded-xl border border-[#ECE8E0] bg-[#FAF9F6] p-5 text-sm sm:grid-cols-2">
        <div>
          <dt class="text-xs text-[#64748B]">Guest</dt>
          <dd class="mt-0.5 font-medium text-[#1E293B]">
            {{ confirmedReservation.guest.fullName }} ({{ confirmedReservation.guest.phone }})
          </dd>
        </div>
        <div>
          <dt class="text-xs text-[#64748B]">Status</dt>
          <dd class="mt-0.5">
            <span
              :class="[
                'inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold',
                confirmedReservation.status === 'PENDING'
                  ? 'bg-amber-50 text-amber-700'
                  : 'bg-emerald-50 text-emerald-700',
              ]"
            >
              {{ confirmedReservation.status }}
            </span>
          </dd>
        </div>
        <div>
          <dt class="text-xs text-[#64748B]">Room</dt>
          <dd class="mt-0.5 font-medium text-[#1E293B]">
            {{ confirmedReservation.roomName }} × {{ confirmedReservation.roomQuantity }}
          </dd>
        </div>
        <div>
          <dt class="text-xs text-[#64748B]">Stay Dates</dt>
          <dd class="mt-0.5 font-medium text-[#1E293B]">
            {{ confirmedReservation.checkIn }} → {{ confirmedReservation.checkOut }}
          </dd>
        </div>
        <div>
          <dt class="text-xs text-[#64748B]">Total Amount</dt>
          <dd class="mt-0.5 text-base font-bold text-[#1E293B]">
            {{ formatCurrency(confirmedReservation.totalAmount, confirmedReservation.currency) }}
          </dd>
        </div>
      </dl>

      <div class="mt-6 flex flex-wrap items-center justify-end gap-3">
        <CommonBaseButton variant="outline" @click="navigateTo('/frontdesk/dashboard')">
          Back to Dashboard
        </CommonBaseButton>
        <CommonBaseButton variant="primary" @click="startNewReservation">
          Create Another Reservation
        </CommonBaseButton>
      </div>
    </section>

    <!-- Bottom Action Bar (Steps 1–3) -->
    <div
      v-if="currentStep !== 4"
      class="flex flex-wrap items-center justify-between gap-3 pt-1"
    >
      <CommonBaseButton
        variant="outline"
        :disabled="currentStep === 1 || isSubmitting"
        @click="goBack"
      >
        Back
      </CommonBaseButton>

      <div class="flex flex-wrap items-center gap-3">
        <CommonBaseButton
          variant="outline"
          :disabled="isSubmitting || loadingAvailability"
          :loading="isSubmitting && submittingMode === 'PENDING'"
          @click="handleSavePendingClick"
        >
          Save Pending Reservation
        </CommonBaseButton>

        <CommonBaseButton
          variant="primary"
          :loading="isSubmitting && submittingMode === 'CONFIRMED'"
          :disabled="
            isSubmitting ||
            loadingAvailability ||
            (currentStep === 1 && (!selectedRoom || !isRoomEligible(selectedRoom))) ||
            (currentStep === 3 && !staffConfirmed)
          "
          @click="handleNext"
        >
          {{ currentStep === 3 ? 'Confirm Reservation' : 'Next' }}
        </CommonBaseButton>
      </div>
    </div>

    <!-- Confirm Dialog for Pending Reservation -->
    <CommonConfirmDialog
      v-model="pendingDialogOpen"
      title="Save Pending Reservation"
      message="This will recheck room availability and save the booking with PENDING status until finalized."
      @confirm="confirmSavePending"
      @cancel="pendingDialogOpen = false"
    />
  </div>
</template>
