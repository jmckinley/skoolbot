import { Card, CardContent } from './ui/Card'
import Badge from './ui/Badge'
import { MessageSquare, ExternalLink, Paperclip, FileText, Video, Link as LinkIcon } from 'lucide-react'
import { Announcement } from '@/types/classroom'
import { getCourseColor, openInNewTab, formatRelativeDate, parseDate } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface AnnouncementCardProps {
  announcement: Announcement & { courseName?: string; isNew?: boolean }
  onClick?: () => void
}

export default function AnnouncementCard({ announcement, onClick }: AnnouncementCardProps) {
  const courseColor = getCourseColor(announcement.courseId)
  const creationDate = parseDate(announcement.creationTime)

  const handleClick = () => {
    if (onClick) {
      onClick()
    } else {
      openInNewTab(announcement.alternateLink)
    }
  }

  // Count attachments by type
  const materials = announcement.materials || []
  const driveFiles = materials.filter((m) => m.driveFile).length
  const links = materials.filter((m) => m.link).length
  const videos = materials.filter((m) => m.youtubeVideo).length

  return (
    <Card
      className={cn(
        'cursor-pointer transition-all hover:shadow-md hover:scale-[1.01]',
        announcement.isNew && 'border-l-4 border-l-blue-500'
      )}
      onClick={handleClick}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          {/* Icon */}
          <div className="flex-shrink-0 mt-1">
            <div className="p-2 rounded-full bg-blue-50 dark:bg-blue-900/20">
              <MessageSquare className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {/* Course name with color indicator */}
            <div className="flex items-center gap-2 mb-2">
              <div
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: courseColor }}
              />
              <span className="text-xs font-medium text-gray-600 dark:text-gray-400 truncate">
                {announcement.courseName || 'Unknown Course'}
              </span>
              {announcement.isNew && (
                <Badge variant="info" className="ml-auto">
                  New
                </Badge>
              )}
            </div>

            {/* Announcement text */}
            <div className="prose prose-sm dark:prose-invert max-w-none mb-3">
              <p className="text-sm text-gray-900 dark:text-white whitespace-pre-wrap line-clamp-4">
                {announcement.text}
              </p>
            </div>

            {/* Materials/Attachments */}
            {materials.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {driveFiles > 0 && (
                  <div className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 text-xs">
                    <FileText className="w-3.5 h-3.5" />
                    <span>{driveFiles} file{driveFiles > 1 ? 's' : ''}</span>
                  </div>
                )}
                {videos > 0 && (
                  <div className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 text-xs">
                    <Video className="w-3.5 h-3.5" />
                    <span>{videos} video{videos > 1 ? 's' : ''}</span>
                  </div>
                )}
                {links > 0 && (
                  <div className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 text-xs">
                    <LinkIcon className="w-3.5 h-3.5" />
                    <span>{links} link{links > 1 ? 's' : ''}</span>
                  </div>
                )}
              </div>
            )}

            {/* Materials list (detailed) */}
            {materials.length > 0 && materials.length <= 3 && (
              <div className="space-y-1 mb-3">
                {materials.map((material, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400 truncate"
                  >
                    <Paperclip className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">
                      {material.driveFile?.driveFile.title ||
                        material.youtubeVideo?.title ||
                        material.link?.title ||
                        material.link?.url ||
                        'Attachment'}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Footer: timestamp and link */}
            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
              <span>
                {creationDate ? formatRelativeDate(creationDate) : 'Recently'}
              </span>
              <ExternalLink className="w-4 h-4 text-gray-400 dark:text-gray-500" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
