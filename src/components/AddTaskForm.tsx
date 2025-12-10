import { useState } from 'react'
import { Plus, X, Calendar, Flag, BookOpen, ChevronDown, ChevronUp } from 'lucide-react'
import type { TaskPriority } from '../types/tasks'
import { useStore } from '../store/useStore'
import { cn } from '../lib/utils'
import Button from './ui/Button'
import { addDays, startOfDay, setHours, setMinutes, format, nextSaturday, addWeeks } from 'date-fns'

interface AddTaskFormProps {
  parentTaskId?: string
  courseId?: string
  onClose?: () => void
}

export default function AddTaskForm({ parentTaskId, courseId: defaultCourseId, onClose }: AddTaskFormProps) {
  const { addTask, courses } = useStore()
  const [isExpanded, setIsExpanded] = useState(false)
  const [showAdvanced, setShowAdvanced] = useState(false)

  // Basic fields
  const [title, setTitle] = useState('')
  const [courseId, setCourseId] = useState(defaultCourseId || '')
  const [selectedQuickDate, setSelectedQuickDate] = useState<string | null>(null)
  const [customDate, setCustomDate] = useState<Date | null>(null)
  const [selectedTime, setSelectedTime] = useState('23:59') // Default to end of day
  const [priority, setPriority] = useState<TaskPriority>('medium')

  // Advanced fields
  const [description, setDescription] = useState('')
  const [tags, setTags] = useState('')

  // Quick date options
  const quickDateOptions = [
    { id: 'today', label: 'Today', getDate: () => startOfDay(new Date()) },
    { id: 'tomorrow', label: 'Tomorrow', getDate: () => addDays(startOfDay(new Date()), 1) },
    { id: 'weekend', label: 'Weekend', getDate: () => nextSaturday(new Date()) },
    { id: 'nextweek', label: 'Next Week', getDate: () => addWeeks(startOfDay(new Date()), 1) },
  ]

  // Time presets
  const timePresets = [
    { id: 'eod', label: 'End of Day', time: '23:59' },
    { id: 'morning', label: 'Morning', time: '09:00' },
    { id: 'afternoon', label: 'Afternoon', time: '15:00' },
    { id: 'evening', label: 'Evening', time: '18:00' },
  ]

  const handleQuickDateSelect = (optionId: string) => {
    setSelectedQuickDate(optionId)
    setCustomDate(null)
  }

  const handleCustomDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value) {
      setCustomDate(new Date(e.target.value))
      setSelectedQuickDate(null)
    }
  }

  const getDueDate = (): string | undefined => {
    let date: Date | null = null

    if (selectedQuickDate === 'none') {
      return undefined
    } else if (selectedQuickDate) {
      const option = quickDateOptions.find(o => o.id === selectedQuickDate)
      date = option ? option.getDate() : null
    } else if (customDate) {
      date = customDate
    }

    if (!date) return undefined

    // Apply selected time
    const [hours, minutes] = selectedTime.split(':').map(Number)
    date = setHours(setMinutes(date, minutes), hours)

    return date.toISOString()
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!title.trim()) return

    const taskType = parentTaskId ? 'subtask' : courseId ? 'study' : 'personal'

    addTask({
      title: title.trim(),
      description: description.trim() || undefined,
      dueDate: getDueDate(),
      priority,
      type: taskType,
      courseId: courseId || undefined,
      parentTaskId,
      completed: false,
      status: 'active',
      tags: tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : [],
    })

    // Reset form
    setTitle('')
    setDescription('')
    setTags('')
    setSelectedQuickDate(null)
    setCustomDate(null)
    setSelectedTime('23:59')
    setPriority('medium')
    setCourseId(defaultCourseId || '')
    setIsExpanded(false)
    setShowAdvanced(false)

    if (onClose) onClose()
  }

  const handleCancel = () => {
    setTitle('')
    setDescription('')
    setTags('')
    setSelectedQuickDate(null)
    setCustomDate(null)
    setSelectedTime('23:59')
    setPriority('medium')
    setCourseId(defaultCourseId || '')
    setIsExpanded(false)
    setShowAdvanced(false)
    if (onClose) onClose()
  }

  // Get display text for current date selection
  const getDateDisplayText = () => {
    if (selectedQuickDate === 'none') return 'No due date'
    if (selectedQuickDate) {
      const option = quickDateOptions.find(o => o.id === selectedQuickDate)
      if (option) {
        const date = option.getDate()
        return `${option.label} (${format(date, 'MMM d')}) at ${selectedTime}`
      }
    }
    if (customDate) {
      return `${format(customDate, 'MMM d, yyyy')} at ${selectedTime}`
    }
    return 'No due date'
  }

  if (!isExpanded) {
    return (
      <button
        onClick={() => setIsExpanded(true)}
        className="w-full p-3 text-left text-sm text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 transition-colors flex items-center gap-2"
      >
        <Plus className="w-4 h-4" />
        {parentTaskId ? 'Add subtask' : 'Add task'}
      </button>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 space-y-4">
      {/* Title */}
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder={parentTaskId ? 'Subtask title...' : 'What do you need to do?'}
        autoFocus
        className="w-full px-3 py-2 text-base font-medium border-0 border-b-2 border-gray-200 dark:border-gray-700 bg-transparent focus:border-primary-500 focus:outline-none focus:ring-0 placeholder:text-gray-400"
      />

      {/* Course Selection */}
      {!parentTaskId && courses.length > 0 && (
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-gray-400 flex-shrink-0" />
          <select
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            className="flex-1 px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="">No course</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Quick Date Buttons */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
          <Calendar className="w-3.5 h-3.5" />
          <span>Due date</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {quickDateOptions.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => handleQuickDateSelect(option.id)}
              className={cn(
                'px-3 py-2 text-sm rounded-lg border transition-all',
                selectedQuickDate === option.id
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 font-medium'
                  : 'border-gray-300 dark:border-gray-600 hover:border-primary-300 dark:hover:border-primary-700'
              )}
            >
              {option.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleQuickDateSelect('none')}
            className={cn(
              'px-3 py-2 text-sm rounded-lg border transition-all',
              selectedQuickDate === 'none'
                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 font-medium'
                : 'border-gray-300 dark:border-gray-600 hover:border-primary-300 dark:hover:border-primary-700'
            )}
          >
            No Date
          </button>
          <label className="col-span-2">
            <input
              type="date"
              onChange={handleCustomDateChange}
              className="w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </label>
        </div>

        {/* Current selection display */}
        {(selectedQuickDate || customDate) && selectedQuickDate !== 'none' && (
          <div className="text-xs text-gray-600 dark:text-gray-400 flex items-center justify-between bg-gray-50 dark:bg-gray-900 px-3 py-2 rounded-lg">
            <span>📅 {getDateDisplayText()}</span>
          </div>
        )}
      </div>

      {/* Time Presets (only show if date is selected) */}
      {(selectedQuickDate || customDate) && selectedQuickDate !== 'none' && (
        <div className="space-y-2">
          <div className="text-xs text-gray-500 dark:text-gray-400">Time</div>
          <div className="grid grid-cols-4 gap-2">
            {timePresets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setSelectedTime(preset.time)}
                className={cn(
                  'px-2 py-1.5 text-xs rounded border transition-all',
                  selectedTime === preset.time
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 font-medium'
                    : 'border-gray-300 dark:border-gray-600 hover:border-primary-300'
                )}
              >
                {preset.label}
              </button>
            ))}
          </div>
          <input
            type="time"
            value={selectedTime}
            onChange={(e) => setSelectedTime(e.target.value)}
            className="w-full px-3 py-1.5 text-sm border rounded-lg bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
      )}

      {/* Priority Selector */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
          <Flag className="w-3.5 h-3.5" />
          <span>Priority</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setPriority('low')}
            className={cn(
              'px-3 py-2 text-sm rounded-lg border transition-all flex items-center justify-center gap-2',
              priority === 'low'
                ? 'border-gray-500 bg-gray-50 dark:bg-gray-900/50 text-gray-700 dark:text-gray-300 font-medium'
                : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
            )}
          >
            <Flag className="w-4 h-4 text-gray-400" />
            Low
          </button>
          <button
            type="button"
            onClick={() => setPriority('medium')}
            className={cn(
              'px-3 py-2 text-sm rounded-lg border transition-all flex items-center justify-center gap-2',
              priority === 'medium'
                ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 font-medium'
                : 'border-gray-300 dark:border-gray-600 hover:border-yellow-300'
            )}
          >
            <Flag className="w-4 h-4 text-yellow-500" />
            Medium
          </button>
          <button
            type="button"
            onClick={() => setPriority('high')}
            className={cn(
              'px-3 py-2 text-sm rounded-lg border transition-all flex items-center justify-center gap-2',
              priority === 'high'
                ? 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 font-medium'
                : 'border-gray-300 dark:border-gray-600 hover:border-red-300'
            )}
          >
            <Flag className="w-4 h-4 text-red-500" />
            High
          </button>
        </div>
      </div>

      {/* Advanced Options Toggle */}
      <button
        type="button"
        onClick={() => setShowAdvanced(!showAdvanced)}
        className="w-full flex items-center justify-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
      >
        {showAdvanced ? (
          <>
            <ChevronUp className="w-4 h-4" />
            Hide details
          </>
        ) : (
          <>
            <ChevronDown className="w-4 h-4" />
            Add description & tags
          </>
        )}
      </button>

      {/* Advanced Fields */}
      {showAdvanced && (
        <div className="space-y-3 pt-2 border-t border-gray-200 dark:border-gray-700">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description (optional)"
            rows={3}
            className="w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
          />
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="Tags (comma separated)"
            className="w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2 pt-2">
        <Button
          type="submit"
          disabled={!title.trim()}
          className="flex-1"
        >
          <Plus className="w-4 h-4 mr-1" />
          {parentTaskId ? 'Add Subtask' : 'Add Task'}
        </Button>
        <button
          type="button"
          onClick={handleCancel}
          className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </form>
  )
}
