export type TaskType = 'assignment' | 'study' | 'personal' | 'subtask'
export type TaskPriority = 'high' | 'medium' | 'low'
export type TaskStatus = 'active' | 'completed' | 'archived'

export interface Task {
  id: string
  title: string
  description?: string

  // Linking to Classroom
  courseId?: string // linked to Classroom course
  courseWorkId?: string // linked to Classroom assignment

  // Task properties
  type: TaskType
  parentTaskId?: string // for subtasks
  dueDate?: string // ISO string
  completed: boolean
  completedAt?: string // ISO string
  status: TaskStatus

  // Organization
  priority: TaskPriority
  estimatedMinutes?: number
  tags: string[]
  notes?: string

  // Metadata
  createdAt: string
  updatedAt: string
  order: number // for manual sorting
}

export interface TaskGroup {
  title: string
  tasks: Task[]
  color?: string
}

export interface TaskFilter {
  type?: TaskType[]
  priority?: TaskPriority[]
  courseId?: string
  status?: TaskStatus
  showCompleted?: boolean
  showSubtasks?: boolean
}

export interface TaskStats {
  total: number
  completed: number
  overdue: number
  dueToday: number
  dueThisWeek: number
  byPriority: {
    high: number
    medium: number
    low: number
  }
  byCourse: Record<string, number>
}
