import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import {
  format,
  formatDistanceToNow,
  isToday,
  isTomorrow,
  isThisWeek,
  isPast,
  differenceInDays,
  parseISO,
} from 'date-fns'
import type { CourseWork, EnrichedCourseWork, StudentSubmission } from '../types/classroom'

/**
 * Merge Tailwind classes with clsx
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Convert Google Classroom date to JavaScript Date
 */
export function classroomDateToDate(
  dueDate?: { year: number; month: number; day: number },
  dueTime?: { hours: number; minutes: number }
): Date | null {
  if (!dueDate) return null

  const date = new Date(dueDate.year, dueDate.month - 1, dueDate.day)

  if (dueTime) {
    date.setHours(dueTime.hours || 0, dueTime.minutes || 0, 0, 0)
  } else {
    // Default to end of day if no time specified
    date.setHours(23, 59, 59, 999)
  }

  return date
}

/**
 * Format date for display
 */
export function formatDueDate(date: Date | null): string {
  if (!date) return 'No due date'

  if (isToday(date)) {
    return `Today, ${format(date, 'h:mm a')}`
  }

  if (isTomorrow(date)) {
    return `Tomorrow, ${format(date, 'h:mm a')}`
  }

  if (isThisWeek(date)) {
    return format(date, "EEEE, h:mm a") // e.g., "Monday, 3:00 PM"
  }

  return format(date, 'MMM d, h:mm a') // e.g., "Dec 12, 3:00 PM"
}

/**
 * Format date relative to now
 */
export function formatRelativeDate(date: Date): string {
  return formatDistanceToNow(date, { addSuffix: true })
}

/**
 * Check if assignment is overdue
 */
export function isOverdue(date: Date | null, submission?: StudentSubmission): boolean {
  if (!date) return false
  if (submission?.state === 'TURNED_IN' || submission?.state === 'RETURNED') {
    return false
  }
  return isPast(date) && !isToday(date)
}

/**
 * Check if assignment is urgent (due within threshold days)
 */
export function isUrgent(date: Date | null, thresholdDays = 2): boolean {
  if (!date || isPast(date)) return false
  const days = differenceInDays(date, new Date())
  return days <= thresholdDays
}

/**
 * Get days until due
 */
export function getDaysUntilDue(date: Date | null): number | null {
  if (!date) return null
  return differenceInDays(date, new Date())
}

/**
 * Enrich course work with computed properties
 */
export function enrichCourseWork(
  courseWork: CourseWork,
  submission?: StudentSubmission,
  urgentThreshold = 2
): EnrichedCourseWork {
  const dueDate = classroomDateToDate(courseWork.dueDate, courseWork.dueTime)
  const daysUntilDue = getDaysUntilDue(dueDate)

  return {
    ...courseWork,
    submission,
    isOverdue: isOverdue(dueDate, submission),
    isUrgent: isUrgent(dueDate, urgentThreshold),
    daysUntilDue: daysUntilDue ?? undefined,
    formattedDueDate: dueDate ? formatDueDate(dueDate) : undefined,
  }
}

/**
 * Get status badge color for assignment
 */
export function getStatusColor(
  submission?: StudentSubmission,
  isOverdue = false
): 'red' | 'yellow' | 'green' | 'blue' | 'gray' {
  if (isOverdue) return 'red'

  if (!submission || submission.state === 'NEW' || submission.state === 'CREATED') {
    return 'yellow'
  }

  if (submission.state === 'TURNED_IN') {
    return 'blue'
  }

  if (submission.state === 'RETURNED') {
    return submission.assignedGrade !== undefined ? 'green' : 'gray'
  }

  return 'gray'
}

/**
 * Get status label for assignment
 */
export function getStatusLabel(
  submission?: StudentSubmission,
  isOverdue = false
): string {
  if (isOverdue) return 'Overdue'

  if (!submission || submission.state === 'NEW' || submission.state === 'CREATED') {
    return 'Pending'
  }

  if (submission.state === 'TURNED_IN') {
    return 'Submitted'
  }

  if (submission.state === 'RETURNED') {
    return submission.assignedGrade !== undefined ? 'Graded' : 'Returned'
  }

  if (submission.state === 'RECLAIMED_BY_STUDENT') {
    return 'Reclaimed'
  }

  return 'Unknown'
}

/**
 * Format grade for display
 */
export function formatGrade(grade?: number | null, maxPoints?: number): string {
  if (grade === undefined || grade === null) return 'Not graded'
  if (maxPoints === undefined || maxPoints === 0) return `${grade} points`

  const percentage = Math.round((grade / maxPoints) * 100)
  return `${grade}/${maxPoints} (${percentage}%)`
}

/**
 * Get course color (deterministic from course ID)
 */
const COURSE_COLORS = [
  '#1967d2', // Blue
  '#1e8e3e', // Green
  '#f9ab00', // Yellow
  '#d93025', // Red
  '#8e24aa', // Purple
  '#e8710a', // Orange
  '#00897b', // Teal
  '#c53929', // Dark Red
  '#039be5', // Light Blue
  '#7cb342', // Light Green
]

export function getCourseColor(courseId: string): string {
  const hash = courseId.split('').reduce((acc, char) => {
    return char.charCodeAt(0) + ((acc << 5) - acc)
  }, 0)

  return COURSE_COLORS[Math.abs(hash) % COURSE_COLORS.length]
}

/**
 * Sort assignments by due date
 */
export function sortByDueDate<T extends { dueDate?: any; dueTime?: any }>(
  items: T[],
  ascending = true
): T[] {
  return [...items].sort((a, b) => {
    const dateA = classroomDateToDate(a.dueDate, a.dueTime)
    const dateB = classroomDateToDate(b.dueDate, b.dueTime)

    // Items without due dates go to the end
    if (!dateA && !dateB) return 0
    if (!dateA) return 1
    if (!dateB) return -1

    return ascending
      ? dateA.getTime() - dateB.getTime()
      : dateB.getTime() - dateA.getTime()
  })
}

/**
 * Filter assignments by date range
 */
export function filterByDateRange<T extends { dueDate?: any; dueTime?: any }>(
  items: T[],
  startDate?: Date,
  endDate?: Date
): T[] {
  return items.filter((item) => {
    const date = classroomDateToDate(item.dueDate, item.dueTime)
    if (!date) return false

    if (startDate && date < startDate) return false
    if (endDate && date > endDate) return false

    return true
  })
}

/**
 * Group assignments by date
 */
export function groupByDate<T extends { dueDate?: any; dueTime?: any }>(
  items: T[]
): Map<string, T[]> {
  const groups = new Map<string, T[]>()

  items.forEach((item) => {
    const date = classroomDateToDate(item.dueDate, item.dueTime)
    if (!date) {
      const key = 'No due date'
      groups.set(key, [...(groups.get(key) || []), item])
      return
    }

    let key: string
    if (isToday(date)) {
      key = 'Today'
    } else if (isTomorrow(date)) {
      key = 'Tomorrow'
    } else if (isThisWeek(date)) {
      key = format(date, 'EEEE') // e.g., "Monday"
    } else {
      key = format(date, 'MMM d, yyyy') // e.g., "Dec 12, 2024"
    }

    groups.set(key, [...(groups.get(key) || []), item])
  })

  return groups
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + '...'
}

/**
 * Parse ISO date string safely
 */
export function parseDate(dateString: string): Date | null {
  try {
    return parseISO(dateString)
  } catch {
    return null
  }
}

/**
 * Generate unique ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null
      func(...args)
    }

    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

/**
 * Open URL in new tab
 */
export function openInNewTab(url: string): void {
  chrome.tabs.create({ url })
}
