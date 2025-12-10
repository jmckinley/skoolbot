import { useState, useEffect, useMemo } from 'react'
import { BookOpen, Settings as SettingsIcon, ArrowLeft, Loader2 } from 'lucide-react'
import { useStore } from './store/useStore'
import { getAuthToken, getUserProfile, syncAllData } from './api/classroom'
import Dashboard from './components/Dashboard'
import Announcements from './components/Announcements'
import DailyDigest from './components/DailyDigest'
import Grades from './components/Grades'
import ToDo from './components/ToDo'
import Settings from './components/Settings'
import Button from './components/ui/Button'
import Tabs from './components/ui/Tabs'

type ViewType = 'today' | 'todo' | 'assignments' | 'announcements' | 'grades' | 'settings'

function App() {
  const { isAuthenticated, setAuthenticated, setCourses, setCourseWork, setSubmissions, setAnnouncements, setSyncStatus, announcements, getDashboardStats, getTaskStats, syncTasksFromAssignments } = useStore()
  const [loading, setLoading] = useState(true)
  const [currentView, setCurrentView] = useState<ViewType>('today')
  const [syncing, setSyncing] = useState(false)

  const stats = getDashboardStats()
  const taskStats = getTaskStats()

  // Count unread announcements
  const unreadCount = useMemo(() => {
    const result = chrome.storage.local.get(['readAnnouncementIds'])
    return result.then((data) => {
      const readIds = new Set(
        Array.isArray(data.readAnnouncementIds) ? data.readAnnouncementIds : []
      )
      return announcements.filter((a) => !readIds.has(a.id)).length
    })
  }, [announcements])

  const [unreadAnnouncementsCount, setUnreadAnnouncementsCount] = useState(0)

  useEffect(() => {
    unreadCount.then(setUnreadAnnouncementsCount)
  }, [unreadCount])

  useEffect(() => {
    checkAuth()

    // Check if we should open to a specific tab (from notification)
    chrome.storage.local.get(['openToTab']).then((result) => {
      if (result.openToTab) {
        setCurrentView(result.openToTab as ViewType)
        chrome.storage.local.remove(['openToTab'])
      }
    })

    // Listen for sync messages from background
    const messageListener = (message: any) => {
      if (message.type === 'SYNC_COMPLETE') {
        loadDataFromStorage()
      }
    }

    chrome.runtime.onMessage.addListener(messageListener)

    return () => {
      chrome.runtime.onMessage.removeListener(messageListener)
    }
  }, [])

  const checkAuth = async () => {
    try {
      // Check for dev mode first
      const devModeResult = await chrome.storage.local.get(['devMode'])
      console.log('[SkoolBot] Dev mode check:', devModeResult.devMode)

      if (devModeResult.devMode === true) {
        console.log('[SkoolBot] Running in dev mode with mock data')
        // In dev mode, bypass auth and load mock data
        setAuthenticated(true, 'mock-token', 'dev@example.com')

        // Force sync to load mock data
        await performSync()

        setLoading(false)
        return
      }

      // Check for stored auth token
      const result = await chrome.storage.local.get(['authToken', 'userEmail'])
      if (result.authToken && typeof result.authToken === 'string') {
        setAuthenticated(
          true,
          result.authToken,
          typeof result.userEmail === 'string' ? result.userEmail : undefined
        )
        await loadDataFromStorage()
      }
    } catch (error) {
      console.error('[SkoolBot] Auth check failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadDataFromStorage = async () => {
    try {
      const result = await chrome.storage.local.get([
        'courses',
        'courseWork',
        'submissions',
        'announcements',
        'lastSync'
      ])

      if (Array.isArray(result.courses)) setCourses(result.courses)
      if (Array.isArray(result.courseWork)) setCourseWork(result.courseWork)
      if (Array.isArray(result.submissions)) setSubmissions(result.submissions)
      if (Array.isArray(result.announcements)) setAnnouncements(result.announcements)

      // Sync tasks from loaded assignments
      if (result.courseWork && result.submissions) {
        syncTasksFromAssignments()
      }

      if (result.lastSync && typeof result.lastSync === 'string') {
        setSyncStatus({ lastSync: new Date(result.lastSync), syncing: false })
      }
    } catch (error) {
      console.error('Failed to load data from storage:', error)
    }
  }

  const handleLogin = async () => {
    try {
      setLoading(true)

      // Get OAuth token
      const token = await getAuthToken(true)

      // Get user profile
      const profile = await getUserProfile()
      const email = profile?.emailAddress || profile?.name?.fullName

      // Store credentials
      await chrome.storage.local.set({ authToken: token, userEmail: email })
      setAuthenticated(true, token, email)

      // Initial sync
      setSyncing(true)
      await performSync()
      setSyncing(false)

    } catch (error) {
      console.error('Login failed:', error)
      alert('Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const performSync = async () => {
    try {
      setSyncStatus({ syncing: true, error: null })

      const data = await syncAllData()

      setCourses(data.courses)
      setCourseWork(data.courseWork)
      setSubmissions(data.submissions)
      setAnnouncements(data.announcements)

      // Sync tasks from assignments
      syncTasksFromAssignments()

      setSyncStatus({
        lastSync: new Date(),
        syncing: false,
        error: null
      })

      // Update badge with urgent count
      const urgentCount = data.courseWork.filter((cw: any) => {
        // Simple urgent check - will be refined by the store
        if (!cw.dueDate) return false
        const dueDate = new Date(cw.dueDate.year, cw.dueDate.month - 1, cw.dueDate.day)
        const daysUntil = Math.ceil((dueDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
        return daysUntil >= 0 && daysUntil <= 2
      }).length

      chrome.runtime.sendMessage({ type: 'UPDATE_BADGE', count: urgentCount })
    } catch (error: any) {
      console.error('Sync failed:', error)
      setSyncStatus({
        syncing: false,
        error: error.message || 'Sync failed'
      })
    }
  }

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    )
  }

  // Login screen
  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-gradient-to-br from-primary-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
        <div className="text-center space-y-6 max-w-sm">
          <div className="flex justify-center">
            <div className="p-4 bg-primary-500 rounded-full">
              <BookOpen className="w-12 h-12 text-white" />
            </div>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              SkoolBot
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Google Classroom Assistant
            </p>
          </div>
          <p className="text-gray-600 dark:text-gray-300">
            Track assignments, grades, and deadlines all in one place. Get smart notifications and never miss a due date.
          </p>
          <Button
            onClick={handleLogin}
            loading={syncing}
            className="w-full py-3 text-base"
          >
            Sign in with Google
          </Button>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            We'll access your Google Classroom data to show your assignments and grades
          </p>
        </div>
      </div>
    )
  }

  // Main app
  return (
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {currentView === 'settings' && (
              <button
                onClick={() => setCurrentView('assignments')}
                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
              </button>
            )}
            <BookOpen className="w-6 h-6 text-primary-500" />
            <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
              {currentView === 'settings' ? 'Settings' : 'SkoolBot'}
            </h1>
          </div>
          {currentView !== 'settings' && (
            <button
              onClick={() => setCurrentView('settings')}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <SettingsIcon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </button>
          )}
        </div>
      </header>

      {/* Tabs (only show when not in settings) */}
      {currentView !== 'settings' && (
        <div className="bg-white dark:bg-gray-800 px-1 flex-shrink-0">
          <Tabs
            tabs={[
              {
                id: 'today',
                label: 'Today',
                badge: stats.dueToday + stats.overdue > 0 ? stats.dueToday + stats.overdue : undefined,
              },
              {
                id: 'todo',
                label: 'To-Do',
                badge: taskStats.total - taskStats.completed > 0 ? taskStats.total - taskStats.completed : undefined,
              },
              {
                id: 'assignments',
                label: 'H/W',
                badge: stats.urgent,
              },
              {
                id: 'announcements',
                label: 'News',
                badge: unreadAnnouncementsCount,
              },
              {
                id: 'grades',
                label: 'Grades',
                badge: stats.graded,
              },
            ]}
            activeTab={currentView}
            onChange={(tab) => setCurrentView(tab as ViewType)}
          />
        </div>
      )}

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {currentView === 'today' && <DailyDigest />}
        {currentView === 'todo' && <ToDo />}
        {currentView === 'assignments' && <Dashboard />}
        {currentView === 'announcements' && <Announcements />}
        {currentView === 'grades' && <Grades />}
        {currentView === 'settings' && <Settings />}
      </div>
    </div>
  )
}

export default App
