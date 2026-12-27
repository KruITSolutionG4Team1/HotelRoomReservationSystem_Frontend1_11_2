export type GlobalUserRole =
  | 'Customer'
  | 'Hotel Admin'
  | 'Front Desk'
  | 'Housekeeping'
  | 'Super Admin'

export type AccountStatus = 'Active' | 'Suspended'
export type AuditAction = 'Create' | 'Update' | 'Suspend' | 'Activate' | 'Delete' | 'Login'

export interface GlobalUser {
  id: string
  fullName: string
  email: string
  role: GlobalUserRole
  status: AccountStatus
  createdAt: string
  lastActivity: string
}

export interface RoleDistribution {
  name: GlobalUserRole
  count: number
  percentage: number
  color: string
}

export interface SystemActivity {
  actor: string
  action: string
  target: string
  time: string
  status: string
}

export interface AdminActivity {
  actor: string
  action: string
  target: string
  time: string
}

export interface SuperAdminDashboardData {
  totalUsers: number
  systemActivityCount: number
  adminActivityCount: number
  roleDistribution: RoleDistribution[]
  systemActivities: SystemActivity[]
  adminActivities: AdminActivity[]
}

export interface GlobalSystemSettings {
  email: {
    senderName: string
    senderEmail: string
    smtpHost: string
    smtpPort: string
  }
}

export interface AuditLogRecord {
  id: string
  actor: string
  role: string
  action: AuditAction
  module: string
  targetResource: string
  date: string
  dateLabel: string
  time: string
  details: string
}

export interface PreviewActionResult {
  succeeded: boolean
  message: string
}

export interface SuperAdminService {
  getDashboard(): Promise<SuperAdminDashboardData>
  listUsers(): Promise<GlobalUser[]>
  getSystemSettings(): Promise<GlobalSystemSettings>
  saveSystemSettings(settings: GlobalSystemSettings): Promise<PreviewActionResult>
  testSmtpConnection(): Promise<PreviewActionResult>
  listAuditLogs(): Promise<AuditLogRecord[]>
}
