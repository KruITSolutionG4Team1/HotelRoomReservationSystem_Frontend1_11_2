import { computed } from 'vue'
import { housekeepingPreviewTasks } from '~/data/housekeepingPreview'
import type {
  HousekeepingTask,
  HousekeepingTaskNote,
  HousekeepingTaskPriority,
  HousekeepingTaskStatus,
  RoomProblemReport,
  RoomProblemReportInput,
} from '~/types/housekeeping'

export const useHousekeepingTasks = () => {
  const tasks = useState<HousekeepingTask[]>('housekeeping-preview-tasks', () =>
    housekeepingPreviewTasks.map((task) => ({
      ...task,
      notes: task.notes.map((note) => ({ ...note })),
    })),
  )
  const reports = useState<RoomProblemReport[]>('housekeeping-preview-problem-reports', () => [])

  const pendingCount = computed(() => tasks.value.filter((task) => task.status === 'PENDING').length)
  const inProgressCount = computed(() => tasks.value.filter((task) => task.status === 'IN_PROGRESS').length)
  const completedCount = computed(() => tasks.value.filter((task) => task.status === 'COMPLETED').length)

  function getTask(taskId: string): HousekeepingTask | undefined {
    return tasks.value.find((task) => task.id === taskId)
  }

  function startTask(taskId: string): void {
    const task = getTask(taskId)
    if (!task || task.status !== 'PENDING') return
    task.status = 'IN_PROGRESS'
    task.progressPercent = Math.max(task.progressPercent, 10)
  }

  function updateProgress(taskId: string, progressPercent: number): void {
    const task = getTask(taskId)
    if (!task || task.status === 'COMPLETED') return

    task.progressPercent = Math.min(99, Math.max(0, Math.round(progressPercent)))
    if (task.progressPercent > 0 && task.status === 'PENDING') {
      task.status = 'IN_PROGRESS'
    }
  }

  function completeTask(taskId: string): void {
    const task = getTask(taskId)
    if (!task) return
    task.status = 'COMPLETED'
    task.progressPercent = 100
  }

  function addTaskNote(taskId: string, message: string): void {
    const task = getTask(taskId)
    const trimmedMessage = message.trim()
    if (!task || !trimmedMessage) return

    const note: HousekeepingTaskNote = {
      id: `${taskId}-note-${Date.now()}`,
      author: 'You',
      message: trimmedMessage,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
    task.notes.unshift(note)
  }

  function reportRoomProblem(input: RoomProblemReportInput): RoomProblemReport {
    const report: RoomProblemReport = {
      ...input,
      reference: `RP-${String(reports.value.length + 1).padStart(4, '0')}`,
      submittedAt: new Date().toLocaleString(),
    }
    reports.value.unshift(report)

    return report
  }

  function statusLabel(status: HousekeepingTaskStatus): string {
    return {
      PENDING: 'Pending',
      IN_PROGRESS: 'In progress',
      COMPLETED: 'Completed',
    }[status]
  }

  function priorityLabel(priority: HousekeepingTaskPriority): string {
    return priority.charAt(0) + priority.slice(1).toLowerCase()
  }

  return {
    tasks,
    reports,
    pendingCount,
    inProgressCount,
    completedCount,
    getTask,
    startTask,
    updateProgress,
    completeTask,
    addTaskNote,
    reportRoomProblem,
    statusLabel,
    priorityLabel,
  }
}
