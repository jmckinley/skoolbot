import { useState, useRef, useEffect } from 'react'
import { useStore } from '@/store/useStore'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/Card'
import Button from './ui/Button'
import { Moon, Sun, Monitor, Bell, LogOut, RefreshCw, Eye, EyeOff, Download, Upload, CheckCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { removeAuthToken } from '@/api/classroom'

export default function Settings() {
  const { settings, updateSettings, userEmail, logout, tasks } = useStore()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [darkMode, setDarkMode] = useState<'light' | 'dark' | 'system'>(
    settings.darkMode
  )
  const [isDevelopment, setIsDevelopment] = useState(false)

  // Detect if running in development mode (unpacked extension)
  useEffect(() => {
    const manifest = chrome.runtime.getManifest()
    // Extensions loaded unpacked don't have update_url in manifest
    const isUnpacked = !manifest.update_url
    setIsDevelopment(isUnpacked)
  }, [])

  const handleDarkModeChange = (mode: 'light' | 'dark' | 'system') => {
    setDarkMode(mode)
    updateSettings({ darkMode: mode })

    // Apply dark mode
    if (mode === 'dark') {
      document.documentElement.classList.add('dark')
    } else if (mode === 'light') {
      document.documentElement.classList.remove('dark')
    } else {
      // System
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      if (isDark) {
        document.documentElement.classList.add('dark')
      } else {
        document.documentElement.classList.remove('dark')
      }
    }
  }

  const handleLogout = async () => {
    try {
      await removeAuthToken()
      await logout()
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  const handleExportTasks = () => {
    try {
      // Create export data with metadata
      const exportData = {
        version: '1.0',
        exportDate: new Date().toISOString(),
        tasksCount: tasks.length,
        tasks: tasks,
      }

      // Convert to JSON
      const jsonString = JSON.stringify(exportData, null, 2)
      const blob = new Blob([jsonString], { type: 'application/json' })
      const url = URL.createObjectURL(blob)

      // Create download link
      const link = document.createElement('a')
      link.href = url
      link.download = `skoolbot-tasks-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(link)
      link.click()

      // Cleanup
      document.body.removeChild(link)
      URL.revokeObjectURL(url)

      alert(`Successfully exported ${tasks.length} tasks!`)
    } catch (error) {
      console.error('Export failed:', error)
      alert('Failed to export tasks. Please try again.')
    }
  }

  const handleImportTasks = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      const text = await file.text()
      const importData = JSON.parse(text)

      // Validate import data
      if (!importData.tasks || !Array.isArray(importData.tasks)) {
        throw new Error('Invalid file format')
      }

      const importedTasks = importData.tasks as typeof tasks

      // Get existing tasks from storage
      const result = await chrome.storage.local.get(['tasks'])
      const existingTasks = (result.tasks || []) as typeof tasks

      // Smart merge: de-duplicate by ID and keep newer versions
      const existingMap = new Map(existingTasks.map((t) => [t.id, t]))
      const mergedTasks = [...existingTasks]
      let addedCount = 0
      let updatedCount = 0
      let skippedCount = 0

      importedTasks.forEach((imported) => {
        const existing = existingMap.get(imported.id)

        if (!existing) {
          // New task - add it
          mergedTasks.push(imported)
          addedCount++
        } else {
          // Task exists - compare timestamps to keep newer version
          const existingDate = new Date(existing.updatedAt).getTime()
          const importedDate = new Date(imported.updatedAt).getTime()

          if (importedDate > existingDate) {
            // Imported version is newer - update it
            const index = mergedTasks.findIndex((t) => t.id === imported.id)
            mergedTasks[index] = imported
            updatedCount++
          } else {
            // Existing version is newer or same - skip
            skippedCount++
          }
        }
      })

      // Save merged tasks
      await chrome.storage.local.set({ tasks: mergedTasks })

      // Show detailed merge report
      const message = [
        `Import complete!`,
        `• Added: ${addedCount} new tasks`,
        `• Updated: ${updatedCount} tasks`,
        `• Kept: ${skippedCount} existing (newer)`,
        `Total: ${mergedTasks.length} tasks`,
      ].join('\n')

      alert(message + '\n\nReloading...')
      window.location.reload()
    } catch (error) {
      console.error('Import failed:', error)
      alert('Failed to import tasks. Please make sure the file is valid.')
    } finally {
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  return (
    <div className="p-4 space-y-4 overflow-y-auto max-h-[600px]">
      {/* Account Section */}
      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
          <CardDescription>Manage your Google account</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {userEmail && (
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Signed in as: <span className="font-medium">{userEmail}</span>
            </div>
          )}
          <Button variant="danger" onClick={handleLogout} className="w-full">
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </CardContent>
      </Card>

      {/* Appearance Section */}
      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Customize how SkoolBot looks</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => handleDarkModeChange('light')}
              className={cn(
                'flex flex-col items-center gap-2 p-3 rounded-lg border transition-all',
                darkMode === 'light'
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-gray-300 dark:border-gray-700 hover:border-primary-300'
              )}
            >
              <Sun className="w-5 h-5" />
              <span className="text-xs font-medium">Light</span>
            </button>

            <button
              onClick={() => handleDarkModeChange('dark')}
              className={cn(
                'flex flex-col items-center gap-2 p-3 rounded-lg border transition-all',
                darkMode === 'dark'
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-gray-300 dark:border-gray-700 hover:border-primary-300'
              )}
            >
              <Moon className="w-5 h-5" />
              <span className="text-xs font-medium">Dark</span>
            </button>

            <button
              onClick={() => handleDarkModeChange('system')}
              className={cn(
                'flex flex-col items-center gap-2 p-3 rounded-lg border transition-all',
                darkMode === 'system'
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-gray-300 dark:border-gray-700 hover:border-primary-300'
              )}
            >
              <Monitor className="w-5 h-5" />
              <span className="text-xs font-medium">System</span>
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Notifications Section */}
      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <CardDescription>Manage notification preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <label className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-gray-500" />
              <span className="text-sm font-medium">Enable notifications</span>
            </div>
            <input
              type="checkbox"
              checked={settings.notifications}
              onChange={(e) =>
                updateSettings({ notifications: e.target.checked })
              }
              className="w-4 h-4 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
            />
          </label>

          {settings.notifications && (
            <div className="pl-8 space-y-2 text-sm">
              <label className="flex items-center justify-between">
                <span className="text-gray-600 dark:text-gray-400">
                  New assignments
                </span>
                <input
                  type="checkbox"
                  checked={settings.notificationTypes.newAssignments}
                  onChange={(e) =>
                    updateSettings({
                      notificationTypes: {
                        ...settings.notificationTypes,
                        newAssignments: e.target.checked,
                      },
                    })
                  }
                  className="w-4 h-4 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
                />
              </label>

              <label className="flex items-center justify-between">
                <span className="text-gray-600 dark:text-gray-400">
                  Due soon
                </span>
                <input
                  type="checkbox"
                  checked={settings.notificationTypes.dueSoon}
                  onChange={(e) =>
                    updateSettings({
                      notificationTypes: {
                        ...settings.notificationTypes,
                        dueSoon: e.target.checked,
                      },
                    })
                  }
                  className="w-4 h-4 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
                />
              </label>

              <label className="flex items-center justify-between">
                <span className="text-gray-600 dark:text-gray-400">
                  Graded assignments
                </span>
                <input
                  type="checkbox"
                  checked={settings.notificationTypes.graded}
                  onChange={(e) =>
                    updateSettings({
                      notificationTypes: {
                        ...settings.notificationTypes,
                        graded: e.target.checked,
                      },
                    })
                  }
                  className="w-4 h-4 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
                />
              </label>

              <label className="flex items-center justify-between">
                <span className="text-gray-600 dark:text-gray-400">
                  Announcements
                </span>
                <input
                  type="checkbox"
                  checked={settings.notificationTypes.announcements}
                  onChange={(e) =>
                    updateSettings({
                      notificationTypes: {
                        ...settings.notificationTypes,
                        announcements: e.target.checked,
                      },
                    })
                  }
                  className="w-4 h-4 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
                />
              </label>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Daily Digest */}
      <Card>
        <CardHeader>
          <CardTitle>Daily Digest</CardTitle>
          <CardDescription>Get a morning summary of important items</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <label className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Sun className="w-5 h-5 text-gray-500" />
              <span className="text-sm font-medium">Enable daily digest</span>
            </div>
            <input
              type="checkbox"
              checked={settings.dailyDigest?.enabled ?? true}
              onChange={(e) =>
                updateSettings({
                  dailyDigest: {
                    enabled: e.target.checked,
                    time: settings.dailyDigest?.time || '07:00',
                  },
                })
              }
              className="w-4 h-4 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
            />
          </label>

          {(settings.dailyDigest?.enabled ?? true) && (
            <label className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Notification time
              </span>
              <input
                type="time"
                value={settings.dailyDigest?.time || '07:00'}
                onChange={(e) =>
                  updateSettings({
                    dailyDigest: {
                      ...settings.dailyDigest,
                      enabled: settings.dailyDigest?.enabled ?? true,
                      time: e.target.value,
                    },
                  })
                }
                className={cn(
                  'px-3 py-1 text-sm rounded-lg border',
                  'bg-white dark:bg-gray-800',
                  'border-gray-300 dark:border-gray-700',
                  'text-gray-900 dark:text-white',
                  'focus:outline-none focus:ring-2 focus:ring-primary-500'
                )}
              />
            </label>
          )}

          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              chrome.runtime.sendMessage({ type: 'TRIGGER_DAILY_DIGEST' })
            }}
            className="w-full"
          >
            Test Daily Digest Now
          </Button>
        </CardContent>
      </Card>

      {/* Sync Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Sync Settings</CardTitle>
          <CardDescription>Control how often data is refreshed</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <label className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <RefreshCw className="w-5 h-5 text-gray-500" />
              <span className="text-sm font-medium">Refresh interval</span>
            </div>
            <select
              value={settings.refreshInterval}
              onChange={(e) =>
                updateSettings({ refreshInterval: Number(e.target.value) })
              }
              className={cn(
                'px-3 py-1 text-sm rounded-lg border',
                'bg-white dark:bg-gray-800',
                'border-gray-300 dark:border-gray-700',
                'text-gray-900 dark:text-white',
                'focus:outline-none focus:ring-2 focus:ring-primary-500'
              )}
            >
              <option value={5}>5 minutes</option>
              <option value={15}>15 minutes</option>
              <option value={30}>30 minutes</option>
              <option value={60}>1 hour</option>
            </select>
          </label>

          <label className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {settings.showCompletedAssignments ? (
                <Eye className="w-5 h-5 text-gray-500" />
              ) : (
                <EyeOff className="w-5 h-5 text-gray-500" />
              )}
              <span className="text-sm font-medium">Show completed</span>
            </div>
            <input
              type="checkbox"
              checked={settings.showCompletedAssignments}
              onChange={(e) =>
                updateSettings({ showCompletedAssignments: e.target.checked })
              }
              className="w-4 h-4 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
            />
          </label>

          <label className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-gray-500" />
              <span className="text-sm font-medium">Urgent threshold (days)</span>
            </div>
            <select
              value={settings.urgentThreshold}
              onChange={(e) =>
                updateSettings({ urgentThreshold: Number(e.target.value) })
              }
              className={cn(
                'px-3 py-1 text-sm rounded-lg border',
                'bg-white dark:bg-gray-800',
                'border-gray-300 dark:border-gray-700',
                'text-gray-900 dark:text-white',
                'focus:outline-none focus:ring-2 focus:ring-primary-500'
              )}
            >
              <option value={1}>1 day</option>
              <option value={2}>2 days</option>
              <option value={3}>3 days</option>
              <option value={7}>1 week</option>
            </select>
          </label>
        </CardContent>
      </Card>

      {/* Data Management */}
      <Card>
        <CardHeader>
          <CardTitle>Data Management</CardTitle>
          <CardDescription>Backup and restore your tasks</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <div className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
              <div className="text-xs text-blue-700 dark:text-blue-300">
                <p className="font-medium mb-1">Local Storage Only</p>
                <p>
                  Your tasks are stored locally in your browser. Export them to create a backup file that you can save or share across devices.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Button
              onClick={handleExportTasks}
              variant="secondary"
              className="w-full"
              disabled={tasks.length === 0}
            >
              <Download className="w-4 h-4 mr-2" />
              Export Tasks ({tasks.length})
            </Button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImportTasks}
              className="hidden"
            />

            <Button
              onClick={() => fileInputRef.current?.click()}
              variant="secondary"
              className="w-full"
            >
              <Upload className="w-4 h-4 mr-2" />
              Import Tasks from File
            </Button>
          </div>

          <p className="text-xs text-gray-500 dark:text-gray-400">
            Export format: JSON file with all task data including subtasks, priority, tags, and notes.
          </p>
        </CardContent>
      </Card>

      {/* Dev Tools - Only visible in development mode */}
      {isDevelopment && (
        <Card className="border-yellow-500 dark:border-yellow-600 bg-yellow-50/50 dark:bg-yellow-900/10">
          <CardHeader>
            <CardTitle className="text-yellow-700 dark:text-yellow-500">
              🛠️ Developer Tools
            </CardTitle>
            <CardDescription>Test with mock data (Development only)</CardDescription>
          </CardHeader>
        <CardContent className="space-y-4">
          <label className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Eye className="w-5 h-5 text-gray-500" />
              <div>
                <span className="text-sm font-medium block">Mock Data Mode</span>
                <span className="text-xs text-gray-500">
                  Use test data instead of real Google Classroom API
                </span>
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.devMode || false}
              onChange={async (e) => {
                const enabled = e.target.checked
                await chrome.storage.local.set({ devMode: enabled })
                updateSettings({ devMode: enabled })
                // Reload to apply changes
                window.location.reload()
              }}
              className="w-10 h-6 rounded-full appearance-none cursor-pointer relative
                         bg-gray-200 dark:bg-gray-700
                         checked:bg-primary-500
                         transition-colors
                         before:content-[''] before:absolute before:w-5 before:h-5 before:rounded-full
                         before:bg-white before:top-0.5 before:left-0.5
                         before:transition-transform before:duration-200
                         checked:before:translate-x-4"
            />
          </label>

          {settings.devMode && (
            <div className="p-3 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg border border-yellow-300 dark:border-yellow-700">
              <p className="text-xs text-yellow-800 dark:text-yellow-400 mb-2">
                <strong>Mock Mode Active!</strong> You're viewing test data:
              </p>
              <ul className="text-xs text-yellow-700 dark:text-yellow-500 space-y-1 ml-4 list-disc">
                <li>4 courses (Math, English, Science, History)</li>
                <li>12 assignments (various due dates)</li>
                <li>8 announcements (some with attachments)</li>
                <li>Test scenarios: overdue, due today, due tomorrow</li>
              </ul>
            </div>
          )}

          <div className="flex gap-2">
            <Button
              onClick={async () => {
                await chrome.storage.local.clear()
                window.location.reload()
              }}
              variant="secondary"
              className="flex-1"
            >
              Reset All Data
            </Button>
            <Button
              onClick={() => {
                chrome.runtime.sendMessage({ type: 'SYNC_NOW' })
              }}
              variant="secondary"
              className="flex-1"
            >
              Force Sync
            </Button>
          </div>
        </CardContent>
        </Card>
      )}

      {/* About */}
      <Card>
        <CardHeader>
          <CardTitle>About</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
          <p>
            <strong>SkoolBot v6.0</strong>
          </p>
          <p>Modern Google Classroom Assistant</p>
          <p className="text-xs">
            Built with React, TypeScript, and Tailwind CSS
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
