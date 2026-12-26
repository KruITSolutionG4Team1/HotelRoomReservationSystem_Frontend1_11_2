import { useApi } from '~/services/api'
import type {
  AdminReportFilters,
  AdminReportResponse,
  AdminReportType,
  HotelAdminDashboardSummary,
  HotelSettings,
  ReportChartPoint,
  ReportSummaryMetric,
  ReportTableColumn,
  ReportTableRow,
  UpdateHotelSettingsPayload,
} from '~/types/hotelAdmin'

// Proposed endpoints — update here once backend confirms final routes
const ADMIN_ENDPOINTS = {
  dashboard: '/admin/dashboard',
  reports: '/admin/reports',
  settings: '/admin/hotel-settings',
} as const

type UnknownRecord = Record<string, unknown>

const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const asRecord = (value: unknown): UnknownRecord =>
  isRecord(value) ? value : {}

const unwrapPayload = (payload: unknown): UnknownRecord => {
  const root = asRecord(payload)
  return isRecord(root.data) ? root.data : root
}

const toNumber = (value: unknown, fallback = 0): number => {
  if (value === null || value === undefined || value === '') return fallback
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

const toText = (value: unknown, fallback = ''): string =>
  typeof value === 'string' && value.trim() ? value : fallback

const toBoolean = (value: unknown, fallback = false): boolean =>
  typeof value === 'boolean' ? value : fallback

const isMockEnabled = (): boolean => {
  const config = useRuntimeConfig()
  const pub = config.public as Record<string, unknown>
  if (typeof pub.hotelAdminMock === 'boolean') return pub.hotelAdminMock
  return Boolean(pub.roomSearchMock)
}

// ==========================================
// 1. Dashboard Service & Adapter
// ==========================================

function adaptDashboardSummary(payload: unknown): HotelAdminDashboardSummary {
  const data = unwrapPayload(payload)
  const reservations = asRecord(data.totalReservations)
  const occupancy = asRecord(data.occupancySummary)
  const rooms = asRecord(data.availableRoomSummary)
  const movements = asRecord(data.todayMovements)
  const revenue = asRecord(data.revenueSummary)

  const rawStatuses = Array.isArray(data.operationalStatuses)
    ? data.operationalStatuses
    : []

  return {
    asOfDate: toText(data.asOfDate, new Date().toISOString().slice(0, 10)),
    currency: toText(data.currency ?? revenue.currency, 'USD'),
    totalReservations: {
      total: toNumber(reservations.total ?? data.totalReservationsCount, 0),
      activeCount: toNumber(reservations.activeCount ?? data.activeReservationsCount, 0),
      periodLabel: toText(reservations.periodLabel, 'Current Month'),
    },
    occupancySummary: {
      occupancyRate: toNumber(occupancy.occupancyRate ?? data.occupancyRate, 0),
      occupiedRooms: toNumber(occupancy.occupiedRooms ?? data.occupiedRooms, 0),
      totalRooms: toNumber(occupancy.totalRooms ?? data.totalRooms, 0),
      periodLabel: toText(occupancy.periodLabel, 'Today'),
    },
    availableRoomSummary: {
      availableRooms: toNumber(rooms.availableRooms ?? data.availableRooms, 0),
      reservedRooms: toNumber(rooms.reservedRooms ?? data.reservedRooms, 0),
      maintenanceRooms: toNumber(rooms.maintenanceRooms ?? data.maintenanceRooms, 0),
    },
    todayMovements: {
      arrivalsTotal: toNumber(movements.arrivalsTotal ?? data.todayArrivals, 0),
      arrivalsCheckedIn: toNumber(movements.arrivalsCheckedIn, 0),
      departuresTotal: toNumber(movements.departuresTotal ?? data.todayDepartures, 0),
      departuresCompleted: toNumber(movements.departuresCompleted, 0),
    },
    revenueSummary: {
      totalRevenue: toNumber(revenue.totalRevenue ?? data.totalRevenue, 0),
      pendingAmount: toNumber(revenue.pendingAmount ?? data.pendingRevenue, 0),
      periodLabel: toText(revenue.periodLabel, 'Current Month'),
    },
    operationalStatuses: rawStatuses.map((item, idx) => {
      const rec = asRecord(item)
      const rawTone = rec.tone
      const tone =
        rawTone === 'success' || rawTone === 'warning' || rawTone === 'danger'
          ? rawTone
          : 'neutral'

      return {
        key: toText(rec.key, `status-${idx}`),
        label: toText(rec.label, 'Status'),
        count: toNumber(rec.count, 0),
        tone,
      }
    }),
  }
}

function buildMockDashboardSummary(): HotelAdminDashboardSummary {
  return {
    asOfDate: new Date().toISOString().slice(0, 10),
    currency: 'USD',
    totalReservations: {
      total: 342,
      activeCount: 48,
      periodLabel: 'This Month',
    },
    occupancySummary: {
      occupancyRate: 78.3,
      occupiedRooms: 47,
      totalRooms: 60,
      periodLabel: 'Today',
    },
    availableRoomSummary: {
      availableRooms: 11,
      reservedRooms: 47,
      maintenanceRooms: 2,
    },
    todayMovements: {
      arrivalsTotal: 14,
      arrivalsCheckedIn: 9,
      departuresTotal: 11,
      departuresCompleted: 8,
    },
    revenueSummary: {
      totalRevenue: 48650,
      pendingAmount: 3420,
      periodLabel: 'This Month',
    },
    operationalStatuses: [
      { key: 'CLEAN_READY', label: 'Rooms Clean & Ready', count: 11, tone: 'success' },
      { key: 'HOUSEKEEPING_PENDING', label: 'Rooms Pending Cleaning', count: 5, tone: 'warning' },
      { key: 'OPEN_GUEST_REQUESTS', label: 'Open Guest Requests', count: 4, tone: 'neutral' },
      { key: 'PENDING_REFUNDS', label: 'Pending Refund Reviews', count: 2, tone: 'danger' },
    ],
  }
}

export async function getHotelAdminDashboard(): Promise<HotelAdminDashboardSummary> {
  if (isMockEnabled()) {
    return buildMockDashboardSummary()
  }

  const api = useApi()
  const response = await api.get<unknown>(ADMIN_ENDPOINTS.dashboard)
  return adaptDashboardSummary(response.data)
}

// ==========================================
// 2. Reports Service & Adapter
// ==========================================

const REPORT_ENDPOINT_SUFFIX: Record<AdminReportType, string> = {
  RESERVATIONS: 'reservations',
  OCCUPANCY: 'occupancy',
  REVENUE: 'revenue',
  ROOM_PERFORMANCE: 'room-performance',
}

function adaptReportResponse(
  payload: unknown,
  filters: AdminReportFilters,
): AdminReportResponse {
  const data = unwrapPayload(payload)

  const summaryMetrics: ReportSummaryMetric[] = Array.isArray(data.summaryMetrics)
    ? data.summaryMetrics.map((m, idx) => {
        const rec = asRecord(m)
        return {
          key: toText(rec.key, `metric-${idx}`),
          label: toText(rec.label, 'Metric'),
          formattedValue: toText(rec.formattedValue ?? String(rec.value ?? '0'), '0'),
          sublabel: toText(rec.sublabel) || undefined,
        }
      })
    : []

  const chartPoints: ReportChartPoint[] = Array.isArray(data.chartPoints)
    ? data.chartPoints.map((pt, idx) => {
        const rec = asRecord(pt)
        const val = toNumber(rec.value, 0)
        return {
          label: toText(rec.label, `Item ${idx + 1}`),
          value: val,
          formattedValue: toText(rec.formattedValue, String(val)),
          secondaryLabel: toText(rec.secondaryLabel) || undefined,
        }
      })
    : []

  const columns: ReportTableColumn[] = Array.isArray(data.columns)
    ? data.columns.map((col, idx) => {
        const rec = asRecord(col)
        const align =
          rec.align === 'right' || rec.align === 'center' ? rec.align : 'left'
        return {
          key: toText(rec.key, `col_${idx}`),
          label: toText(rec.label, `Column ${idx + 1}`),
          align,
        }
      })
    : []

  const rows: ReportTableRow[] = Array.isArray(data.rows)
    ? data.rows.map((row) => {
        const rec = asRecord(row)
        const cleanRow: ReportTableRow = {}
        for (const [k, v] of Object.entries(rec)) {
          if (typeof v === 'string' || typeof v === 'number') {
            cleanRow[k] = v
          }
        }
        return cleanRow
      })
    : []

  const total = toNumber(data.total ?? data.totalElements, rows.length)
  const pageSize = Math.max(1, toNumber(data.pageSize, filters.pageSize))

  return {
    reportType: filters.reportType,
    filters,
    summaryMetrics,
    chartTitle: toText(data.chartTitle, 'Report Trend'),
    chartPoints,
    columns,
    rows,
    total,
    page: Math.max(1, toNumber(data.page, filters.page)),
    pageSize,
    totalPages: Math.max(1, toNumber(data.totalPages, Math.ceil(total / pageSize))),
    exportSupported: toBoolean(data.exportSupported, false),
  }
}

function buildMockReportResponse(filters: AdminReportFilters): AdminReportResponse {
  const byType: Record<
    AdminReportType,
    {
      summaryMetrics: ReportSummaryMetric[]
      chartTitle: string
      chartPoints: ReportChartPoint[]
      columns: ReportTableColumn[]
      allRows: ReportTableRow[]
    }
  > = {
    RESERVATIONS: {
      summaryMetrics: [
        { key: 'total', label: 'Total Bookings', formattedValue: '128', sublabel: 'Selected range' },
        { key: 'confirmed', label: 'Confirmed / Checked-In', formattedValue: '109', sublabel: 'Backend verified' },
        { key: 'cancelled', label: 'Cancelled', formattedValue: '11', sublabel: '8.6% cancellation rate' },
        { key: 'walkIn', label: 'Direct & Walk-In', formattedValue: '34', sublabel: 'Front Desk bookings' },
      ],
      chartTitle: 'Bookings by Channel',
      chartPoints: [
        { label: 'Website Direct', value: 74, formattedValue: '74 bookings' },
        { label: 'Walk-In', value: 22, formattedValue: '22 bookings' },
        { label: 'Phone / Manual', value: 18, formattedValue: '18 bookings' },
        { label: 'Corporate', value: 14, formattedValue: '14 bookings' },
      ],
      columns: [
        { key: 'reference', label: 'Reference' },
        { key: 'guestName', label: 'Guest' },
        { key: 'roomType', label: 'Room Type' },
        { key: 'dates', label: 'Stay Dates' },
        { key: 'source', label: 'Source' },
        { key: 'status', label: 'Status' },
        { key: 'amount', label: 'Amount', align: 'right' },
      ],
      allRows: [
        { reference: 'BK-2026-1041', guestName: 'Sokha Chan', roomType: 'Deluxe King', dates: '2026-12-20 → 2026-12-23', source: 'WALK_IN', status: 'CHECKED_OUT', amount: '$360.00' },
        { reference: 'BK-2026-1042', guestName: 'Dara Kim', roomType: 'Family Suite', dates: '2026-12-21 → 2026-12-25', source: 'ONLINE', status: 'CHECKED_IN', amount: '$840.00' },
        { reference: 'BK-2026-1043', guestName: 'Nary Meas', roomType: 'Deluxe Twin', dates: '2026-12-22 → 2026-12-24', source: 'PHONE', status: 'CONFIRMED', amount: '$240.00' },
        { reference: 'BK-2026-1044', guestName: 'Vibol Pich', roomType: 'Executive Suite', dates: '2026-12-23 → 2026-12-26', source: 'ONLINE', status: 'CONFIRMED', amount: '$960.00' },
        { reference: 'BK-2026-1045', guestName: 'Bopha Seng', roomType: 'Standard Queen', dates: '2026-12-24 → 2026-12-25', source: 'WALK_IN', status: 'PENDING', amount: '$95.00' },
        { reference: 'BK-2026-1046', guestName: 'Rithy Keo', roomType: 'Deluxe King', dates: '2026-12-25 → 2026-12-28', source: 'DIRECT_MANUAL', status: 'CONFIRMED', amount: '$360.00' },
      ],
    },
    OCCUPANCY: {
      summaryMetrics: [
        { key: 'avgOcc', label: 'Average Occupancy', formattedValue: '76.4%', sublabel: 'Backend reported' },
        { key: 'peakOcc', label: 'Peak Occupancy', formattedValue: '93.3%', sublabel: '56 / 60 rooms' },
        { key: 'roomNights', label: 'Occupied Room-Nights', formattedValue: '458', sublabel: 'Selected period' },
      ],
      chartTitle: 'Daily Occupancy Rate (%)',
      chartPoints: [
        { label: 'Day 1', value: 72, formattedValue: '72.0%' },
        { label: 'Day 2', value: 75, formattedValue: '75.0%' },
        { label: 'Day 3', value: 82, formattedValue: '82.0%' },
        { label: 'Day 4', value: 93, formattedValue: '93.3%' },
        { label: 'Day 5', value: 88, formattedValue: '88.3%' },
        { label: 'Day 6', value: 78, formattedValue: '78.3%' },
      ],
      columns: [
        { key: 'date', label: 'Date' },
        { key: 'roomType', label: 'Room Category' },
        { key: 'totalRooms', label: 'Total Rooms', align: 'right' },
        { key: 'occupied', label: 'Occupied', align: 'right' },
        { key: 'available', label: 'Available', align: 'right' },
        { key: 'occupancyRate', label: 'Occupancy', align: 'right' },
      ],
      allRows: [
        { date: '2026-12-20', roomType: 'All Room Types', totalRooms: 60, occupied: 43, available: 17, occupancyRate: '71.7%' },
        { date: '2026-12-21', roomType: 'All Room Types', totalRooms: 60, occupied: 45, available: 15, occupancyRate: '75.0%' },
        { date: '2026-12-22', roomType: 'All Room Types', totalRooms: 60, occupied: 49, available: 11, occupancyRate: '81.7%' },
        { date: '2026-12-23', roomType: 'All Room Types', totalRooms: 60, occupied: 56, available: 4, occupancyRate: '93.3%' },
        { date: '2026-12-24', roomType: 'All Room Types', totalRooms: 60, occupied: 53, available: 7, occupancyRate: '88.3%' },
        { date: '2026-12-25', roomType: 'All Room Types', totalRooms: 60, occupied: 47, available: 13, occupancyRate: '78.3%' },
      ],
    },
    REVENUE: {
      summaryMetrics: [
        { key: 'grossRev', label: 'Total Collected Revenue', formattedValue: '$48,650.00', sublabel: 'Backend official total' },
        { key: 'adr', label: 'Average Daily Rate (ADR)', formattedValue: '$142.25', sublabel: 'Backend reported' },
        { key: 'pending', label: 'Pending Settlements', formattedValue: '$3,420.00', sublabel: 'Unsettled balances' },
      ],
      chartTitle: 'Revenue Breakdown by Room Category',
      chartPoints: [
        { label: 'Deluxe King', value: 19200, formattedValue: '$19,200' },
        { label: 'Family Suite', value: 14700, formattedValue: '$14,700' },
        { label: 'Executive Suite', value: 9600, formattedValue: '$9,600' },
        { label: 'Standard Queen', value: 5150, formattedValue: '$5,150' },
      ],
      columns: [
        { key: 'period', label: 'Date / Period' },
        { key: 'bookingsCount', label: 'Settled Bookings', align: 'right' },
        { key: 'roomRevenue', label: 'Room Revenue', align: 'right' },
        { key: 'refunded', label: 'Refunds', align: 'right' },
        { key: 'netRevenue', label: 'Net Revenue', align: 'right' },
      ],
      allRows: [
        { period: '2026-12-20', bookingsCount: 18, roomRevenue: '$7,420.00', refunded: '$0.00', netRevenue: '$7,420.00' },
        { period: '2026-12-21', bookingsCount: 20, roomRevenue: '$8,150.00', refunded: '$120.00', netRevenue: '$8,030.00' },
        { period: '2026-12-22', bookingsCount: 22, roomRevenue: '$8,890.00', refunded: '$0.00', netRevenue: '$8,890.00' },
        { period: '2026-12-23', bookingsCount: 25, roomRevenue: '$9,640.00', refunded: '$210.00', netRevenue: '$9,430.00' },
        { period: '2026-12-24', bookingsCount: 21, roomRevenue: '$7,880.00', refunded: '$0.00', netRevenue: '$7,880.00' },
        { period: '2026-12-25', bookingsCount: 19, roomRevenue: '$7,000.00', refunded: '$0.00', netRevenue: '$7,000.00' },
      ],
    },
    ROOM_PERFORMANCE: {
      summaryMetrics: [
        { key: 'topRoom', label: 'Top Performing Type', formattedValue: 'Deluxe King', sublabel: '$19,200 revenue' },
        { key: 'topOcc', label: 'Highest Occupancy Type', formattedValue: 'Standard Queen', sublabel: '84.5% occupancy' },
        { key: 'activeTypes', label: 'Active Room Categories', formattedValue: '4', sublabel: '60 total inventory' },
      ],
      chartTitle: 'Revenue Contribution by Room Type',
      chartPoints: [
        { label: 'Deluxe King', value: 19200, formattedValue: '$19,200 (80% occ)' },
        { label: 'Family Suite', value: 14700, formattedValue: '$14,700 (70% occ)' },
        { label: 'Executive Suite', value: 9600, formattedValue: '$9,600 (65% occ)' },
        { label: 'Standard Queen', value: 5150, formattedValue: '$5,150 (85% occ)' },
      ],
      columns: [
        { key: 'roomType', label: 'Room Type' },
        { key: 'inventory', label: 'Inventory', align: 'right' },
        { key: 'nightsSold', label: 'Nights Sold', align: 'right' },
        { key: 'occupancyRate', label: 'Occupancy', align: 'right' },
        { key: 'avgRate', label: 'Avg Nightly Rate', align: 'right' },
        { key: 'totalRevenue', label: 'Total Revenue', align: 'right' },
      ],
      allRows: [
        { roomType: 'Deluxe King', inventory: 24, nightsSold: 160, occupancyRate: '80.0%', avgRate: '$120.00', totalRevenue: '$19,200.00' },
        { roomType: 'Family Suite', inventory: 12, nightsSold: 70, occupancyRate: '70.0%', avgRate: '$210.00', totalRevenue: '$14,700.00' },
        { roomType: 'Executive Suite', inventory: 8, nightsSold: 30, occupancyRate: '65.0%', avgRate: '$320.00', totalRevenue: '$9,600.00' },
        { roomType: 'Standard Queen', inventory: 16, nightsSold: 54, occupancyRate: '84.5%', avgRate: '$95.00', totalRevenue: '$5,150.00' },
      ],
    },
  }

  const template = byType[filters.reportType]
  const filteredRows = template.allRows.filter((row) => {
    if (filters.status && filters.status !== 'ALL' && row.status && row.status !== filters.status) {
      return false
    }
    if (
      filters.bookingSource &&
      filters.bookingSource !== 'ALL' &&
      row.source &&
      row.source !== filters.bookingSource
    ) {
      return false
    }
    if (
      filters.roomType &&
      filters.roomType !== 'ALL' &&
      row.roomType &&
      row.roomType !== 'All Room Types' &&
      row.roomType !== filters.roomType
    ) {
      return false
    }
    return true
  })

  const pageSize = Math.max(1, filters.pageSize)
  const total = filteredRows.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(Math.max(1, filters.page), totalPages)
  const start = (safePage - 1) * pageSize

  return {
    reportType: filters.reportType,
    filters,
    summaryMetrics: template.summaryMetrics,
    chartTitle: template.chartTitle,
    chartPoints: template.chartPoints,
    columns: template.columns,
    rows: filteredRows.slice(start, start + pageSize),
    total,
    page: safePage,
    pageSize,
    totalPages,
    exportSupported: false, // Enabled automatically once backend exposes export endpoint
  }
}

export async function getAdminReport(
  filters: AdminReportFilters,
): Promise<AdminReportResponse> {
  if (isMockEnabled()) {
    return buildMockReportResponse(filters)
  }

  const api = useApi()
  const suffix = REPORT_ENDPOINT_SUFFIX[filters.reportType]
  const response = await api.get<unknown>(`${ADMIN_ENDPOINTS.reports}/${suffix}`, {
    params: {
      startDate: filters.startDate,
      endDate: filters.endDate,
      status: filters.status && filters.status !== 'ALL' ? filters.status : undefined,
      bookingSource:
        filters.bookingSource && filters.bookingSource !== 'ALL'
          ? filters.bookingSource
          : undefined,
      roomType:
        filters.roomType && filters.roomType !== 'ALL' ? filters.roomType : undefined,
      granularity: filters.granularity,
      page: filters.page,
      pageSize: filters.pageSize,
    },
  })

  return adaptReportResponse(response.data, filters)
}

export async function exportAdminReport(filters: AdminReportFilters): Promise<Blob> {
  const api = useApi()
  const suffix = REPORT_ENDPOINT_SUFFIX[filters.reportType]
  const response = await api.get<Blob>(`${ADMIN_ENDPOINTS.reports}/${suffix}/export`, {
    params: {
      startDate: filters.startDate,
      endDate: filters.endDate,
      status: filters.status && filters.status !== 'ALL' ? filters.status : undefined,
      bookingSource:
        filters.bookingSource && filters.bookingSource !== 'ALL'
          ? filters.bookingSource
          : undefined,
      roomType:
        filters.roomType && filters.roomType !== 'ALL' ? filters.roomType : undefined,
    },
    responseType: 'blob',
  })
  return response.data
}

// ==========================================
// 3. Hotel Settings Service & Adapter
// ==========================================

let mockHotelSettingsStore: HotelSettings = {
  hotelId: 1,
  hotelName: 'StayZen Hotel Phnom Penh',
  description:
    'A boutique urban sanctuary offering serene rooms, attentive front desk service, and modern business amenities in central Phnom Penh.',
  address: {
    street: 'Street 240, Sangkat Chaktomuk',
    city: 'Phnom Penh',
    stateOrProvince: 'Phnom Penh',
    postalCode: '12207',
    country: 'Cambodia',
  },
  contact: {
    phone: '+855 23 998 877',
    email: 'reservations@stayzenhotel.com',
    website: 'https://stayzenhotel.com',
  },
  checkInPolicy: {
    standardCheckInTime: '14:00',
    earlyCheckInPolicy: 'Subject to room availability upon arrival; complimentary from 12:00 PM when available.',
    idVerificationRequired: true,
  },
  checkOutPolicy: {
    standardCheckOutTime: '12:00',
    lateCheckOutPolicy: 'Complimentary until 1:00 PM upon request; 50% nightly rate applies until 6:00 PM.',
  },
  hotelPolicies: {
    cancellationPolicy: 'Free cancellation up to 24 hours prior to check-in. Late cancellations incur a 1-night charge.',
    smokingPolicy: 'Strictly non-smoking in all guest rooms and indoor common areas.',
    petPolicy: 'Service animals are welcome; pets are not permitted.',
    additionalPolicies: 'Quiet hours are observed from 10:00 PM to 7:00 AM.',
  },
  propertyConfig: {
    currency: 'USD',
    timezone: 'Asia/Phnom_Penh',
    taxInclusiveRates: true,
  },
  updatedAt: '2026-12-20T09:30:00Z',
}

function adaptHotelSettings(payload: unknown): HotelSettings {
  const data = unwrapPayload(payload)
  const address = asRecord(data.address)
  const contact = asRecord(data.contact)
  const checkIn = asRecord(data.checkInPolicy)
  const checkOut = asRecord(data.checkOutPolicy)
  const policies = asRecord(data.hotelPolicies)
  const propConfig = asRecord(data.propertyConfig)

  return {
    hotelId: (data.hotelId ?? data.id ?? 1) as number | string,
    hotelName: toText(data.hotelName ?? data.name, ''),
    description: toText(data.description, ''),
    address: {
      street: toText(address.street ?? data.streetAddress, ''),
      city: toText(address.city ?? data.city, ''),
      stateOrProvince: toText(address.stateOrProvince ?? address.state ?? data.province, ''),
      postalCode: toText(address.postalCode ?? address.zipCode, ''),
      country: toText(address.country ?? data.country, ''),
    },
    contact: {
      phone: toText(contact.phone ?? data.phone, ''),
      email: toText(contact.email ?? data.email, ''),
      website: toText(contact.website ?? data.website, ''),
    },
    checkInPolicy: {
      standardCheckInTime: toText(checkIn.standardCheckInTime ?? data.checkInTime, '14:00'),
      earlyCheckInPolicy: toText(checkIn.earlyCheckInPolicy, ''),
      idVerificationRequired: toBoolean(checkIn.idVerificationRequired, true),
    },
    checkOutPolicy: {
      standardCheckOutTime: toText(checkOut.standardCheckOutTime ?? data.checkOutTime, '12:00'),
      lateCheckOutPolicy: toText(checkOut.lateCheckOutPolicy, ''),
    },
    hotelPolicies: {
      cancellationPolicy: toText(policies.cancellationPolicy, ''),
      smokingPolicy: toText(policies.smokingPolicy, ''),
      petPolicy: toText(policies.petPolicy, ''),
      additionalPolicies: toText(policies.additionalPolicies, ''),
    },
    propertyConfig: {
      currency: toText(propConfig.currency ?? data.currency, 'USD'),
      timezone: toText(propConfig.timezone ?? data.timezone, 'Asia/Phnom_Penh'),
      taxInclusiveRates: toBoolean(propConfig.taxInclusiveRates, true),
    },
    updatedAt: toText(data.updatedAt) || undefined,
  }
}

export async function getHotelSettings(): Promise<HotelSettings> {
  if (isMockEnabled()) {
    return structuredClone(mockHotelSettingsStore)
  }

  const api = useApi()
  const response = await api.get<unknown>(ADMIN_ENDPOINTS.settings)
  return adaptHotelSettings(response.data)
}

export async function updateHotelSettings(
  payload: UpdateHotelSettingsPayload,
): Promise<HotelSettings> {
  if (isMockEnabled()) {
    mockHotelSettingsStore = {
      ...mockHotelSettingsStore,
      ...structuredClone(payload),
      updatedAt: new Date().toISOString(),
    }
    return structuredClone(mockHotelSettingsStore)
  }

  const api = useApi()
  const response = await api.put<unknown>(ADMIN_ENDPOINTS.settings, payload)
  return adaptHotelSettings(response.data)
}
