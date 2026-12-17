
export interface RoomFacility {
  name: string
  icon?: string
}

export interface RoomDetails {
  id: number | string
  name: string
  description?: string
  price?: number
  currency?: string
  maxGuests?: number
  bedType?: string
  roomSize?: string | number
  view?: string
  images?: string[]
  available?: boolean
  facilities?: RoomFacility[]
}

const sampleRooms: RoomDetails[] = [
  {
    id: '1',
    name: 'Ocean View Deluxe Room',
    description: 'Enjoy a beautiful and comfortable room with stunning ocean views.',
    price: 120,
    currency: 'USD',
    maxGuests: 2,
    bedType: '1 King Size Bed',
    roomSize: '45 m²',
    view: 'Ocean View',
    images: [
      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=1200',
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1200',
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1200',
    ],
    available: true,
    facilities: [
      { name: 'High-Speed Wi-Fi', icon: 'lucide:wifi' },
      { name: 'Air Conditioning', icon: 'lucide:wind' },
      { name: 'Smart TV', icon: 'lucide:tv' },
      { name: 'Mini Bar', icon: 'lucide:glass-water' },
    ],
  },
  {
    id: '2',
    name: 'Luxury Suite Room',
    description: 'Relax in a spacious luxury suite with elegant interiors and premium comfort.',
    price: 180,
    currency: 'USD',
    maxGuests: 3,
    bedType: '1 King Size Bed',
    roomSize: '60 m²',
    view: 'City View',
    images: [
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1200',
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1200',
    ],
    available: true,
    facilities: [
      { name: 'High-Speed Wi-Fi', icon: 'lucide:wifi' },
      { name: 'Air Conditioning', icon: 'lucide:wind' },
      { name: 'Smart TV', icon: 'lucide:tv' },
      { name: 'Mini Bar', icon: 'lucide:glass-water' },
    ],
  },
  {
    id: '3',
    name: 'Premium Double Room',
    description: 'A comfortable double room with modern amenities for a relaxing stay.',
    price: 150,
    currency: 'USD',
    maxGuests: 2,
    bedType: '2 Double Beds',
    roomSize: '50 m²',
    view: 'Garden View',
    images: [
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1200',
      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=1200',
    ],
    available: true,
    facilities: [
      { name: 'High-Speed Wi-Fi', icon: 'lucide:wifi' },
      { name: 'Air Conditioning', icon: 'lucide:wind' },
      { name: 'Smart TV', icon: 'lucide:tv' },
    ],
  },
]

// Get all rooms for the listing page
export const getRooms = async (): Promise<RoomDetails[]> => {
  return sampleRooms
}

// Get one room by ID for the details page
export const getRoomById = async (
  roomId: string | number,
): Promise<RoomDetails> => {
  const foundRoom = sampleRooms.find(
    room => String(room.id) === String(roomId),
  )

  if (!foundRoom) {
    const error = new Error(`Room ${roomId} not found`)

    Object.assign(error, {
      response: {
        status: 404,
      },
    })

    throw error
  }

  return foundRoom
}