import { useState } from 'react'
import { useStore } from '@/store/useStore'
import AssignmentCard from './AssignmentCard'
import { Card } from './ui/Card'
import Button from './ui/Button'
import {
  CheckCircle,
  Bell,
  Calendar,
  BookOpen,
  RefreshCw,
  Search,
  Filter,
  X
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { sortByDueDate, classroomDateToDate } from '@/lib/utils'
import { isToday, isThisWeek } from 'date-fns'

type StatFilter = 'all' | 'dueToday' | 'urgent' | 'thisWeek' | 'total'

export default function Dashboard() {
  const {
    getFilteredCourseWork,
    getDashboardStats,
    courses,
    selectedCourseId,
    setSelectedCourseId,
    searchQuery,
    setSearchQuery,
    syncStatus,
  } = useStore()

  const [statFilter, setStatFilter] = useState<StatFilter>('all')

  const stats = getDashboardStats()

  // Apply stat filter to assignments
  let filteredAssignments = getFilteredCourseWork()

  if (statFilter === 'dueToday') {
    filteredAssignments = filteredAssignments.filter((work) => {
      const dueDate = classroomDateToDate(work.dueDate, work.dueTime)
      return dueDate && isToday(dueDate)
    })
  } else if (statFilter === 'urgent') {
    filteredAssignments = filteredAssignments.filter((work) => work.isUrgent || work.isOverdue)
  } else if (statFilter === 'thisWeek') {
    filteredAssignments = filteredAssignments.filter((work) => {
      const dueDate = classroomDateToDate(work.dueDate, work.dueTime)
      return dueDate && isThisWeek(dueDate)
    })
  }

  const assignments = sortByDueDate(filteredAssignments, true)

  const handleStatClick = (filter: StatFilter) => {
    setStatFilter(statFilter === filter ? 'all' : filter)
  }

  const handleSync = () => {
    chrome.runtime.sendMessage({ type: 'SYNC_NOW' })
  }

  return (
    <div className="flex flex-col h-full">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-2 p-3 pb-0">
        <StatCard
          icon={<CheckCircle className="w-5 h-5" />}
          label="Due Today"
          value={stats.dueToday}
          color="blue"
          active={statFilter === 'dueToday'}
          onClick={() => handleStatClick('dueToday')}
        />
        <StatCard
          icon={<Bell className="w-5 h-5" />}
          label="Urgent"
          value={stats.urgent}
          color="red"
          active={statFilter === 'urgent'}
          onClick={() => handleStatClick('urgent')}
        />
        <StatCard
          icon={<Calendar className="w-5 h-5" />}
          label="This Week"
          value={stats.thisWeek}
          color="green"
          active={statFilter === 'thisWeek'}
          onClick={() => handleStatClick('thisWeek')}
        />
        <StatCard
          icon={<BookOpen className="w-5 h-5" />}
          label="Total"
          value={stats.totalAssignments}
          color="purple"
          active={statFilter === 'total'}
          onClick={() => handleStatClick('total')}
        />
      </div>

      {/* Filters */}
      <div className="p-3 space-y-2">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search assignments..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={cn(
              'w-full pl-9 pr-9 py-2 text-sm rounded-lg border',
              'bg-white dark:bg-gray-800',
              'border-gray-300 dark:border-gray-700',
              'text-gray-900 dark:text-white',
              'placeholder-gray-400 dark:placeholder-gray-500',
              'focus:outline-none focus:ring-2 focus:ring-primary-500'
            )}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Course Filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-500" />
          <select
            value={selectedCourseId || ''}
            onChange={(e) => setSelectedCourseId(e.target.value || null)}
            className={cn(
              'flex-1 px-3 py-2 text-sm rounded-lg border',
              'bg-white dark:bg-gray-800',
              'border-gray-300 dark:border-gray-700',
              'text-gray-900 dark:text-white',
              'focus:outline-none focus:ring-2 focus:ring-primary-500'
            )}
          >
            <option value="">All Courses</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.name}
              </option>
            ))}
          </select>

          <Button
            size="sm"
            variant="secondary"
            onClick={handleSync}
            loading={syncStatus.syncing}
            title="Sync now"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>

        {/* Active Filters */}
        {(selectedCourseId || searchQuery || statFilter !== 'all') && (
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <span>Filters:</span>
            {statFilter !== 'all' && (
              <button
                onClick={() => setStatFilter('all')}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-primary-100 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 hover:bg-primary-200 dark:hover:bg-primary-900/30"
              >
                {statFilter === 'dueToday' && 'Due Today'}
                {statFilter === 'urgent' && 'Urgent'}
                {statFilter === 'thisWeek' && 'This Week'}
                {statFilter === 'total' && 'All Assignments'}
                <X className="w-3 h-3" />
              </button>
            )}
            {selectedCourseId && (
              <button
                onClick={() => setSelectedCourseId(null)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-primary-100 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 hover:bg-primary-200 dark:hover:bg-primary-900/30"
              >
                {courses.find((c) => c.id === selectedCourseId)?.name}
                <X className="w-3 h-3" />
              </button>
            )}
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
              >
                &quot;{searchQuery}&quot;
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Assignments List */}
      <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-2">
        {assignments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <BookOpen className="w-12 h-12 text-gray-300 dark:text-gray-700 mb-3" />
            <p className="text-gray-600 dark:text-gray-400">
              {searchQuery || selectedCourseId
                ? 'No assignments found'
                : 'No assignments yet'}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
              {!searchQuery && !selectedCourseId && 'Sync to load your assignments'}
            </p>
          </div>
        ) : (
          assignments.map((assignment) => (
            <AssignmentCard key={assignment.id} assignment={assignment} />
          ))
        )}
      </div>

      {/* Sync Status */}
      {syncStatus.lastSync && (
        <div className="px-4 py-2 border-t border-gray-200 dark:border-gray-800 text-xs text-gray-500 dark:text-gray-400 text-center">
          Last synced: {new Date(syncStatus.lastSync).toLocaleTimeString()}
        </div>
      )}
    </div>
  )
}

interface StatCardProps {
  icon: React.ReactNode
  label: string
  value: number
  color: 'blue' | 'red' | 'green' | 'purple'
  active?: boolean
  onClick?: () => void
}

function StatCard({ icon, label, value, color, active, onClick }: StatCardProps) {
  const colorClasses = {
    blue: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400',
    red: 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400',
    green: 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400',
    purple: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400',
  }

  const activeBorderClasses = {
    blue: 'border-blue-500 dark:border-blue-400',
    red: 'border-red-500 dark:border-red-400',
    green: 'border-green-500 dark:border-green-400',
    purple: 'border-purple-500 dark:border-purple-400',
  }

  return (
    <Card
      className={cn(
        'p-2 cursor-pointer transition-all hover:shadow-md hover:scale-[1.02]',
        active && 'border-2',
        active && activeBorderClasses[color]
      )}
      onClick={onClick}
    >
      <div className="flex items-center gap-2">
        <div className={cn('inline-flex p-1.5 rounded-lg', colorClasses[color])}>
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xl font-bold text-gray-900 dark:text-white leading-none">{value}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{label}</p>
        </div>
      </div>
    </Card>
  )
}
