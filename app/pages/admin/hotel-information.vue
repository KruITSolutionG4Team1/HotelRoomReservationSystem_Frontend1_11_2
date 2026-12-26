<script setup lang="ts">
import type { HotelSettings, UpdateHotelSettingsPayload } from '~/types/hotelAdmin'
import { getHotelSettings, updateHotelSettings } from '~/services/hotelAdminService'
import { isNormalizedApiError } from '~/utils/normalizeApiError'

definePageMeta({
  layout: 'admin',
  requiresAuth: true,
  roles: ['HOTEL_ADMIN', 'SUPER_ADMIN'],
  pageTitle: 'Hotel Settings',
  pageSubtitle: 'Admin / Hotel Information & Policies',
})

const loading = ref(false)
const saving = ref(false)
const confirmOpen = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const lastSavedSnapshot = ref('')
const updatedAt = ref<string | undefined>(undefined)

const form = reactive<UpdateHotelSettingsPayload>({
  hotelName: '',
  description: '',
  address: {
    street: '',
    city: '',
    stateOrProvince: '',
    postalCode: '',
    country: '',
  },
  contact: {
    phone: '',
    email: '',
    website: '',
  },
  checkInPolicy: {
    standardCheckInTime: '14:00',
    earlyCheckInPolicy: '',
    idVerificationRequired: true,
  },
  checkOutPolicy: {
    standardCheckOutTime: '12:00',
    lateCheckOutPolicy: '',
  },
  hotelPolicies: {
    cancellationPolicy: '',
    smokingPolicy: '',
    petPolicy: '',
    additionalPolicies: '',
  },
  propertyConfig: {
    currency: 'USD',
    timezone: 'Asia/Phnom_Penh',
    taxInclusiveRates: true,
  },
})

const formErrors = ref<Record<string, string>>({})

const extractError = (err: unknown, fallback: string): string => {
  if (isNormalizedApiError(err)) return err.message
  if (err instanceof Error) return err.message
  return fallback
}

const applySettingsToForm = (data: HotelSettings): void => {
  form.hotelName = data.hotelName
  form.description = data.description
  form.address = { ...data.address }
  form.contact = { ...data.contact }
  form.checkInPolicy = { ...data.checkInPolicy }
  form.checkOutPolicy = { ...data.checkOutPolicy }
  form.hotelPolicies = { ...data.hotelPolicies }
  form.propertyConfig = { ...data.propertyConfig }
  updatedAt.value = data.updatedAt
  lastSavedSnapshot.value = JSON.stringify(form)
}

const hasUnsavedChanges = computed(() => {
  if (!lastSavedSnapshot.value) return false
  return JSON.stringify(form) !== lastSavedSnapshot.value
})

const validateForm = (): boolean => {
  const errors: Record<string, string> = {}

  if (!form.hotelName.trim()) {
    errors.hotelName = 'Hotel name is required.'
  }
  if (!form.address.street.trim() || !form.address.city.trim() || !form.address.country.trim()) {
    errors.address = 'Street, city, and country are required.'
  }
  if (!form.contact.phone.trim()) {
    errors.phone = 'Primary contact phone is required.'
  }
  if (!form.contact.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contact.email.trim())) {
    errors.email = 'Please enter a valid contact email address.'
  }
  if (!form.checkInPolicy.standardCheckInTime) {
    errors.checkInTime = 'Standard check-in time is required.'
  }
  if (!form.checkOutPolicy.standardCheckOutTime) {
    errors.checkOutTime = 'Standard check-out time is required.'
  }

  formErrors.value = errors
  return Object.keys(errors).length === 0
}

const loadSettings = async (): Promise<void> => {
  loading.value = true
  errorMessage.value = ''

  try {
    const data = await getHotelSettings()
    applySettingsToForm(data)
  } catch (err: unknown) {
    errorMessage.value = extractError(
      err,
      'Unable to load hotel settings. Please try again.',
    )
  } finally {
    loading.value = false
  }
}

const discardChanges = (): void => {
  if (!lastSavedSnapshot.value) return
  const parsed = JSON.parse(lastSavedSnapshot.value) as UpdateHotelSettingsPayload
  Object.assign(form, parsed)
  formErrors.value = {}
  successMessage.value = ''
  errorMessage.value = ''
}

