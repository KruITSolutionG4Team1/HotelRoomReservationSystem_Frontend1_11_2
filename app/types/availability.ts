
export interface RoomSearchCriteria {
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  rooms: number;
}

export interface BedConfiguration {
  bedType: string;
  quantity: number;
}

export interface RoomImage {
  url: string;
  alt?: string;
}

export interface RoomPrice {
  amount: number;
  currency: string;
  perNight: number;
}

export interface AvailableRoom {
  roomId: number | string;
  roomTypeId: number | string;
  roomName: string;
  images: RoomImage[];
  maxGuests: number;
  beds: BedConfiguration[];
  amenities: string[];
  availableQuantity: number;
  price: RoomPrice;
  availabilityStatus: 'AVAILABLE' | 'UNAVAILABLE' | 'LIMITED';
}

export interface AvailabilityResponse {
  searchCriteria: RoomSearchCriteria;
  rooms: AvailableRoom[];
  total: number;
}

export interface ApiError {
  message: string;
  status?: number;
  errors?: Record<string, string[]>;
}
 