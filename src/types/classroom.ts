// Google Classroom API Types

export interface Course {
  id: string
  name: string
  section?: string
  descriptionHeading?: string
  description?: string
  room?: string
  ownerId: string
  creationTime: string
  updateTime: string
  enrollmentCode?: string
  courseState: 'ACTIVE' | 'ARCHIVED' | 'PROVISIONED' | 'DECLINED' | 'SUSPENDED'
  alternateLink: string
  teacherGroupEmail?: string
  courseGroupEmail?: string
  guardiansEnabled?: boolean
  calendarId?: string
}

export interface CourseWork {
  courseId: string
  id: string
  title: string
  description?: string
  materials?: Material[]
  state: 'PUBLISHED' | 'DRAFT' | 'DELETED'
  alternateLink: string
  creationTime: string
  updateTime: string
  dueDate?: {
    year: number
    month: number
    day: number
  }
  dueTime?: {
    hours: number
    minutes: number
    seconds?: number
    nanos?: number
  }
  scheduledTime?: string
  maxPoints?: number
  workType: 'ASSIGNMENT' | 'SHORT_ANSWER_QUESTION' | 'MULTIPLE_CHOICE_QUESTION'
  associatedWithDeveloper?: boolean
  assigneeMode?: 'ALL_STUDENTS' | 'INDIVIDUAL_STUDENTS'
  submissionModificationMode?: 'MODIFIABLE' | 'MODIFIABLE_UNTIL_TURNED_IN'
  creatorUserId: string
  topicId?: string
  gradeCategory?: {
    id: string
    name: string
    weight: number
    defaultGradeDenominator?: number
  }
}

export interface Material {
  driveFile?: {
    driveFile: {
      id: string
      title: string
      alternateLink: string
      thumbnailUrl?: string
    }
    shareMode?: 'UNKNOWN_SHARE_MODE' | 'VIEW' | 'EDIT' | 'STUDENT_COPY'
  }
  youtubeVideo?: {
    id: string
    title: string
    alternateLink: string
    thumbnailUrl?: string
  }
  link?: {
    url: string
    title?: string
    thumbnailUrl?: string
  }
  form?: {
    formUrl: string
    responseUrl: string
    title: string
    thumbnailUrl?: string
  }
}

export interface StudentSubmission {
  courseId: string
  courseWorkId: string
  id: string
  userId: string
  creationTime: string
  updateTime: string
  state: 'NEW' | 'CREATED' | 'TURNED_IN' | 'RETURNED' | 'RECLAIMED_BY_STUDENT'
  late?: boolean
  draftGrade?: number
  assignedGrade?: number
  alternateLink: string
  courseWorkType: 'ASSIGNMENT' | 'SHORT_ANSWER_QUESTION' | 'MULTIPLE_CHOICE_QUESTION'
  associatedWithDeveloper?: boolean
  submissionHistory?: SubmissionHistory[]
}

export interface SubmissionHistory {
  stateHistory?: {
    state: 'NEW' | 'CREATED' | 'TURNED_IN' | 'RETURNED' | 'RECLAIMED_BY_STUDENT'
    stateTimestamp: string
    actorUserId: string
  }
  gradeHistory?: {
    pointsEarned: number
    maxPoints: number
    gradeTimestamp: string
    actorUserId: string
    gradeChangeType: 'UNKNOWN_GRADE_CHANGE_TYPE' | 'DRAFT_GRADE_POINTS_EARNED_CHANGE' | 'ASSIGNED_GRADE_POINTS_EARNED_CHANGE' | 'MAX_POINTS_CHANGE'
  }
}

export interface Announcement {
  courseId: string
  id: string
  text: string
  materials?: Material[]
  state: 'PUBLISHED' | 'DRAFT' | 'DELETED'
  alternateLink: string
  creationTime: string
  updateTime: string
  scheduledTime?: string
  assigneeMode?: 'ALL_STUDENTS' | 'INDIVIDUAL_STUDENTS'
  creatorUserId: string
}

export interface CourseWorkMaterial {
  courseId: string
  id: string
  title: string
  description?: string
  materials?: Material[]
  state: 'PUBLISHED' | 'DRAFT' | 'DELETED'
  alternateLink: string
  creationTime: string
  updateTime: string
  scheduledTime?: string
  topicId?: string
  creatorUserId: string
}

export interface Topic {
  courseId: string
  topicId: string
  name: string
  updateTime: string
}

export interface Teacher {
  courseId: string
  userId: string
  profile: UserProfile
}

export interface Student {
  courseId: string
  userId: string
  profile: UserProfile
  studentWorkFolder?: {
    id: string
    title: string
    alternateLink: string
  }
}

export interface UserProfile {
  id: string
  name: {
    givenName: string
    familyName: string
    fullName: string
  }
  emailAddress?: string
  photoUrl?: string
  permissions?: Array<{
    permission: 'PERMISSION_UNSPECIFIED' | 'CREATE_COURSE'
  }>
  verifiedTeacher?: boolean
}

// App-specific enriched types

export interface EnrichedCourseWork extends CourseWork {
  course?: Course
  submission?: StudentSubmission
  teacher?: UserProfile
  isOverdue: boolean
  isUrgent: boolean
  daysUntilDue?: number
  formattedDueDate?: string
}

export interface DashboardStats {
  totalAssignments: number
  dueToday: number
  urgent: number
  thisWeek: number
  overdue: number
  graded: number
  pending: number
  totalCourses: number
}

export interface CalendarEvent {
  id: string
  title: string
  courseId: string
  courseName: string
  courseColor?: string
  date: Date
  type: 'assignment' | 'announcement' | 'material'
  status?: 'pending' | 'submitted' | 'graded' | 'overdue'
  grade?: number
  maxPoints?: number
  alternateLink: string
}

export interface NotificationData {
  id: string
  type: 'new_assignment' | 'due_soon' | 'graded' | 'announcement' | 'overdue'
  title: string
  message: string
  courseId: string
  courseName: string
  timestamp: Date
  read: boolean
  actionUrl?: string
}

export interface AppSettings {
  darkMode: 'light' | 'dark' | 'system'
  notifications: boolean
  notificationTypes: {
    newAssignments: boolean
    dueSoon: boolean
    graded: boolean
    announcements: boolean
  }
  refreshInterval: number // minutes
  urgentThreshold: number // days
  showCompletedAssignments: boolean
  defaultView: 'dashboard' | 'calendar' | 'list'
  dailyDigest?: {
    enabled: boolean
    time: string // HH:MM format
  }
  devMode?: boolean // Development mode: use mock data
}

export interface SyncStatus {
  lastSync: Date | null
  syncing: boolean
  error: string | null
}
