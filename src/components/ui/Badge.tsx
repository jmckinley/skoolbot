import { HTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

export interface BadgeProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info'
}

const Badge = forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant = 'default', ...props }, ref) => {
    const variants = {
      default:
        'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300',
      success:
        'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400',
      warning:
        'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400',
      danger:
        'bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400',
      info:
        'bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400',
    }

    return (
      <div
        ref={ref}
        className={cn(
          'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
          'transition-colors',
          variants[variant],
          className
        )}
        {...props}
      />
    )
  }
)

Badge.displayName = 'Badge'

export default Badge
