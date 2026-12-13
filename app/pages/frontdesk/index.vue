<script setup lang="ts">
import { ref, computed } from 'vue';
import type {
  FrontDeskReservation,
  PhysicalRoom,
  RecordOnPropertyPaymentResponse,
} from '~/types/frontDesk';
import { formatPaymentAmount, formatReceiptDate } from '~/utils/paymentHelpers';
import { frontDeskService } from '~/services/frontDeskService';
import OnPropertyPaymentForm from '~/components/frontdesk/onPropertyPaymentForm.vue';

definePageMeta({
  roles: ['FRONT_DESK'],
});

const searchQuery = ref('');
const searchType = ref<'reference' | 'guest'>('reference');
const results = ref<FrontDeskReservation[]>([]);
const selectedReservation = ref<FrontDeskReservation | null>(null);
const eligibleRooms = ref<PhysicalRoom[]>([]);
const selectedRoomId = ref<string>('');
const identityVerified = ref<boolean>(false);

const isLoading = ref(false);
const isActionLoading = ref(false);
const feedbackMessage = ref<{ type: 'success' | 'error'; text: string } | null>(null);

const canCheckIn = computed(() => {
  const res = selectedReservation.value;
  if (!res) return false;
  return (
    res.status === 'confirmed' &&
    Boolean(res.assignedRoom?.roomId || selectedRoomId.value) &&
    identityVerified.value
  );
});

const canCheckOut = computed(() => {
  const res = selectedReservation.value;
  if (!res) return false;
  return res.status === 'checked_in' && res.paymentSummary.amountDue <= 0;
});

const handleSearch = async () => {
  if (!searchQuery.value.trim()) return;
  isLoading.value = true;
  feedbackMessage.value = null;
  selectedReservation.value = null;

  try {
    const params =
      searchType.value === 'reference'
        ? { bookingReference: searchQuery.value.trim() }
        : { guestName: searchQuery.value.trim() };

    results.value = await frontDeskService.searchReservations(params);
    const firstMatch = results.value[0];
    if (results.value.length === 1 && firstMatch) {
      await selectReservation(firstMatch);
    }
  } catch (err: any) {
    feedbackMessage.value = {
      type: 'error',
      text: err?.response?.data?.message || 'Unable to search reservations.',
    };
  } finally {
    isLoading.value = false;
  }
};

const selectReservation = async (reservation: FrontDeskReservation) => {
  selectedReservation.value = reservation;
  selectedRoomId.value = reservation.assignedRoom?.roomId || '';
  identityVerified.value = false;
  feedbackMessage.value = null;

  if (reservation.status === 'confirmed') {
    try {
      eligibleRooms.value = await frontDeskService.getEligibleRooms(reservation.bookingId);
    } catch {
      eligibleRooms.value = [];
    }
  }
};

const handleAssignRoom = async () => {
  if (!selectedReservation.value || !selectedRoomId.value) return;
  isActionLoading.value = true;
  feedbackMessage.value = null;

  try {
    selectedReservation.value = await frontDeskService.assignPhysicalRoom({
      bookingId: selectedReservation.value.bookingId,
      roomId: selectedRoomId.value,
    });
    feedbackMessage.value = { type: 'success', text: 'Physical room assigned.' };
  } catch (err: any) {
    feedbackMessage.value = {
      type: 'error',
      text: err?.response?.data?.message || 'Room assignment failed.',
    };
  } finally {
    isActionLoading.value = false;
  }
};

const handleCheckIn = async () => {
  if (!selectedReservation.value || !canCheckIn.value) return;
  isActionLoading.value = true;
  feedbackMessage.value = null;

  try {
    const roomId = selectedReservation.value.assignedRoom?.roomId || selectedRoomId.value;
    selectedReservation.value = await frontDeskService.checkInGuest({
      bookingId: selectedReservation.value.bookingId,
      roomId,
      identityVerified: identityVerified.value,
    });
    feedbackMessage.value = { type: 'success', text: 'Guest checked in successfully.' };
  } catch (err: any) {
    feedbackMessage.value = {
      type: 'error',
      text: err?.response?.data?.message || 'Check-in failed.',
    };
  } finally {
    isActionLoading.value = false;
  }
};

const handleCheckOut = async () => {
  if (!selectedReservation.value || !canCheckOut.value) return;
  isActionLoading.value = true;
  feedbackMessage.value = null;

  try {
    selectedReservation.value = await frontDeskService.checkOutGuest({
      bookingId: selectedReservation.value.bookingId,
    });
    feedbackMessage.value = { type: 'success', text: 'Guest checked out successfully.' };
  } catch (err: any) {
    feedbackMessage.value = {
      type: 'error',
      text: err?.response?.data?.message || 'Check-out failed.',
    };
  } finally {
    isActionLoading.value = false;
  }
};

