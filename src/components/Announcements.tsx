import { useStore } from '@/store/useStore'
import AnnouncementCard from './AnnouncementCard'
import Button from './ui/Button'
import { MessageSquare, RefreshCw, Search, Filter, X } from 'lucide-react'
import { cn, openInNewTab } from '@/lib/utils'
import { useMemo, useState, useEffect } from 'react'

export default function Announcements() {
  const {
    announcements,
    courses,
    selectedCourseId,
    setSelectedCourseId,
    searchQuery,
    setSearchQuery,
    syncStatus,
  } = useStore()

  const [readAnnouncementIds, setReadAnnouncementIds] = useState<Set<string>>(new Set())

  // Load read announcements from storage
  useEffect(() => {
    chrome.storage.local.get(['readAnnouncementIds']).then((result) => {
      if (Array.isArray(result.readAnnouncementIds)) {
        setReadAnnouncementIds(new Set(result.readAnnouncementIds))
      }
    })
  }, [])

  // Mark announcement as read when clicked
  const markAsRead = (announcementId: string) => {
    const newReadIds = new Set(readAnnouncementIds)
    newReadIds.add(announcementId)
    setReadAnnouncementIds(newReadIds)
    chrome.storage.local.set({ readAnnouncementIds: Array.from(newReadIds) })
  }

  // Enrich announcements with course names and new status
  const enrichedAnnouncements = useMemo(() => {
    return announcements.map((announcement) => {
      const course = courses.find((c) => c.id === announcement.courseId)
      return {
        ...announcement,
        courseName: course?.name,
        isNew: !readAnnouncementIds.has(announcement.id),
      }
    })
  }, [announcements, courses, readAnnouncementIds])

  // Filter announcements
  const filteredAnnouncements = useMemo(() => {
    let filtered = enrichedAnnouncements

    // Filter by course
    if (selectedCourseId) {
      filtered = filtered.filter((a) => a.courseId === selectedCourseId)
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (a) =>
          a.text.toLowerCase().includes(query) ||
          a.courseName?.toLowerCase().includes(query)
      )
    }

    // Sort by creation time (newest first)
    return filtered.sort((a, b) => {
      return new Date(b.creationTime).getTime() - new Date(a.creationTime).getTime()
    })
  }, [enrichedAnnouncements, selectedCourseId, searchQuery])

  const newCount = filteredAnnouncements.filter((a) => a.isNew).length

  const handleSync = () => {
    chrome.runtime.sendMessage({ type: 'SYNC_NOW' })
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header with new count */}
      <div className="p-4 pb-0">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Announcements
            </h2>
            {newCount > 0 && (
              <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400">
                {newCount} new
              </span>
            )}
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search announcements..."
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
        <div className="flex items-center gap-2 mb-3">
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
        {(selectedCourseId || searchQuery) && (
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-3">
            <span>Filters:</span>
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

      {/* Announcements List */}
      <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-3">
        {filteredAnnouncements.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <MessageSquare className="w-12 h-12 text-gray-300 dark:text-gray-700 mb-3" />
            <p className="text-gray-600 dark:text-gray-400">
              {searchQuery || selectedCourseId
                ? 'No announcements found'
                : 'No announcements yet'}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
              {!searchQuery && !selectedCourseId && 'Check back later for updates from your teachers'}
            </p>
          </div>
        ) : (
          filteredAnnouncements.map((announcement) => (
            <AnnouncementCard
              key={announcement.id}
              announcement={announcement}
              onClick={() => {
                markAsRead(announcement.id)
                openInNewTab(announcement.alternateLink)
              }}
            />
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
