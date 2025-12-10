import { useMemo, useState } from 'react'
import { useStore } from '@/store/useStore'
import { Card, CardContent } from './ui/Card'
import { TrendingUp, ChevronDown, ChevronRight, Award, BarChart3 } from 'lucide-react'
import { cn, getCourseColor, formatGrade } from '@/lib/utils'

interface CourseGrades {
  courseId: string
  courseName: string
  assignments: Array<{
    id: string
    title: string
    grade: number
    maxPoints: number
    percentage: number
  }>
  average: number
  totalAssignments: number
}

export default function Grades() {
  const { getEnrichedCourseWork, courses } = useStore()
  const [expandedCourses, setExpandedCourses] = useState<Set<string>>(new Set())

  const allAssignments = getEnrichedCourseWork()

  // Calculate grades by course
  const courseGrades = useMemo(() => {
    const gradesByCourse: Record<string, CourseGrades> = {}

    allAssignments.forEach((assignment) => {
      // Only include graded assignments
      if (assignment.submission?.assignedGrade === undefined || assignment.submission?.assignedGrade === null) {
        return
      }

      const grade = assignment.submission.assignedGrade
      const maxPoints = assignment.maxPoints || 0

      if (maxPoints === 0) return // Skip assignments with no max points

      const percentage = (grade / maxPoints) * 100

      if (!gradesByCourse[assignment.courseId]) {
        const course = courses.find((c) => c.id === assignment.courseId)
        gradesByCourse[assignment.courseId] = {
          courseId: assignment.courseId,
          courseName: course?.name || 'Unknown Course',
          assignments: [],
          average: 0,
          totalAssignments: 0,
        }
      }

      gradesByCourse[assignment.courseId].assignments.push({
        id: assignment.id,
        title: assignment.title,
        grade,
        maxPoints,
        percentage,
      })
    })

    // Calculate averages using sum of points
    Object.values(gradesByCourse).forEach((courseData) => {
      const totalEarned = courseData.assignments.reduce((sum, a) => sum + a.grade, 0)
      const totalPossible = courseData.assignments.reduce((sum, a) => sum + a.maxPoints, 0)
      courseData.average = totalPossible > 0 ? (totalEarned / totalPossible) * 100 : 0
      courseData.totalAssignments = courseData.assignments.length

      // Sort assignments by percentage descending
      courseData.assignments.sort((a, b) => b.percentage - a.percentage)
    })

    return Object.values(gradesByCourse).sort((a, b) => a.courseName.localeCompare(b.courseName))
  }, [allAssignments, courses])

  // Calculate overall statistics
  const overallStats = useMemo(() => {
    if (courseGrades.length === 0) {
      return {
        overallAverage: 0,
        totalGraded: 0,
        highest: 0,
        lowest: 0,
      }
    }

    const allAssignments = courseGrades.flatMap((c) => c.assignments)
    const totalEarned = allAssignments.reduce((sum, a) => sum + a.grade, 0)
    const totalPossible = allAssignments.reduce((sum, a) => sum + a.maxPoints, 0)
    const allPercentages = allAssignments.map((a) => a.percentage)

    return {
      overallAverage: totalPossible > 0 ? (totalEarned / totalPossible) * 100 : 0,
      totalGraded: allAssignments.length,
      highest: Math.max(...allPercentages),
      lowest: Math.min(...allPercentages),
    }
  }, [courseGrades])

  const toggleCourse = (courseId: string) => {
    const newExpanded = new Set(expandedCourses)
    if (newExpanded.has(courseId)) {
      newExpanded.delete(courseId)
    } else {
      newExpanded.add(courseId)
    }
    setExpandedCourses(newExpanded)
  }

  const getGradeColor = (percentage: number) => {
    if (percentage >= 90) return 'text-green-600 dark:text-green-400'
    if (percentage >= 80) return 'text-blue-600 dark:text-blue-400'
    if (percentage >= 70) return 'text-yellow-600 dark:text-yellow-400'
    if (percentage >= 60) return 'text-orange-600 dark:text-orange-400'
    return 'text-red-600 dark:text-red-400'
  }

  if (courseGrades.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center">
        <TrendingUp className="w-12 h-12 text-gray-300 dark:text-gray-700 mb-3" />
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          No Grades Yet
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Graded assignments will appear here
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Overall Statistics */}
      <div className="bg-gradient-to-br from-purple-500 to-indigo-600 text-white p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-white/20 rounded-full backdrop-blur-sm">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Grade Summary</h1>
            <p className="text-sm text-white/80">{overallStats.totalGraded} graded assignments</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
            <div className="flex items-center gap-1 mb-1">
              <BarChart3 className="w-3.5 h-3.5" />
              <span className="text-xs font-medium">Average</span>
            </div>
            <p className="text-2xl font-bold">{overallStats.overallAverage.toFixed(1)}%</p>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
            <div className="flex items-center gap-1 mb-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span className="text-xs font-medium">Highest</span>
            </div>
            <p className="text-2xl font-bold">{overallStats.highest.toFixed(0)}%</p>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
            <div className="flex items-center gap-1 mb-1">
              <TrendingUp className="w-3.5 h-3.5 rotate-180" />
              <span className="text-xs font-medium">Lowest</span>
            </div>
            <p className="text-2xl font-bold">{overallStats.lowest.toFixed(0)}%</p>
          </div>
        </div>
      </div>

      {/* Grades by Course */}
      <div className="p-4 space-y-3">
        {courseGrades.map((courseData) => {
          const isExpanded = expandedCourses.has(courseData.courseId)
          const courseColor = getCourseColor(courseData.courseId)

          return (
            <Card key={courseData.courseId} className="overflow-hidden">
              <button
                onClick={() => toggleCourse(courseData.courseId)}
                className="w-full p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: courseColor }}
                  />
                  <div className="flex-1 min-w-0 text-left">
                    <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                      {courseData.courseName}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {courseData.totalAssignments} graded
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={cn('text-xl font-bold', getGradeColor(courseData.average))}>
                      {courseData.average.toFixed(1)}%
                    </p>
                  </div>
                  {isExpanded ? (
                    <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
                  )}
                </div>
              </button>

              {isExpanded && (
                <CardContent className="p-0 border-t border-gray-200 dark:border-gray-700">
                  <div className="divide-y divide-gray-200 dark:divide-gray-700">
                    {courseData.assignments.map((assignment) => (
                      <div
                        key={assignment.id}
                        className="p-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                              {assignment.title}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {formatGrade(assignment.grade, assignment.maxPoints)}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className={cn('text-lg font-bold', getGradeColor(assignment.percentage))}>
                              {assignment.percentage.toFixed(1)}%
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              )}
            </Card>
          )
        })}
      </div>
    </div>
  )
}
