export type HousekeepingTaskStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED'
export type HousekeepingTaskPriority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT'

export type RoomProblemCategory =
  | 'Maintenance'
  | 'Damage'
  | 'Missing item'
  | 'Cleanliness'
  | 'Other'

export interface HousekeepingTaskNote {
  id: string
  author: string
  message: string
  createdAt: string
}

export interface HousekeepingTask {
  id: string
  reference: string
  roomNumber: string
  floor: string
  roomType: string
  taskType: string
  assignedTo: string
  assignedBy: string
  assignedAt: string
  dueBy: string
  priority: HousekeepingTaskPriority
  status: HousekeepingTaskStatus
  description: string
  progressPercent: number
  notes: HousekeepingTaskNote[]
}

export interface RoomProblemReportInput {
  roomNumber: string
  category: RoomProblemCategory
  description: string
  priority: HousekeepingTaskPriority
  imageName?: string
}

export interface RoomProblemReport extends RoomProblemReportInput {
  reference: string
  submittedAt: string
}
