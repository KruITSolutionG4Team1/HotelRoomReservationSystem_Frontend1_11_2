import type {
  AuditLogRecord,
  GlobalSystemSettings,
  GlobalUser,
  SuperAdminDashboardData,
  SuperAdminService,
} from '~/types/superAdmin'

const dashboardData: SuperAdminDashboardData = {
  totalUsers: 1250,
  systemActivityCount: 86,
  adminActivityCount: 24,
  roleDistribution: [
    { name: 'Customer', count: 1125, percentage: 90, color: 'bg-blue-500' },
    { name: 'Hotel Admin', count: 38, percentage: 3, color: 'bg-amber-500' },
    { name: 'Front Desk', count: 50, percentage: 4, color: 'bg-emerald-500' },
    { name: 'Housekeeping', count: 25, percentage: 2, color: 'bg-purple-500' },
    { name: 'Super Admin', count: 12, percentage: 1, color: 'bg-rose-500' },
  ],
  systemActivities: [
    {
      actor: 'System',
      action: 'User account registered',
      target: 'New customer account',
      time: '10 minutes ago',
      status: 'Completed',
    },
    {
      actor: 'System',
      action: 'Account verification',
      target: 'Customer account',
      time: '35 minutes ago',
      status: 'Completed',
    },
    {
      actor: 'System',
      action: 'System notification sent',
      target: 'All users',
      time: '1 hour ago',
      status: 'Completed',
    },
  ],
  adminActivities: [
    {
      actor: 'Super Admin',
      action: 'Updated system settings',
      target: 'Global configuration',
      time: '20 minutes ago',
    },
    {
      actor: 'Super Admin',
      action: 'Reviewed admin account',
      target: 'Hotel Admin account',
      time: '2 hours ago',
    },
    {
      actor: 'Super Admin',
      action: 'Viewed audit logs',
      target: 'System activity records',
      time: 'Yesterday',
    },
  ],
}

const users: GlobalUser[] = [
  {
    id: 'USR-001',
    fullName: 'Mina Chan',
    email: 'mina.chan@example.com',
    role: 'Customer',
    status: 'Active',
    createdAt: 'Nov 22, 2026',
    lastActivity: '10 minutes ago',
  },
  {
    id: 'USR-002',
    fullName: 'Arthur Lin',
    email: 'a.lin@aureliagrand.com',
    role: 'Hotel Admin',
    status: 'Active',
    createdAt: 'Oct 18, 2026',
    lastActivity: 'Today, 09:42',
  },
  {
    id: 'USR-003',
    fullName: 'Victor Sterling',
    email: 'v.sterling@aureliagrand.com',
    role: 'Hotel Admin',
    status: 'Suspended',
    createdAt: 'Sep 02, 2026',
    lastActivity: 'Nov 22, 2026',
  },
  {
    id: 'USR-004',
    fullName: 'Sarah Kim',
    email: 'sarah.kim@aureliagrand.com',
    role: 'Front Desk',
    status: 'Active',
    createdAt: 'Oct 11, 2026',
    lastActivity: 'Today, 08:15',
  },
  {
    id: 'USR-005',
    fullName: 'Jon Dara',
    email: 'jon.dara@aureliagrand.com',
    role: 'Housekeeping',
    status: 'Active',
    createdAt: 'Oct 08, 2026',
    lastActivity: 'Yesterday',
  },
  {
    id: 'USR-006',
    fullName: 'System Owner',
    email: 'owner@stayzen.example',
    role: 'Super Admin',
    status: 'Active',
    createdAt: 'Aug 01, 2026',
    lastActivity: 'Today, 09:42',
  },
  {
    id: 'USR-007',
    fullName: 'Dara Sovan',
    email: 'dara.sovan@example.com',
    role: 'Customer',
    status: 'Suspended',
    createdAt: 'Oct 02, 2026',
    lastActivity: 'Nov 19, 2026',
  },
  {
    id: 'USR-008',
    fullName: 'Pheaktra Lim',
    email: 'pheaktra.lim@aureliagrand.com',
    role: 'Front Desk',
    status: 'Active',
    createdAt: 'Sep 27, 2026',
    lastActivity: 'Today, 07:55',
  },
  {
    id: 'USR-009',
    fullName: 'Sophea Vann',
    email: 'sophea.vann@aureliagrand.com',
    role: 'Housekeeping',
    status: 'Suspended',
    createdAt: 'Sep 14, 2026',
    lastActivity: 'Nov 16, 2026',
  },
  {
    id: 'USR-010',
    fullName: 'Beatrice Holloway',
    email: 'b.holloway@aureliagrand.com',
    role: 'Hotel Admin',
    status: 'Active',
    createdAt: 'Aug 19, 2026',
    lastActivity: 'Yesterday',
  },
]

