// ==========================================
// 1. Hotel Admin Dashboard Types
// ==========================================

export interface OperationalStatusItem {
  key: string
  label: string
  count: number
  tone?: 'neutral' | 'success' | 'warning' | 'danger'
}

export interface HotelAdminDashboardSummary {
  asOfDate: string
  currency: string
  totalReservations: {
    total: number
    activeCount: number
    periodLabel: string
  }
  occupancySummary: {
    occupancyRate: number // Backend-calculated percentage (e.g. 78.3)
    occupiedRooms: number
    totalRooms: number
    periodLabel: string
  }
  availableRoomSummary: {
    availableRooms: number
    reservedRooms: number
    maintenanceRooms: number
  }
  todayMovements: {
    arrivalsTotal: number
    arrivalsCheckedIn: number
    departuresTotal: number
    departuresCompleted: number
  }
  revenueSummary: {
    totalRevenue: number // Backend-calculated official figure
    pendingAmount: number
    periodLabel: string
  }
  operationalStatuses: OperationalStatusItem[]
}

// ==========================================
// 2. Reports Types
// ==========================================

export type AdminReportType =
  | 'RESERVATIONS'
  | 'OCCUPANCY'
  | 'REVENUE'
  | 'ROOM_PERFORMANCE'

export interface AdminReportFilters {
  reportType: AdminReportType
  startDate: string
  endDate: string
  status?: string
  bookingSource?: string
  roomType?: string
  granularity?: 'DAILY' | 'WEEKLY' | 'MONTHLY'
  page: number
  pageSize: number
}

export interface ReportSummaryMetric {
  key: string
  label: string
  formattedValue: string
  sublabel?: string
}

export interface ReportChartPoint {
  label: string
  value: number
  formattedValue: string
  secondaryLabel?: string
}

export interface ReportTableColumn {
  key: string
  label: string
  align?: 'left' | 'right' | 'center'
}

export type ReportTableRow = Record<string, string | number>

export interface AdminReportResponse {
  reportType: AdminReportType
  filters: AdminReportFilters
  summaryMetrics: ReportSummaryMetric[]
  chartTitle: string
  chartPoints: ReportChartPoint[]
  columns: ReportTableColumn[]
  rows: ReportTableRow[]
  total: number
  page: number
  pageSize: number
  totalPages: number
  exportSupported: boolean
}

// ==========================================
// 3. Hotel Settings (Hotel Information) Types
// ==========================================

export interface HotelAddressSettings {
  street: string
  city: string
  stateOrProvince: string
  postalCode: string
  country: string
}

export interface HotelContactSettings {
  phone: string
  email: string
  website: string
}

export interface HotelCheckInPolicy {
  standardCheckInTime: string
  earlyCheckInPolicy: string
  idVerificationRequired: boolean
}

export interface HotelCheckOutPolicy {
  standardCheckOutTime: string
  lateCheckOutPolicy: string
}

export interface HotelGeneralPolicies {
  cancellationPolicy: string
  smokingPolicy: string
  petPolicy: string
  additionalPolicies: string
}

export interface HotelPropertyConfiguration {
  currency: string
  timezone: string
  taxInclusiveRates: boolean
}

export interface HotelSettings {
  hotelId: number | string
  hotelName: string
  description: string
  address: HotelAddressSettings
  contact: HotelContactSettings
  checkInPolicy: HotelCheckInPolicy
  checkOutPolicy: HotelCheckOutPolicy
  hotelPolicies: HotelGeneralPolicies
  propertyConfig: HotelPropertyConfiguration
  updatedAt?: string
}

export type UpdateHotelSettingsPayload = Omit<HotelSettings, 'hotelId' | 'updatedAt'>