const handlePaymentRecorded = (res: RecordOnPropertyPaymentResponse) => {
  if (!selectedReservation.value) return;
  selectedReservation.value.paymentSummary = res.paymentSummary;
  selectedReservation.value.payments.unshift(res.payment);
};
</script>

<template>
  <div class="min-h-screen bg-[#F7F5F0] py-8 px-4 sm:px-8 font-['Inter',sans-serif] text-[#26364A]">
    <div class="max-w-5xl mx-auto space-y-6">
      <!-- Page Header -->
      <div>
        <p class="text-xs uppercase tracking-widest text-[#34495E] font-medium">Front Desk Operations</p>
        <h1 class="text-3xl font-semibold font-['Playfair_Display',serif] mt-1">
          Guest Stay &amp; Reservation Desk
        </h1>
      </div>

      <!-- 1. Reservation Lookup Bar -->
      <form
        @submit.prevent="handleSearch"
        class="bg-white border border-stone-200 rounded-2xl p-5 flex flex-wrap gap-3 items-end shadow-sm"
      >
        <div>
          <label class="block text-xs font-medium text-[#34495E] mb-1">Search By</label>
          <select
            v-model="searchType"
            class="px-3 py-2.5 border border-stone-300 rounded-lg text-sm bg-white"
          >
            <option value="reference">Booking Reference</option>
            <option value="guest">Guest Name</option>
          </select>
        </div>

        <div class="flex-1 min-w-55">
          <label class="block text-xs font-medium text-[#34495E] mb-1">Query</label>
          <input
            v-model="searchQuery"
            type="text"
            :placeholder="searchType === 'reference' ? 'e.g. REF-9042' : 'e.g. Alex Rivera'"
            class="w-full px-3.5 py-2.5 border border-stone-300 rounded-lg text-sm"
          />
        </div>

        <button
          type="submit"
          :disabled="isLoading"
          class="px-5 py-2.5 bg-[#26364A] text-white text-sm font-medium rounded-lg hover:bg-[#34495E] disabled:opacity-50"
        >
          {{ isLoading ? 'Searching...' : 'Lookup Reservation' }}
        </button>
      </form>

      <!-- Action Feedback Banner -->
      <div
        v-if="feedbackMessage"
        class="p-3.5 rounded-xl text-sm border"
        :class="
          feedbackMessage.type === 'success'
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
            : 'bg-rose-50 text-rose-800 border-rose-200'
        "
      >
        {{ feedbackMessage.text }}
      </div>

      <!-- Multiple Search Results Selector -->
      <div v-if="results.length > 1" class="bg-white border border-stone-200 rounded-2xl p-4 space-y-2">
        <p class="text-xs font-medium uppercase tracking-wider text-[#34495E]">
          Matching Reservations ({{ results.length }})
        </p>
        <div class="divide-y divide-stone-100">
          <button
            v-for="item in results"
            :key="item.bookingId"
            type="button"
            @click="selectReservation(item)"
            class="w-full text-left py-2.5 px-3 hover:bg-[#F7F5F0] rounded-lg flex justify-between items-center text-sm"
          >
            <span>
              <strong class="font-semibold">{{ item.bookingReference }}</strong> — {{ item.guest.fullName }}
              ({{ item.roomTypeName }})
            </span>
            <span class="text-xs uppercase font-medium text-[#34495E]">{{ item.status }}</span>
          </button>
        </div>
      </div>

      <!-- Selected Reservation Workspace -->
      <div v-if="selectedReservation" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Left 2 Columns: Details, Room Assignment, Check-in / Check-out -->
        <div class="lg:col-span-2 space-y-6">
          <!-- Reservation & Guest Summary Card -->
          <div class="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div class="flex justify-between items-start border-b border-stone-200 pb-4">
              <div>
                <span class="text-xs uppercase tracking-wider text-[#34495E]">
                  {{ selectedReservation.bookingReference }}
                </span>
                <h2 class="text-2xl font-semibold font-['Playfair_Display',serif]">
                  {{ selectedReservation.guest.fullName }}
                </h2>
                <p class="text-xs text-[#34495E]">{{ selectedReservation.guest.email }}</p>
              </div>
              <span class="px-3 py-1 text-xs font-medium rounded-full bg-[#F7F5F0] border border-[#D6C2A3]">
                {{ selectedReservation.status.replace('_', ' ').toUpperCase() }}
              </span>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
              <div>
                <p class="text-xs text-[#34495E]">Room Category</p>
                <p class="font-medium">{{ selectedReservation.roomTypeName }}</p>
              </div>
              <div>
                <p class="text-xs text-[#34495E]">Assigned Room</p>
                <p class="font-semibold">
                  {{ selectedReservation.assignedRoom?.roomNumber || 'Unassigned' }}
                </p>
              </div>
              <div>
                <p class="text-xs text-[#34495E]">Stay Dates</p>
                <p class="font-medium">
                  {{ formatReceiptDate(selectedReservation.checkInDate) }} →
                  {{ formatReceiptDate(selectedReservation.checkOutDate) }}
                </p>
              </div>
            </div>
          </div>

          <!-- 2. Physical Room Assignment -->
          <div
            v-if="selectedReservation.status === 'confirmed'"
            class="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm space-y-4"
          >
            <h3 class="text-lg font-semibold">Physical Room Assignment</h3>
            <div class="flex flex-wrap gap-3 items-end">
              <div class="flex-1 min-w-55">
                <label class="block text-xs font-medium text-[#34495E] mb-1">
                  Eligible Rooms (Backend Verified)
                </label>
                <select
                  v-model="selectedRoomId"
                  class="w-full px-3 py-2.5 border border-stone-300 rounded-lg text-sm bg-white"
                >
                  <option value="" disabled>Select an eligible room...</option>
                  <option
                    v-for="room in eligibleRooms"
                    :key="room.roomId"
                    :value="room.roomId"
                    :disabled="!room.isEligible || room.status !== 'ready'"
                  >
                    Room {{ room.roomNumber }} (Floor {{ room.floor }}) — {{ room.status.toUpperCase() }}
                  </option>
                </select>
              </div>

              <button
                type="button"
                @click="handleAssignRoom"
                :disabled="!selectedRoomId || isActionLoading"
                class="px-4 py-2.5 bg-[#D6C2A3] text-[#26364A] text-sm font-medium rounded-lg hover:opacity-90 disabled:opacity-50"
              >
                Confirm Room
              </button>
            </div>
          </div>

          <!-- 3. Check-In Workflow -->
          <div
            v-if="selectedReservation.status === 'confirmed'"
            class="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm space-y-4"
          >
            <h3 class="text-lg font-semibold">Guest Check-In</h3>
            <label class="flex items-center gap-2.5 text-sm text-[#34495E] cursor-pointer">
              <input v-model="identityVerified" type="checkbox" class="rounded border-stone-300" />
              <span>Guest government ID &amp; registration details verified</span>
            </label>

            <button
              type="button"
              @click="handleCheckIn"
              :disabled="!canCheckIn || isActionLoading"
              class="px-5 py-2.5 bg-[#26364A] text-white text-sm font-medium rounded-lg hover:bg-[#34495E] disabled:opacity-50"
            >
              {{ isActionLoading ? 'Processing...' : 'Complete Check-In' }}
            </button>
          </div>

          <!-- 4. Check-Out Workflow -->
          <div
            v-if="selectedReservation.status === 'checked_in'"
            class="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm space-y-4"
          >
            <h3 class="text-lg font-semibold">Guest Check-Out</h3>
            <p
              v-if="selectedReservation.paymentSummary.amountDue > 0"
              class="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3"
            >
              Outstanding balance of
              <strong>
                {{
                  formatPaymentAmount(
                    selectedReservation.paymentSummary.amountDue,
                    selectedReservation.paymentSummary.currency
                  )
                }}
              </strong>
              must be settled before completing check-out.
            </p>

            <button
              type="button"
              @click="handleCheckOut"
              :disabled="!canCheckOut || isActionLoading"
              class="px-5 py-2.5 bg-[#26364A] text-white text-sm font-medium rounded-lg hover:bg-[#34495E] disabled:opacity-50"
            >
              {{ isActionLoading ? 'Processing...' : 'Complete Check-Out' }}
            </button>
          </div>
        </div>

        <!-- Right Column: Payment Summary & 5. On-Property Payment Recording -->
        <div class="space-y-6">
          <div class="bg-white border border-stone-200 rounded-2xl p-5 shadow-sm space-y-3 text-sm">
            <h3 class="text-base font-semibold border-b border-stone-200 pb-2.5">Payment Summary</h3>
            <div class="flex justify-between">
              <span class="text-[#34495E]">Total Stay</span>
              <span class="font-medium">
                {{
                  formatPaymentAmount(
                    selectedReservation.paymentSummary.totalAmount,
                    selectedReservation.paymentSummary.currency
                  )
                }}
              </span>
            </div>
            <div class="flex justify-between">
              <span class="text-[#34495E]">Amount Paid</span>
              <span class="font-medium text-emerald-700">
                {{
                  formatPaymentAmount(
                    selectedReservation.paymentSummary.amountPaid,
                    selectedReservation.paymentSummary.currency
                  )
                }}
              </span>
            </div>
            <div class="flex justify-between pt-2 border-t border-stone-200 font-semibold">
              <span>Balance Due</span>
              <span>
                {{
                  formatPaymentAmount(
                    selectedReservation.paymentSummary.amountDue,
                    selectedReservation.paymentSummary.currency
                  )
                }}
              </span>
            </div>
          </div>

          <OnPropertyPaymentForm
            v-if="selectedReservation.paymentSummary.amountDue > 0"
            :summary="selectedReservation.paymentSummary"
            @payment-recorded="handlePaymentRecorded"
          />
        </div>
      </div>
    </div>
  </div>
</template>