const requestSave = (): void => {
  successMessage.value = ''
  errorMessage.value = ''
  if (!validateForm()) return
  confirmOpen.value = true
}

const confirmSave = async (): Promise<void> => {
  confirmOpen.value = false
  saving.value = true
  errorMessage.value = ''
  successMessage.value = ''

  try {
    const payload: UpdateHotelSettingsPayload = {
      hotelName: form.hotelName.trim(),
      description: form.description.trim(),
      address: {
        street: form.address.street.trim(),
        city: form.address.city.trim(),
        stateOrProvince: form.address.stateOrProvince.trim(),
        postalCode: form.address.postalCode.trim(),
        country: form.address.country.trim(),
      },
      contact: {
        phone: form.contact.phone.trim(),
        email: form.contact.email.trim(),
        website: form.contact.website.trim(),
      },
      checkInPolicy: {
        standardCheckInTime: form.checkInPolicy.standardCheckInTime,
        earlyCheckInPolicy: form.checkInPolicy.earlyCheckInPolicy.trim(),
        idVerificationRequired: form.checkInPolicy.idVerificationRequired,
      },
      checkOutPolicy: {
        standardCheckOutTime: form.checkOutPolicy.standardCheckOutTime,
        lateCheckOutPolicy: form.checkOutPolicy.lateCheckOutPolicy.trim(),
      },
      hotelPolicies: {
        cancellationPolicy: form.hotelPolicies.cancellationPolicy.trim(),
        smokingPolicy: form.hotelPolicies.smokingPolicy.trim(),
        petPolicy: form.hotelPolicies.petPolicy.trim(),
        additionalPolicies: form.hotelPolicies.additionalPolicies.trim(),
      },
      propertyConfig: { ...form.propertyConfig },
    }

    const updated = await updateHotelSettings(payload)
    applySettingsToForm(updated)
    successMessage.value = 'Hotel settings updated successfully.'
  } catch (err: unknown) {
    errorMessage.value = extractError(
      err,
      'Failed to save hotel settings. Please try again.',
    )
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  loadSettings()
})
</script>

