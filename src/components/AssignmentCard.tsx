import { Card, CardContent } from './ui/Card'
import Badge from './ui/Badge'
import { Calendar, Clock, ExternalLink, CheckCircle2 } from 'lucide-react'
import { EnrichedCourseWork } from '@/types/classroom'
import { getStatusColor, getStatusLabel, formatGrade, getCourseColor, openInNewTab } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface AssignmentCardProps {
  assignment: EnrichedCourseWork
  onClick?: () => void
}

export default function AssignmentCard({ assignment, onClick }: AssignmentCardProps) {
  const statusColor = getStatusColor(assignment.submission, assignment.isOverdue)
  const statusLabel = getStatusLabel(assignment.submission, assignment.isOverdue)
  const courseColor = getCourseColor(assignment.courseId)

  const badgeVariant = {
    red: 'danger',
    yellow: 'warning',
    green: 'success',
    blue: 'info',
    gray: 'default',
  }[statusColor] as 'danger' | 'warning' | 'success' | 'info' | 'default'

  const handleClick = () => {
    if (onClick) {
      onClick()
    } else {
      openInNewTab(assignment.alternateLink)
    }
  }

  const hasGrade = assignment.submission?.assignedGrade !== undefined

  return (
    <Card
      className={cn(
        'cursor-pointer transition-all hover:shadow-md hover:scale-[1.02]',
        assignment.isOverdue && 'border-l-4 border-l-red-500',
        assignment.isUrgent && !assignment.isOverdue && 'border-l-4 border-l-yellow-500'
      )}
      onClick={handleClick}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            {/* Course name with color indicator */}
            <div className="flex items-center gap-2 mb-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: courseColor }}
              />
              <span className="text-xs font-medium text-gray-600 dark:text-gray-400 truncate">
                {assignment.course?.name || 'Unknown Course'}
              </span>
            </div>

            {/* Title */}
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2">
              {assignment.title}
            </h3>

            {/* Description */}
            {assignment.description && (
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                {assignment.description}
              </p>
            )}

            {/* Due date and status */}
            <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
              {assignment.formattedDueDate && (
                <div className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{assignment.formattedDueDate}</span>
                </div>
              )}

              {assignment.daysUntilDue !== undefined && assignment.daysUntilDue >= 0 && (
                <div className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{assignment.daysUntilDue} days left</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col items-end gap-2">
            {/* Status badge */}
            <Badge variant={badgeVariant}>{statusLabel}</Badge>

            {/* Grade */}
            {hasGrade && (
              <div className="flex items-center gap-1 text-sm font-medium text-green-600 dark:text-green-400">
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {formatGrade(
                    assignment.submission?.assignedGrade,
                    assignment.maxPoints
                  )}
                </span>
              </div>
            )}

            {/* Max points (if not graded) */}
            {!hasGrade && assignment.maxPoints !== undefined && assignment.maxPoints > 0 && (
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {assignment.maxPoints} pts
              </span>
            )}

            {/* External link icon */}
            <ExternalLink className="w-4 h-4 text-gray-400 dark:text-gray-500" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
