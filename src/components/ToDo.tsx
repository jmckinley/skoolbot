import { useState, useMemo } from 'react'
import { ListTodo, Filter, CheckCircle2, Clock, AlertCircle, Flag, BookOpen, RefreshCw } from 'lucide-react'
import { useStore } from '../store/useStore'
import type { Task } from '../types/tasks'
import TaskItem from './TaskItem'
import AddTaskForm from './AddTaskForm'
import Button from './ui/Button'
import { Card } from './ui/Card'
import { cn } from '../lib/utils'
import { isToday, isThisWeek, isPast } from 'date-fns'

type GroupBy = 'none' | 'course' | 'priority' | 'dueDate'
type FilterType = 'all' | 'today' | 'thisWeek' | 'overdue' | 'noDueDate'

export default function ToDo() {
  const {
    getFilteredTasks,
    getTaskStats,
    courses,
    taskFilter,
    setTaskFilter,
    syncTasksFromAssignments
  } = useStore()

  const [groupBy, setGroupBy] = useState<GroupBy>('none')
  const [filterType, setFilterType] = useState<FilterType>('all')
  const [addSubtaskFor, setAddSubtaskFor] = useState<string | null>(null)

  const stats = getTaskStats()
  const allTasks = getFilteredTasks()

  // Apply additional filtering based on filterType
  const filteredTasks = useMemo(() => {
    let filtered = allTasks

    switch (filterType) {
      case 'today':
        filtered = filtered.filter((t) => {
          if (!t.dueDate) return false
          return isToday(new Date(t.dueDate))
        })
        break
      case 'thisWeek':
        filtered = filtered.filter((t) => {
          if (!t.dueDate) return false
          return isThisWeek(new Date(t.dueDate))
        })
        break
      case 'overdue':
        filtered = filtered.filter((t) => {
          if (!t.dueDate || t.completed) return false
          return isPast(new Date(t.dueDate))
        })
        break
      case 'noDueDate':
        filtered = filtered.filter((t) => !t.dueDate)
        break
    }

    return filtered
  }, [allTasks, filterType])

  // Group tasks
  const groupedTasks = useMemo(() => {
    if (groupBy === 'none') {
      return [{ title: 'All Tasks', tasks: filteredTasks }]
    }

    const groups: Record<string, Task[]> = {}

    filteredTasks.forEach((task) => {
      let key = ''

      switch (groupBy) {
        case 'course':
          if (task.courseId) {
            const course = courses.find((c) => c.id === task.courseId)
            key = course?.name || 'Unknown Course'
          } else {
            key = 'No Course'
          }
          break
        case 'priority':
          key = task.priority.charAt(0).toUpperCase() + task.priority.slice(1) + ' Priority'
          break
        case 'dueDate':
          if (!task.dueDate) {
            key = 'No Due Date'
          } else {
            const dueDate = new Date(task.dueDate)
            if (isToday(dueDate)) {
              key = 'Due Today'
            } else if (isThisWeek(dueDate)) {
              key = 'Due This Week'
            } else if (isPast(dueDate)) {
              key = 'Overdue'
            } else {
              key = 'Later'
            }
          }
          break
      }

      if (!groups[key]) {
        groups[key] = []
      }
      groups[key].push(task)
    })

    // Sort groups for dueDate grouping
    if (groupBy === 'dueDate') {
      const order = ['Overdue', 'Due Today', 'Due This Week', 'Later', 'No Due Date']
      return order
        .filter((key) => groups[key])
        .map((key) => ({ title: key, tasks: groups[key] }))
    }

    return Object.entries(groups).map(([title, tasks]) => ({ title, tasks }))
  }, [filteredTasks, groupBy, courses])

  // Get subtasks for a task
  const getSubtasks = (taskId: string) => {
    return allTasks.filter((t) => t.parentTaskId === taskId)
  }

  const handleSync = () => {
    syncTasksFromAssignments()
  }

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-900">
      {/* Header with stats */}
      <div className="flex-shrink-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <ListTodo className="w-5 h-5 text-primary-500" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">To-Do</h2>
          </div>
          <Button
            onClick={handleSync}
            variant="secondary"
            size="sm"
            className="gap-1"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Sync
          </Button>
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-4 gap-2">
          <button
            onClick={() => setFilterType(filterType === 'all' ? 'all' : 'all')}
            className={cn(
              'p-2 rounded-lg transition-all text-left',
              filterType === 'all'
                ? 'bg-primary-50 dark:bg-primary-900/20 border-2 border-primary-500'
                : 'bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600'
            )}
          >
            <div className="flex items-center gap-1 mb-0.5">
              <CheckCircle2 className="w-3 h-3 text-gray-500 dark:text-gray-400" />
              <span className="text-xs text-gray-600 dark:text-gray-400">Total</span>
            </div>
            <p className="text-lg font-bold text-gray-900 dark:text-white">{stats.total}</p>
          </button>

          <button
            onClick={() => setFilterType(filterType === 'today' ? 'all' : 'today')}
            className={cn(
              'p-2 rounded-lg transition-all text-left',
              filterType === 'today'
                ? 'bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-500'
                : 'bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600'
            )}
          >
            <div className="flex items-center gap-1 mb-0.5">
              <Clock className="w-3 h-3 text-blue-500" />
              <span className="text-xs text-gray-600 dark:text-gray-400">Today</span>
            </div>
            <p className="text-lg font-bold text-gray-900 dark:text-white">{stats.dueToday}</p>
          </button>

          <button
            onClick={() => setFilterType(filterType === 'overdue' ? 'all' : 'overdue')}
            className={cn(
              'p-2 rounded-lg transition-all text-left',
              filterType === 'overdue'
                ? 'bg-red-50 dark:bg-red-900/20 border-2 border-red-500'
                : 'bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600'
            )}
          >
            <div className="flex items-center gap-1 mb-0.5">
              <AlertCircle className="w-3 h-3 text-red-500" />
              <span className="text-xs text-gray-600 dark:text-gray-400">Overdue</span>
            </div>
            <p className="text-lg font-bold text-gray-900 dark:text-white">{stats.overdue}</p>
          </button>

          <button
            onClick={() => setTaskFilter({ showCompleted: !taskFilter.showCompleted })}
            className={cn(
              'p-2 rounded-lg transition-all text-left',
              taskFilter.showCompleted
                ? 'bg-green-50 dark:bg-green-900/20 border-2 border-green-500'
                : 'bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600'
            )}
          >
            <div className="flex items-center gap-1 mb-0.5">
              <CheckCircle2 className="w-3 h-3 text-green-500" />
              <span className="text-xs text-gray-600 dark:text-gray-400">Done</span>
            </div>
            <p className="text-lg font-bold text-gray-900 dark:text-white">{stats.completed}</p>
          </button>
        </div>

        {/* Group by selector */}
        <div className="flex items-center gap-2 mt-3">
          <Filter className="w-4 h-4 text-gray-400" />
          <select
            value={groupBy}
            onChange={(e) => setGroupBy(e.target.value as GroupBy)}
            className="flex-1 px-3 py-1.5 text-sm border rounded-lg bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
          >
            <option value="none">No grouping</option>
            <option value="course">Group by course</option>
            <option value="priority">Group by priority</option>
            <option value="dueDate">Group by due date</option>
          </select>
        </div>
      </div>

      {/* Task list */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Add task form */}
        <AddTaskForm />

        {/* No tasks message */}
        {filteredTasks.length === 0 && (
          <Card className="p-8 text-center">
            <ListTodo className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600 dark:text-gray-400">
              {filterType !== 'all'
                ? `No tasks ${filterType === 'today' ? 'due today' : filterType === 'overdue' ? 'overdue' : filterType}`
                : 'No tasks yet. Add one to get started!'}
            </p>
          </Card>
        )}

        {/* Grouped task lists */}
        {groupedTasks.map((group) => (
          <div key={group.title} className="space-y-2">
            {groupBy !== 'none' && (
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                {groupBy === 'course' && <BookOpen className="w-4 h-4" />}
                {groupBy === 'priority' && <Flag className="w-4 h-4" />}
                {groupBy === 'dueDate' && <Clock className="w-4 h-4" />}
                {group.title}
                <span className="text-xs text-gray-500">({group.tasks.length})</span>
              </h3>
            )}

            <div className="space-y-2">
              {group.tasks
                .filter((task) => !task.parentTaskId) // Only show parent tasks
                .map((task) => (
                  <div key={task.id}>
                    <TaskItem
                      task={task}
                      subtasks={getSubtasks(task.id)}
                      onAddSubtask={() => setAddSubtaskFor(task.id)}
                    />
                    {addSubtaskFor === task.id && (
                      <div className="ml-8 mt-2">
                        <AddTaskForm
                          parentTaskId={task.id}
                          courseId={task.courseId}
                          onClose={() => setAddSubtaskFor(null)}
                        />
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
