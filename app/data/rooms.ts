
import type { RoomDetails } from '~/services/roomService'

export const sampleRooms: RoomDetails[] = [
  {
    id: '1',
    name: 'Ocean View Deluxe Room',
    description:
      'Experience comfort and elegance in our beautiful deluxe room with stunning ocean views.',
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
      { name: 'Room Service', icon: 'lucide:bell-ring' },
    ],
  },
]