<template>
  <section class="page-shell space-y-5">
    <!-- Top Action Header -->
    <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAE6DF] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <div>
        <h2 class="font-serif text-2xl font-bold text-[#1E293B]">
          Hotel Information &amp; Policies
        </h2>
        <p class="mt-0.5 text-sm text-[#64748B]">
          Manage property profile, contact details, check-in/out rules, and guest policies.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2.5">
        <CommonBaseButton
          variant="outline"
          size="sm"
          :disabled="!hasUnsavedChanges || saving"
          @click="discardChanges"
        >
          Discard Changes
        </CommonBaseButton>
        <CommonBaseButton
          variant="primary"
          size="sm"
          :loading="saving"
          :disabled="!hasUnsavedChanges || loading"
          @click="requestSave"
        >
          Save Settings
        </CommonBaseButton>
      </div>
    </div>

    <!-- Feedback Banners -->
    <div
      v-if="successMessage"
      class="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
      role="status"
    >
      {{ successMessage }}
    </div>

    <div
      v-if="errorMessage"
      class="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
      role="alert"
    >
      {{ errorMessage }}
    </div>

    <!-- Loading Skeleton -->
    <div v-if="loading" class="space-y-4">
      <div
        v-for="i in 3"
        :key="i"
        class="h-44 animate-pulse rounded-2xl border border-[#EAE6DF] bg-white"
      />
    </div>

    <template v-else>
      <!-- 1. General Property Info -->
      <section class="rounded-2xl border border-[#EAE6DF] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
        <h3 class="border-b border-[#EFECE6] pb-3 font-serif text-lg font-bold text-[#1E293B]">
          General Property Details
        </h3>

        <div class="mt-4 space-y-4">
          <CommonBaseInput
            v-model="form.hotelName"
            label="Hotel Name"
            placeholder="e.g. StayZen Hotel Phnom Penh"
            required
            :error="formErrors.hotelName"
          />

          <div>
            <CommonFormLabel for-id="hotel-description">
              Description
            </CommonFormLabel>
            <textarea
              id="hotel-description"
              v-model="form.description"
              rows="3"
              placeholder="Brief overview of your property, location highlights, and hospitality style..."
              class="mt-1 w-full rounded-lg border border-[#E2E6EC] px-3.5 py-2.5 text-sm text-[#1E293B] focus:border-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#1E293B]/10"
            />
          </div>
        </div>
      </section>

      <!-- 2. Address & Contact Information -->
      <div class="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section class="rounded-2xl border border-[#EAE6DF] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <h3 class="border-b border-[#EFECE6] pb-3 font-serif text-lg font-bold text-[#1E293B]">
            Property Address
          </h3>

          <div class="mt-4 space-y-3.5">
            <CommonBaseInput
              v-model="form.address.street"
              label="Street Address"
              required
            />
            <div class="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <CommonBaseInput
                v-model="form.address.city"
                label="City"
                required
              />
              <CommonBaseInput
                v-model="form.address.stateOrProvince"
                label="State / Province"
              />
              <CommonBaseInput
                v-model="form.address.postalCode"
                label="Postal Code"
              />
              <CommonBaseInput
                v-model="form.address.country"
                label="Country"
                required
              />
            </div>
            <CommonValidationMessage id="address-error" :message="formErrors.address" />
          </div>
        </section>

        <section class="rounded-2xl border border-[#EAE6DF] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <h3 class="border-b border-[#EFECE6] pb-3 font-serif text-lg font-bold text-[#1E293B]">
            Contact Information
          </h3>

          <div class="mt-4 space-y-3.5">
            <CommonBaseInput
              v-model="form.contact.phone"
              label="Phone Number"
              type="tel"
              required
              :error="formErrors.phone"
            />
            <CommonBaseInput
              v-model="form.contact.email"
              label="Contact Email"
              type="email"
              required
              :error="formErrors.email"
            />
            <CommonBaseInput
              v-model="form.contact.website"
              label="Website URL"
              hint="Optional"
              placeholder="https://..."
            />
          </div>
        </section>
      </div>

      <!-- 3. Check-in & Check-out Policies -->
      <section class="rounded-2xl border border-[#EAE6DF] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
        <h3 class="border-b border-[#EFECE6] pb-3 font-serif text-lg font-bold text-[#1E293B]">
          Check-in &amp; Check-out Policies
        </h3>

        <div class="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
          <div class="space-y-3.5 rounded-xl border border-[#ECE8E0] bg-[#FAF9F6] p-4">
            <CommonBaseInput
              v-model="form.checkInPolicy.standardCheckInTime"
              label="Standard Check-in Time"
              type="time"
              required
              :error="formErrors.checkInTime"
            />

            <div>
              <CommonFormLabel for-id="early-checkin-policy">
                Early Check-in Policy
              </CommonFormLabel>
              <textarea
                id="early-checkin-policy"
                v-model="form.checkInPolicy.earlyCheckInPolicy"
                rows="2"
                class="mt-1 w-full rounded-lg border border-[#E2E6EC] bg-white px-3.5 py-2 text-sm text-[#1E293B] focus:border-[#1E293B] focus:outline-none"
              />
            </div>

            <label class="flex cursor-pointer items-center gap-2.5 text-sm text-[#1E293B]">
              <input
                v-model="form.checkInPolicy.idVerificationRequired"
                type="checkbox"
                class="h-4 w-4 rounded border-[#CBD5E1] text-[#1E293B] focus:ring-[#1E293B]"
              />
              <span>Require government ID or passport verification at check-in</span>
            </label>
          </div>

          <div class="space-y-3.5 rounded-xl border border-[#ECE8E0] bg-[#FAF9F6] p-4">
            <CommonBaseInput
              v-model="form.checkOutPolicy.standardCheckOutTime"
              label="Standard Check-out Time"
              type="time"
              required
              :error="formErrors.checkOutTime"
            />

            <div>
              <CommonFormLabel for-id="late-checkout-policy">
                Late Check-out Policy
              </CommonFormLabel>
              <textarea
                id="late-checkout-policy"
                v-model="form.checkOutPolicy.lateCheckOutPolicy"
                rows="2"
                class="mt-1 w-full rounded-lg border border-[#E2E6EC] bg-white px-3.5 py-2 text-sm text-[#1E293B] focus:border-[#1E293B] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      <!-- 4. Hotel Policies & Property-Level Configuration -->
      <section class="rounded-2xl border border-[#EAE6DF] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
        <h3 class="border-b border-[#EFECE6] pb-3 font-serif text-lg font-bold text-[#1E293B]">
          Hotel Policies &amp; Property Configuration
        </h3>

        <div class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <CommonFormLabel for-id="cancellation-policy">
              Cancellation Policy
            </CommonFormLabel>
            <textarea
              id="cancellation-policy"
              v-model="form.hotelPolicies.cancellationPolicy"
              rows="2"
              class="mt-1 w-full rounded-lg border border-[#E2E6EC] px-3.5 py-2 text-sm text-[#1E293B] focus:border-[#1E293B] focus:outline-none"
            />
          </div>

          <div>
            <CommonFormLabel for-id="smoking-policy">
              Smoking Policy
            </CommonFormLabel>
            <textarea
              id="smoking-policy"
              v-model="form.hotelPolicies.smokingPolicy"
              rows="2"
              class="mt-1 w-full rounded-lg border border-[#E2E6EC] px-3.5 py-2 text-sm text-[#1E293B] focus:border-[#1E293B] focus:outline-none"
            />
          </div>

          <div>
            <CommonFormLabel for-id="pet-policy">
              Pet Policy
            </CommonFormLabel>
            <textarea
              id="pet-policy"
              v-model="form.hotelPolicies.petPolicy"
              rows="2"
              class="mt-1 w-full rounded-lg border border-[#E2E6EC] px-3.5 py-2 text-sm text-[#1E293B] focus:border-[#1E293B] focus:outline-none"
            />
          </div>

          <div>
            <CommonFormLabel for-id="additional-policies">
              Additional Guest Policies
            </CommonFormLabel>
            <textarea
              id="additional-policies"
              v-model="form.hotelPolicies.additionalPolicies"
              rows="2"
              class="mt-1 w-full rounded-lg border border-[#E2E6EC] px-3.5 py-2 text-sm text-[#1E293B] focus:border-[#1E293B] focus:outline-none"
            />
          </div>
        </div>

        <div class="mt-5 grid grid-cols-1 gap-4 border-t border-[#EFECE6] pt-4 sm:grid-cols-3">
          <div>
            <CommonFormLabel for-id="property-currency">Default Currency</CommonFormLabel>
            <select
              id="property-currency"
              v-model="form.propertyConfig.currency"
              class="mt-1 w-full rounded-lg border border-[#E2E6EC] bg-white px-3.5 py-2.5 text-sm text-[#1E293B] focus:border-[#1E293B] focus:outline-none"
            >
              <option value="USD">USD ($)</option>
              <option value="KHR">KHR (៛)</option>
              <option value="EUR">EUR (€)</option>
              <option value="THB">THB (฿)</option>
              <option value="SGD">SGD (S$)</option>
            </select>
          </div>

          <div>
            <CommonFormLabel for-id="property-timezone">Property Timezone</CommonFormLabel>
            <select
              id="property-timezone"
              v-model="form.propertyConfig.timezone"
              class="mt-1 w-full rounded-lg border border-[#E2E6EC] bg-white px-3.5 py-2.5 text-sm text-[#1E293B] focus:border-[#1E293B] focus:outline-none"
            >
              <option value="Asia/Phnom_Penh">Asia/Phnom_Penh (UTC+7)</option>
              <option value="Asia/Bangkok">Asia/Bangkok (UTC+7)</option>
              <option value="Asia/Singapore">Asia/Singapore (UTC+8)</option>
              <option value="UTC">UTC</option>
            </select>
          </div>

          <div class="flex items-end pb-2">
            <label class="flex cursor-pointer items-center gap-2.5 text-sm text-[#1E293B]">
              <input
                v-model="form.propertyConfig.taxInclusiveRates"
                type="checkbox"
                class="h-4 w-4 rounded border-[#CBD5E1] text-[#1E293B] focus:ring-[#1E293B]"
              />
              <span>Display tax-inclusive room rates</span>
            </label>
          </div>
        </div>
      </section>
    </template>

    <!-- Confirmation Dialog -->
    <CommonConfirmDialog
      v-model="confirmOpen"
      title="Update Hotel Settings"
      message="Save these changes to the property profile and policies? Updates will apply across the hotel system."
      @confirm="confirmSave"
      @cancel="confirmOpen = false"
    />
  </section>
</template>
