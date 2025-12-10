import { useMemo, useState } from 'react'
import { useStore } from '@/store/useStore'
import AssignmentCard from './AssignmentCard'
import AnnouncementCard from './AnnouncementCard'
import TaskItem from './TaskItem'
import { Card, CardContent } from './ui/Card'
import Button from './ui/Button'
import {
  Sun,
  Calendar,
  AlertCircle,
  CheckCircle,
  MessageSquare,
  TrendingUp,
  Clock,
  RefreshCw,
  ListTodo
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { isToday, isTomorrow, startOfDay, endOfDay, parseISO, isPast } from 'date-fns'
import { classroomDateToDate, sortByDueDate } from '@/lib/utils'

type DigestFilter = 'all' | 'overdue' | 'dueToday' | 'dueTomorrow'

export default function DailyDigest() {
  const {
    getEnrichedCourseWork,
    announcements,
    courses,
    syncStatus,
    getFilteredTasks,
  } = useStore()

  const [activeFilter, setActiveFilter] = useState<DigestFilter>('all')

  const allAssignments = getEnrichedCourseWork()
  const allTasks = getFilteredTasks()
  const today = new Date()

  // Calculate digest data
  const digest = useMemo(() => {
    const dueToday = allAssignments.filter((a) => {
      const dueDate = classroomDateToDate(a.dueDate, a.dueTime)
      return dueDate && isToday(dueDate) && !a.submission?.state?.includes('TURNED_IN')
    })

    const dueTomorrow = allAssignments.filter((a) => {
      const dueDate = classroomDateToDate(a.dueDate, a.dueTime)
      return dueDate && isTomorrow(dueDate) && !a.submission?.state?.includes('TURNED_IN')
    })

    const overdue = allAssignments.filter((a) => a.isOverdue)

    // Tasks
    const tasksDueToday = allTasks.filter((t) => {
      if (t.completed || !t.dueDate || t.parentTaskId) return false
      const dueDate = new Date(t.dueDate)
      return isToday(dueDate)
    })

    const tasksDueTomorrow = allTasks.filter((t) => {
      if (t.completed || !t.dueDate || t.parentTaskId) return false
      const dueDate = new Date(t.dueDate)
      return isTomorrow(dueDate)
    })

    const tasksOverdue = allTasks.filter((t) => {
      if (t.completed || !t.dueDate || t.parentTaskId) return false
      const dueDate = new Date(t.dueDate)
      return isPast(dueDate) && !isToday(dueDate)
    })

    const recentlyGraded = allAssignments.filter((a) => {
      if (!a.submission?.assignedGrade) return false
      const updateTime = parseISO(a.submission.updateTime)
      const oneDayAgo = new Date(today.getTime() - 24 * 60 * 60 * 1000)
      return updateTime > oneDayAgo
    })

    const todayAnnouncements = announcements.filter((ann) => {
      const creationTime = parseISO(ann.creationTime)
      return (
        creationTime >= startOfDay(today) &&
        creationTime <= endOfDay(today)
      )
    }).map((ann) => ({
      ...ann,
      courseName: courses.find((c) => c.id === ann.courseId)?.name,
    }))

    return {
      dueToday: sortByDueDate(dueToday, true),
      dueTomorrow: sortByDueDate(dueTomorrow, true),
      overdue: sortByDueDate(overdue, true),
      tasksDueToday,
      tasksDueTomorrow,
      tasksOverdue,
      recentlyGraded: recentlyGraded.sort((a, b) => {
        const timeA = parseISO(a.submission!.updateTime).getTime()
        const timeB = parseISO(b.submission!.updateTime).getTime()
        return timeB - timeA
      }),
      todayAnnouncements,
    }
  }, [allAssignments, allTasks, announcements, courses, today])

  const handleSync = () => {
    chrome.runtime.sendMessage({ type: 'SYNC_NOW' })
  }

  const handleFilterClick = (filter: DigestFilter) => {
    setActiveFilter(activeFilter === filter ? 'all' : filter)
  }

  const shouldShowSection = (section: DigestFilter) => {
    return activeFilter === 'all' || activeFilter === section
  }

  const getGreeting = () => {
    const hour = today.getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 17) return 'Good afternoon'
    return 'Good evening'
  }

  const getTotalItems = () => {
    return (
      digest.dueToday.length +
      digest.overdue.length +
      digest.tasksDueToday.length +
      digest.tasksOverdue.length +
      digest.recentlyGraded.length +
      digest.todayAnnouncements.length
    )
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary-500 to-blue-600 text-white p-6">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/20 rounded-full backdrop-blur-sm">
              <Sun className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">{getGreeting()}!</h1>
              <p className="text-sm text-white/80">
                {today.toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={handleSync}
            loading={syncStatus.syncing}
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-2 mt-4">
          <button
            onClick={() => handleFilterClick('overdue')}
            className={cn(
              'bg-white/10 backdrop-blur-sm rounded-lg p-3 transition-all hover:bg-white/20 active:scale-95',
              activeFilter === 'overdue' && 'ring-2 ring-white bg-white/20'
            )}
          >
            <div className="flex items-center gap-1 mb-1">
              <AlertCircle className="w-3.5 h-3.5" />
              <span className="text-xs font-medium">Overdue</span>
            </div>
            <p className="text-2xl font-bold">{digest.overdue.length + digest.tasksOverdue.length}</p>
          </button>

          <button
            onClick={() => handleFilterClick('dueToday')}
            className={cn(
              'bg-white/10 backdrop-blur-sm rounded-lg p-3 transition-all hover:bg-white/20 active:scale-95',
              activeFilter === 'dueToday' && 'ring-2 ring-white bg-white/20'
            )}
          >
            <div className="flex items-center gap-1 mb-1">
              <Calendar className="w-3.5 h-3.5" />
              <span className="text-xs font-medium">Today</span>
            </div>
            <p className="text-2xl font-bold">{digest.dueToday.length + digest.tasksDueToday.length}</p>
          </button>

          <button
            onClick={() => handleFilterClick('dueTomorrow')}
            className={cn(
              'bg-white/10 backdrop-blur-sm rounded-lg p-3 transition-all hover:bg-white/20 active:scale-95',
              activeFilter === 'dueTomorrow' && 'ring-2 ring-white bg-white/20'
            )}
          >
            <div className="flex items-center gap-1 mb-1">
              <Clock className="w-3.5 h-3.5" />
              <span className="text-xs font-medium">Tomorrow</span>
            </div>
            <p className="text-2xl font-bold">{digest.dueTomorrow.length + digest.tasksDueTomorrow.length}</p>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-6">
        {getTotalItems() === 0 ? (
          <Card className="p-8">
            <div className="text-center">
              <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                All caught up!
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                No urgent items for today. Great job!
              </p>
            </div>
          </Card>
        ) : (
          <>
            {/* Overdue - Highest Priority */}
            {digest.overdue.length > 0 && shouldShowSection('overdue') && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Overdue Assignments ({digest.overdue.length})
                  </h2>
                </div>
                <div className="space-y-3">
                  {digest.overdue.map((assignment) => (
                    <AssignmentCard key={assignment.id} assignment={assignment} />
                  ))}
                </div>
              </div>
            )}

            {/* Overdue Tasks */}
            {digest.tasksOverdue.length > 0 && shouldShowSection('overdue') && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <ListTodo className="w-5 h-5 text-red-600 dark:text-red-400" />
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Overdue Tasks ({digest.tasksOverdue.length})
                  </h2>
                </div>
                <div className="space-y-2">
                  {digest.tasksOverdue.map((task) => (
                    <TaskItem key={task.id} task={task} />
                  ))}
                </div>
              </div>
            )}

            {/* Due Today */}
            {digest.dueToday.length > 0 && shouldShowSection('dueToday') && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Assignments Due Today ({digest.dueToday.length})
                  </h2>
                </div>
                <div className="space-y-3">
                  {digest.dueToday.map((assignment) => (
                    <AssignmentCard key={assignment.id} assignment={assignment} />
                  ))}
                </div>
              </div>
            )}

            {/* Tasks Due Today */}
            {digest.tasksDueToday.length > 0 && shouldShowSection('dueToday') && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <ListTodo className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Tasks Due Today ({digest.tasksDueToday.length})
                  </h2>
                </div>
                <div className="space-y-2">
                  {digest.tasksDueToday.map((task) => (
                    <TaskItem key={task.id} task={task} />
                  ))}
                </div>
              </div>
            )}

            {/* Due Tomorrow - Important for Planning */}
            {digest.dueTomorrow.length > 0 && shouldShowSection('dueTomorrow') && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Clock className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Assignments Due Tomorrow ({digest.dueTomorrow.length})
                  </h2>
                  <span className="ml-auto text-xs text-gray-500 dark:text-gray-400">
                    Plan ahead!
                  </span>
                </div>
                <div className="space-y-3">
                  {digest.dueTomorrow.map((assignment) => (
                    <AssignmentCard key={assignment.id} assignment={assignment} />
                  ))}
                </div>
              </div>
            )}

            {/* Tasks Due Tomorrow */}
            {digest.tasksDueTomorrow.length > 0 && shouldShowSection('dueTomorrow') && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <ListTodo className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Tasks Due Tomorrow ({digest.tasksDueTomorrow.length})
                  </h2>
                </div>
                <div className="space-y-2">
                  {digest.tasksDueTomorrow.map((task) => (
                    <TaskItem key={task.id} task={task} />
                  ))}
                </div>
              </div>
            )}

            {/* Recently Graded */}
            {digest.recentlyGraded.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Recently Graded ({digest.recentlyGraded.length})
                  </h2>
                </div>
                <div className="space-y-3">
                  {digest.recentlyGraded.map((assignment) => (
                    <AssignmentCard key={assignment.id} assignment={assignment} />
                  ))}
                </div>
              </div>
            )}

            {/* Today's Announcements */}
            {digest.todayAnnouncements.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <MessageSquare className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Today's Announcements ({digest.todayAnnouncements.length})
                  </h2>
                </div>
                <div className="space-y-3">
                  {digest.todayAnnouncements.map((announcement) => (
                    <AnnouncementCard
                      key={announcement.id}
                      announcement={announcement}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* Motivational Message */}
        {getTotalItems() > 0 && digest.overdue.length === 0 && (
          <Card className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/10 dark:to-emerald-900/10 border-green-200 dark:border-green-800">
            <CardContent className="p-4 text-center">
              <p className="text-sm text-green-800 dark:text-green-300">
                💪 You're on track! Keep up the great work!
              </p>
            </CardContent>
          </Card>
        )}

        {/* Sync Info */}
        {syncStatus.lastSync && (
          <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
            Last updated: {new Date(syncStatus.lastSync).toLocaleTimeString()}
          </p>
        )}
      </div>
    </div>
  )
}
