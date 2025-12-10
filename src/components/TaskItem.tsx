import { useState } from 'react'
import { Check, ChevronDown, ChevronRight, Clock, Flag, MoreVertical, Trash2, Edit3, Plus } from 'lucide-react'
import { formatDistanceToNow, isPast } from 'date-fns'
import type { Task } from '../types/tasks'
import { useStore } from '../store/useStore'
import { cn } from '../lib/utils'
import { Card } from './ui/Card'

interface TaskItemProps {
  task: Task
  subtasks?: Task[]
  onAddSubtask?: () => void
}

export default function TaskItem({ task, subtasks = [], onAddSubtask }: TaskItemProps) {
  const { toggleTaskComplete, updateTask, deleteTask, courses } = useStore()
  const [isExpanded, setIsExpanded] = useState(false)
  const [showMenu, setShowMenu] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(task.title)

  const course = courses.find((c) => c.id === task.courseId)
  const dueDate = task.dueDate ? new Date(task.dueDate) : null
  const isOverdue = dueDate && isPast(dueDate) && !task.completed

  const priorityColors = {
    high: 'text-red-500',
    medium: 'text-yellow-500',
    low: 'text-gray-400',
  }

  const handleSaveEdit = () => {
    if (editTitle.trim()) {
      updateTask(task.id, { title: editTitle.trim() })
    }
    setIsEditing(false)
  }

  const handleDelete = () => {
    if (confirm('Delete this task?')) {
      deleteTask(task.id)
    }
    setShowMenu(false)
  }

  const handlePriorityChange = (priority: 'high' | 'medium' | 'low') => {
    updateTask(task.id, { priority })
    setShowMenu(false)
  }

  return (
    <div className="space-y-1">
      <Card className={cn(
        'p-3 transition-all',
        task.completed && 'opacity-60',
        isOverdue && 'border-l-4 border-red-500'
      )}>
        <div className="flex items-start gap-3">
          {/* Expand button for subtasks */}
          {subtasks.length > 0 && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors mt-0.5"
            >
              {isExpanded ? (
                <ChevronDown className="w-4 h-4 text-gray-500" />
              ) : (
                <ChevronRight className="w-4 h-4 text-gray-500" />
              )}
            </button>
          )}

          {/* Checkbox */}
          <button
            onClick={() => toggleTaskComplete(task.id)}
            className={cn(
              'flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-all mt-0.5',
              task.completed
                ? 'bg-primary-500 border-primary-500'
                : 'border-gray-300 dark:border-gray-600 hover:border-primary-400'
            )}
          >
            {task.completed && <Check className="w-3.5 h-3.5 text-white" />}
          </button>

          {/* Task content */}
          <div className="flex-1 min-w-0">
            {/* Title */}
            {isEditing ? (
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                onBlur={handleSaveEdit}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveEdit()
                  if (e.key === 'Escape') {
                    setEditTitle(task.title)
                    setIsEditing(false)
                  }
                }}
                autoFocus
                className="w-full px-2 py-1 border rounded text-sm bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
              />
            ) : (
              <h4
                className={cn(
                  'text-sm font-medium text-gray-900 dark:text-white',
                  task.completed && 'line-through text-gray-500 dark:text-gray-400'
                )}
                onDoubleClick={() => setIsEditing(true)}
              >
                {task.title}
                {task.type === 'assignment' && (
                  <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">
                    (from Classroom)
                  </span>
                )}
              </h4>
            )}

            {/* Metadata row */}
            <div className="flex items-center gap-3 mt-1 text-xs text-gray-500 dark:text-gray-400">
              {/* Course */}
              {course && (
                <span className="truncate">{course.name}</span>
              )}

              {/* Due date */}
              {dueDate && (
                <span className={cn(
                  'flex items-center gap-1',
                  isOverdue && 'text-red-600 dark:text-red-400 font-medium'
                )}>
                  <Clock className="w-3 h-3" />
                  {formatDistanceToNow(dueDate, { addSuffix: true })}
                </span>
              )}

              {/* Priority */}
              <span className="flex items-center gap-1">
                <Flag className={cn('w-3 h-3', priorityColors[task.priority])} />
                {task.priority}
              </span>

              {/* Subtask count */}
              {subtasks.length > 0 && (
                <span>
                  {subtasks.filter((st) => st.completed).length}/{subtasks.length} subtasks
                </span>
              )}
            </div>

            {/* Description */}
            {task.description && !task.completed && (
              <p className="mt-2 text-xs text-gray-600 dark:text-gray-300 line-clamp-2">
                {task.description}
              </p>
            )}

            {/* Tags */}
            {task.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {task.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Actions menu */}
          <div className="relative flex-shrink-0">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
            >
              <MoreVertical className="w-4 h-4 text-gray-500" />
            </button>

            {showMenu && (
              <div className="absolute right-0 top-8 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-10">
                <button
                  onClick={() => {
                    setIsEditing(true)
                    setShowMenu(false)
                  }}
                  className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
                >
                  <Edit3 className="w-4 h-4" />
                  Edit
                </button>

                {onAddSubtask && (
                  <button
                    onClick={() => {
                      onAddSubtask()
                      setShowMenu(false)
                    }}
                    className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add subtask
                  </button>
                )}

                <div className="px-4 py-2 text-xs text-gray-500 dark:text-gray-400">
                  Priority
                </div>
                {(['high', 'medium', 'low'] as const).map((priority) => (
                  <button
                    key={priority}
                    onClick={() => handlePriorityChange(priority)}
                    className={cn(
                      'w-full px-4 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2',
                      task.priority === priority && 'bg-gray-50 dark:bg-gray-700'
                    )}
                  >
                    <Flag className={cn('w-4 h-4', priorityColors[priority])} />
                    {priority.charAt(0).toUpperCase() + priority.slice(1)}
                  </button>
                ))}

                <hr className="my-1 border-gray-200 dark:border-gray-700" />

                <button
                  onClick={handleDelete}
                  className="w-full px-4 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Subtasks */}
      {isExpanded && subtasks.length > 0 && (
        <div className="ml-8 space-y-1">
          {subtasks.map((subtask) => (
            <TaskItem key={subtask.id} task={subtask} />
          ))}
        </div>
      )}
    </div>
  )
}
