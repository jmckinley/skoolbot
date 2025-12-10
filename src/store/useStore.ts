import { create } from 'zustand'
import type {
  Course,
  CourseWork,
  StudentSubmission,
  Announcement,
  EnrichedCourseWork,
  DashboardStats,
  AppSettings,
  SyncStatus,
  NotificationData,
} from '../types/classroom'
import type { Task, TaskStats, TaskFilter } from '../types/tasks'
import { enrichCourseWork, classroomDateToDate } from '../lib/utils'
import { isToday, isThisWeek } from 'date-fns'

interface AppState {
  // Auth
  isAuthenticated: boolean
  authToken: string | null
  userEmail: string | null

  // Data
  courses: Course[]
  courseWork: CourseWork[]
  submissions: StudentSubmission[]
  announcements: Announcement[]

  // UI State
  currentView: 'dashboard' | 'calendar' | 'list'
  selectedCourseId: string | null
  searchQuery: string
  settings: AppSettings

  // Sync Status
  syncStatus: SyncStatus

  // Notifications
  notifications: NotificationData[]

  // Tasks
  tasks: Task[]
  taskFilter: TaskFilter

  // Actions
  setAuthenticated: (isAuth: boolean, token?: string, email?: string) => void
  logout: () => void

  setCourses: (courses: Course[]) => void
  setCourseWork: (courseWork: CourseWork[]) => void
  setSubmissions: (submissions: StudentSubmission[]) => void
  setAnnouncements: (announcements: Announcement[]) => void

  setCurrentView: (view: 'dashboard' | 'calendar' | 'list') => void
  setSelectedCourseId: (courseId: string | null) => void
  setSearchQuery: (query: string) => void

  updateSettings: (settings: Partial<AppSettings>) => void

  setSyncStatus: (status: Partial<SyncStatus>) => void

  addNotification: (notification: NotificationData) => void
  markNotificationRead: (id: string) => void
  clearNotifications: () => void

  // Task actions
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'order'>) => void
  updateTask: (id: string, updates: Partial<Task>) => void
  deleteTask: (id: string) => void
  toggleTaskComplete: (id: string) => void
  setTaskFilter: (filter: Partial<TaskFilter>) => void
  syncTasksFromAssignments: () => void

  // Computed
  getEnrichedCourseWork: () => EnrichedCourseWork[]
  getDashboardStats: () => DashboardStats
  getFilteredCourseWork: () => EnrichedCourseWork[]
  getFilteredTasks: () => Task[]
  getTaskStats: () => TaskStats
}

const DEFAULT_SETTINGS: AppSettings = {
  darkMode: 'system',
  notifications: true,
  notificationTypes: {
    newAssignments: true,
    dueSoon: true,
    graded: true,
    announcements: true,
  },
  refreshInterval: 15,
  urgentThreshold: 2,
  showCompletedAssignments: false,
  defaultView: 'dashboard',
}

