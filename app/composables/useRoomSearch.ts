
import { ref } from 'vue';
import { useRouter } from 'vue-router';

import type {
  RoomSearchCriteria,
  AvailabilityResponse,
} from '~/types/availability';

import { getRoomAvailability } from '~/services/availabilityService';
import { isNormalizedApiError } from '~/utils/normalizeApiError';
import { validateRoomSearch } from '~/utils/searchValidation';

const STORAGE_KEY = 'hotel_room_search_criteria';

export function useRoomSearch() {
  const router = useRouter();

  const loading = ref(false);
  const error = ref('');
  const results = ref<AvailabilityResponse | null>(null);

  const criteria = ref<RoomSearchCriteria>({
    checkIn: '',
    checkOut: '',
    adults: 1,
    children: 0,
    rooms: 1,
  });

  function restoreCriteria() {
    if (!import.meta.client) return;

    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);

        criteria.value = {
          ...criteria.value,
          ...parsed,
        };
      }
    } catch {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  }

  function saveCriteria() {
    if (!import.meta.client) return;

    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(criteria.value)
    );
  }

  async function searchRooms() {
    if (loading.value) return;

    error.value = '';

    const validationErrors = validateRoomSearch(criteria.value);

    if (Object.keys(validationErrors).length > 0) {
      return validationErrors;
    }

    loading.value = true;

    try {
      saveCriteria();

      results.value = await getRoomAvailability({
        ...criteria.value,
      });

      // Issue #7 will consume the shared availability data.
      await router.push({
        path: '/customer/room-list',
        query: {
          checkIn: criteria.value.checkIn,
          checkOut: criteria.value.checkOut,
          adults: String(criteria.value.adults),
          children: String(criteria.value.children),
          rooms: String(criteria.value.rooms),
        },
      });

      return null;
    } catch (err: unknown) {
      error.value = isNormalizedApiError(err)
        ? err.message
        : err instanceof Error
          ? err.message
          : 'Unable to retrieve room availability. Please try again.';

      return null;
    } finally {
      loading.value = false;
    }
  }

  restoreCriteria();

  return {
    criteria,
    loading,
    error,
    results,
    searchRooms,
    saveCriteria,
    restoreCriteria,
  };
}