const systemSettings: GlobalSystemSettings = {
  email: {
    senderName: 'StayZen System Notifications',
    senderEmail: 'no-reply@stayzen.example',
    smtpHost: 'smtp.platform.example',
    smtpPort: '587',
  },
}

const auditLogs: AuditLogRecord[] = [
  {
    id: 'log-001',
    actor: 'System Owner',
    role: 'Super Admin',
    action: 'Update',
    module: 'Email Config',
    targetResource: 'Platform email delivery',
    date: '2026-11-23',
    dateLabel: 'Nov 23, 2026',
    time: '09:42',
    details: 'Verified SMTP connection on port 587',
  },
  {
    id: 'log-002',
    actor: 'Arthur Lin',
    role: 'Hotel Admin',
    action: 'Create',
    module: 'Staff Management',
    targetResource: 'User STF-109',
    date: '2026-11-23',
    dateLabel: 'Nov 23, 2026',
    time: '08:15',
    details: 'Provisioned Housekeeping account STF-109',
  },
  {
    id: 'log-003',
    actor: 'System Owner',
    role: 'Super Admin',
    action: 'Suspend',
    module: 'Admin Accounts',
    targetResource: 'User ADM-003',
    date: '2026-11-22',
    dateLabel: 'Nov 22, 2026',
    time: '17:30',
    details: 'Suspended ADM-003 (Victor Sterling)',
  },
  {
    id: 'log-004',
    actor: 'Sarah Kim',
    role: 'Front Desk',
    action: 'Login',
    module: 'Authentication',
    targetResource: 'Front desk workspace',
    date: '2026-11-22',
    dateLabel: 'Nov 22, 2026',
    time: '16:48',
    details: 'Signed in from the front desk workspace',
  },
  {
    id: 'log-005',
    actor: 'System Owner',
    role: 'Super Admin',
    action: 'Update',
    module: 'System Settings',
    targetResource: 'Global display currency',
    date: '2026-11-22',
    dateLabel: 'Nov 22, 2026',
    time: '14:12',
    details: 'Changed the default display currency',
  },
  {
    id: 'log-006',
    actor: 'Arthur Lin',
    role: 'Hotel Admin',
    action: 'Activate',
    module: 'Admin Accounts',
    targetResource: 'User ADM-002',
    date: '2026-11-21',
    dateLabel: 'Nov 21, 2026',
    time: '11:06',
    details: 'Activated admin account ADM-002',
  },
  {
    id: 'log-007',
    actor: 'System',
    role: 'System',
    action: 'Create',
    module: 'User Accounts',
    targetResource: 'New customer account',
    date: '2026-11-21',
    dateLabel: 'Nov 21, 2026',
    time: '09:25',
    details: 'Customer account registration completed',
  },
  {
    id: 'log-008',
    actor: 'System Owner',
    role: 'Super Admin',
    action: 'Delete',
    module: 'User Accounts',
    targetResource: 'Duplicate test account',
    date: '2026-11-20',
    dateLabel: 'Nov 20, 2026',
    time: '17:02',
    details: 'Removed a duplicate test account',
  },
  {
    id: 'log-009',
    actor: 'Jon Dara',
    role: 'Housekeeping',
    action: 'Login',
    module: 'Authentication',
    targetResource: 'Housekeeping workspace',
    date: '2026-11-20',
    dateLabel: 'Nov 20, 2026',
    time: '08:04',
    details: 'Signed in to the housekeeping workspace',
  },
  {
    id: 'log-010',
    actor: 'System Owner',
    role: 'Super Admin',
    action: 'Update',
    module: 'Email Config',
    targetResource: 'Platform sender identity',
    date: '2026-11-19',
    dateLabel: 'Nov 19, 2026',
    time: '13:31',
    details: 'Updated the platform sender identity',
  },
]

export const superAdminPreviewService: SuperAdminService = {
  async getDashboard() {
    return {
      ...dashboardData,
      roleDistribution: dashboardData.roleDistribution.map((role) => ({ ...role })),
      systemActivities: dashboardData.systemActivities.map((activity) => ({ ...activity })),
      adminActivities: dashboardData.adminActivities.map((activity) => ({ ...activity })),
    }
  },

  async listUsers() {
    return users.map((user) => ({ ...user }))
  },

  async getSystemSettings() {
    return { email: { ...systemSettings.email } }
  },

  async saveSystemSettings(_settings) {
    return {
      succeeded: false,
      message: 'Preview only: settings are not saved to a server.',
    }
  },

  async testSmtpConnection() {
    return {
      succeeded: false,
      message: 'Preview only: no SMTP service is connected.',
    }
  },

  async listAuditLogs() {
    return auditLogs.map((record) => ({ ...record }))
  },
}