export const useStore = create<AppState>((set, get) => ({
  // Initial state
  isAuthenticated: false,
  authToken: null,
  userEmail: null,

  courses: [],
  courseWork: [],
  submissions: [],
  announcements: [],

  currentView: 'dashboard',
  selectedCourseId: null,
  searchQuery: '',
  settings: DEFAULT_SETTINGS,

  syncStatus: {
    lastSync: null,
    syncing: false,
    error: null,
  },

  notifications: [],

  tasks: [],
  taskFilter: {
    showCompleted: false,
    showSubtasks: true,
  },

  // Auth actions
  setAuthenticated: (isAuth, token, email) => {
    set({ isAuthenticated: isAuth, authToken: token || null, userEmail: email || null })
    if (token) {
      chrome.storage.local.set({ authToken: token, userEmail: email })
    }
  },

  logout: async () => {
    await chrome.storage.local.remove(['authToken', 'userEmail'])
    set({
      isAuthenticated: false,
      authToken: null,
      userEmail: null,
      courses: [],
      courseWork: [],
      submissions: [],
      announcements: [],
    })
  },

  // Data actions
  setCourses: (courses) => set({ courses }),
  setCourseWork: (courseWork) => set({ courseWork }),
  setSubmissions: (submissions) => set({ submissions }),
  setAnnouncements: (announcements) => set({ announcements }),

  // UI actions
  setCurrentView: (view) => set({ currentView: view }),
  setSelectedCourseId: (courseId) => set({ selectedCourseId: courseId }),
  setSearchQuery: (query) => set({ searchQuery: query }),

  updateSettings: (newSettings) =>
    set((state) => ({
      settings: { ...state.settings, ...newSettings },
    })),

  setSyncStatus: (status) =>
    set((state) => ({
      syncStatus: { ...state.syncStatus, ...status },
    })),

  // Notifications
  addNotification: (notification) =>
    set((state) => ({
      notifications: [notification, ...state.notifications],
    })),

  markNotificationRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    })),

  clearNotifications: () => set({ notifications: [] }),

  // Task actions
  addTask: (taskData) => {
    const newTask: Task = {
      ...taskData,
      id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      order: get().tasks.length,
    }
    set((state) => ({
      tasks: [...state.tasks, newTask],
    }))
    chrome.storage.local.set({ tasks: get().tasks })
  },

  updateTask: (id, updates) => {
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === id
          ? { ...task, ...updates, updatedAt: new Date().toISOString() }
          : task
      ),
    }))
    chrome.storage.local.set({ tasks: get().tasks })
  },

  deleteTask: (id) => {
    set((state) => ({
      tasks: state.tasks.filter((task) => task.id !== id && task.parentTaskId !== id),
    }))
    chrome.storage.local.set({ tasks: get().tasks })
  },

  toggleTaskComplete: (id) => {
    const task = get().tasks.find((t) => t.id === id)
    if (!task) return

    const completed = !task.completed
    const updates: Partial<Task> = {
      completed,
      completedAt: completed ? new Date().toISOString() : undefined,
      status: completed ? 'completed' : 'active',
    }

    get().updateTask(id, updates)
  },

  setTaskFilter: (filter) => {
    set((state) => ({
      taskFilter: { ...state.taskFilter, ...filter },
    }))
  },

  syncTasksFromAssignments: () => {
    const { courseWork, submissions, tasks } = get()
    const existingTaskIds = new Set(
      tasks.filter((t) => t.courseWorkId).map((t) => t.courseWorkId)
    )

    const newTasks: Task[] = []

    courseWork.forEach((cw) => {
      // Skip if task already exists for this assignment
      if (existingTaskIds.has(cw.id)) return

      // Check if already submitted
      const submission = submissions.find(
        (s) => s.courseWorkId === cw.id && s.courseId === cw.courseId
      )
      const isCompleted =
        submission?.state === 'TURNED_IN' || submission?.state === 'RETURNED'

      // Create task from assignment
      const task: Task = {
        id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        title: cw.title,
        description: cw.description,
        courseId: cw.courseId,
        courseWorkId: cw.id,
        type: 'assignment',
        dueDate: cw.dueDate
          ? new Date(
              cw.dueDate.year,
              cw.dueDate.month - 1,
              cw.dueDate.day,
              cw.dueTime?.hours || 23,
              cw.dueTime?.minutes || 59
            ).toISOString()
          : undefined,
        completed: isCompleted,
        completedAt: isCompleted ? submission?.updateTime : undefined,
        status: isCompleted ? 'completed' : 'active',
        priority: 'medium',
        tags: [],
        createdAt: cw.creationTime || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        order: tasks.length + newTasks.length,
      }

      newTasks.push(task)
    })

    if (newTasks.length > 0) {
      set((state) => ({
        tasks: [...state.tasks, ...newTasks],
      }))
      chrome.storage.local.set({ tasks: get().tasks })
    }
  },

  // Computed values
  getEnrichedCourseWork: () => {
    const { courseWork, submissions, courses, settings } = get()

    return courseWork.map((cw) => {
      const submission = submissions.find(
        (s) => s.courseWorkId === cw.id && s.courseId === cw.courseId
      )
      const course = courses.find((c) => c.id === cw.courseId)

      const enriched = enrichCourseWork(cw, submission, settings.urgentThreshold)
      return {
        ...enriched,
        course,
      }
    })
  },

  getDashboardStats: () => {
    const enrichedWork = get().getEnrichedCourseWork()
    const courses = get().courses

    const stats: DashboardStats = {
      totalAssignments: enrichedWork.length,
      dueToday: 0,
      urgent: 0,
      thisWeek: 0,
      overdue: 0,
      graded: 0,
      pending: 0,
      totalCourses: courses.length,
    }

    enrichedWork.forEach((work) => {
      const dueDate = classroomDateToDate(work.dueDate, work.dueTime)

      if (work.isOverdue) {
        stats.overdue++
        stats.urgent++ // Overdue assignments are also urgent
      }

      if (work.isUrgent && !work.isOverdue) {
        stats.urgent++
      }

      if (dueDate && isToday(dueDate)) {
        stats.dueToday++
      }

      if (dueDate && isThisWeek(dueDate)) {
        stats.thisWeek++
      }

      if (work.submission?.assignedGrade !== undefined && work.submission?.assignedGrade !== null) {
        stats.graded++
      } else if (
        !work.submission ||
        work.submission.state === 'NEW' ||
        work.submission.state === 'CREATED'
      ) {
        stats.pending++
      }
    })

    return stats
  },

  getFilteredCourseWork: () => {
    const {
      getEnrichedCourseWork,
      selectedCourseId,
      searchQuery,
      settings,
    } = get()

    let filtered = getEnrichedCourseWork()

    // Filter by course
    if (selectedCourseId) {
      filtered = filtered.filter((w) => w.courseId === selectedCourseId)
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (w) =>
          w.title.toLowerCase().includes(query) ||
          w.description?.toLowerCase().includes(query) ||
          w.course?.name.toLowerCase().includes(query)
      )
    }

    // Filter completed assignments
    if (!settings.showCompletedAssignments) {
      filtered = filtered.filter((w) => {
        const isCompleted =
          w.submission?.state === 'RETURNED' &&
          w.submission?.assignedGrade !== undefined
        return !isCompleted
      })
    }

    return filtered
  },

  getFilteredTasks: () => {
    const { tasks, taskFilter } = get()

    let filtered = tasks.filter((task) => {
      // Filter by status
      if (!taskFilter.showCompleted && task.completed) return false

      // Filter by type
      if (taskFilter.type && !taskFilter.type.includes(task.type)) return false

      // Filter by priority
      if (taskFilter.priority && !taskFilter.priority.includes(task.priority)) return false

      // Filter by course
      if (taskFilter.courseId && task.courseId !== taskFilter.courseId) return false

      // Filter by task status
      if (taskFilter.status && task.status !== taskFilter.status) return false

      // Filter subtasks
      if (!taskFilter.showSubtasks && task.parentTaskId) return false

      return true
    })

    // Sort by order, then by due date
    filtered.sort((a, b) => {
      if (a.order !== b.order) return a.order - b.order
      if (a.dueDate && b.dueDate) return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
      if (a.dueDate) return -1
      if (b.dueDate) return 1
      return 0
    })

    return filtered
  },

  getTaskStats: () => {
    const tasks = get().tasks

    const stats: TaskStats = {
      total: tasks.filter((t) => !t.parentTaskId).length,
      completed: tasks.filter((t) => t.completed && !t.parentTaskId).length,
      overdue: 0,
      dueToday: 0,
      dueThisWeek: 0,
      byPriority: {
        high: 0,
        medium: 0,
        low: 0,
      },
      byCourse: {},
    }

    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())

    tasks.forEach((task) => {
      if (task.parentTaskId) return // Skip subtasks in stats

      // Count by priority
      stats.byPriority[task.priority]++

      // Count by course
      if (task.courseId) {
        stats.byCourse[task.courseId] = (stats.byCourse[task.courseId] || 0) + 1
      }

      if (!task.completed && task.dueDate) {
        const dueDate = new Date(task.dueDate)
        const dueDay = new Date(dueDate.getFullYear(), dueDate.getMonth(), dueDate.getDate())

        // Overdue
        if (dueDay < today) {
          stats.overdue++
        }

        // Due today
        if (isToday(dueDate)) {
          stats.dueToday++
        }

        // Due this week
        if (isThisWeek(dueDate)) {
          stats.dueThisWeek++
        }
      }
    })

    return stats
  },
}))

// Load settings and tasks from storage on init
chrome.storage.local.get(['settings', 'authToken', 'userEmail', 'tasks']).then((result) => {
  if (result.settings) {
    useStore.setState({ settings: { ...DEFAULT_SETTINGS, ...(result.settings as Partial<AppSettings>) } })
  }
  if (result.authToken && typeof result.authToken === 'string') {
    useStore.setState({
      isAuthenticated: true,
      authToken: result.authToken,
      userEmail: typeof result.userEmail === 'string' ? result.userEmail : null,
    })
  }
  if (Array.isArray(result.tasks)) {
    useStore.setState({ tasks: result.tasks })
  }
})

// Save settings to storage when changed
let previousSettings: AppSettings | null = null
useStore.subscribe((state) => {
  if (state.settings !== previousSettings) {
    previousSettings = state.settings
    chrome.storage.local.set({ settings: state.settings })
  }
})
