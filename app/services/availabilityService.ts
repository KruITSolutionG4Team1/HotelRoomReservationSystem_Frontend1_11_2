
import { useApi } from '~/services/api';

import type {
  RoomSearchCriteria,
  AvailableRoom,
  AvailabilityResponse,
  RoomImage,
  BedConfiguration,
} from '~/types/availability';


const AVAILABILITY_ENDPOINT = '/rooms/availability';

function normalizeImages(images: any): RoomImage[] {
  if (!Array.isArray(images)) return [];

  return images.map((image) => ({
    url: typeof image === 'string'
      ? image
      : image.url ?? image.imageUrl ?? '',
    alt: typeof image === 'object'
      ? image.alt ?? image.name ?? 'Room image'
      : 'Room image',
  })).filter((image) => image.url);
}

function normalizeBeds(beds: any): BedConfiguration[] {
  if (!Array.isArray(beds)) return [];

  return beds.map((bed) => ({
    bedType: bed.bedType ?? bed.type ?? 'Standard',
    quantity: Number(bed.quantity ?? bed.count ?? 1),
  }));
}

// Normalize one room.
// Update these mappings to match the actual backend DTO.
function normalizeRoom(room: any): AvailableRoom {
  const quantity = Number(
    room.availableQuantity ?? room.availableRooms ?? 0
  );

  const status = room.availabilityStatus ??
    (quantity > 0 ? 'AVAILABLE' : 'UNAVAILABLE');

  return {
    roomId: room.roomId ?? room.id,
    roomTypeId: room.roomTypeId ?? room.typeId,
    roomName: room.roomName ?? room.name ?? 'Unnamed room',

    images: normalizeImages(
      room.images ?? room.imageUrls
    ),

    maxGuests: Number(
      room.maxGuests ?? room.guestCapacity ?? room.capacity ?? 1
    ),

    beds: normalizeBeds(
      room.beds ?? room.bedConfiguration
    ),

    amenities: Array.isArray(room.amenities)
      ? room.amenities
      : [],

    availableQuantity: quantity,

    price: {
      amount: Number(
        room.price?.amount ?? room.price ?? room.pricePerNight ?? 0
      ),
      currency: room.price?.currency ?? 'USD',
      perNight: Number(
        room.price?.perNight ??
        room.pricePerNight ??
        room.price?.amount ??
        room.price ??
        0
      ),
    },

    availabilityStatus:
      status === 'LIMITED' || status === 'UNAVAILABLE'
        ? status
        : quantity > 0
          ? 'AVAILABLE'
          : 'UNAVAILABLE',
  };
}

function extractRooms(response: any): any[] {
  if (Array.isArray(response)) return response;

  if (Array.isArray(response?.rooms)) {
    return response.rooms;
  }

  if (Array.isArray(response?.data?.rooms)) {
    return response.data.rooms;
  }

  if (Array.isArray(response?.items)) {
    return response.items;
  }

  if (Array.isArray(response?.data)) {
    return response.data;
  }

  return [];
}

export async function getRoomAvailability(
  criteria: RoomSearchCriteria
): Promise<AvailabilityResponse> {
  const api = useApi();

  const response = await api.get(AVAILABILITY_ENDPOINT, {
    params: {
      checkIn: criteria.checkIn,
      checkOut: criteria.checkOut,
      adults: criteria.adults,
      children: criteria.children,
      rooms: criteria.rooms,
    },
  });

  const rooms = extractRooms(response.data);

  return {
    searchCriteria: criteria,
    rooms: rooms.map(normalizeRoom),
    total: Number(
      response.data?.total ?? response.data?.totalElements ?? rooms.length
    ),
  };
}
