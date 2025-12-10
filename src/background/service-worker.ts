/// <reference types="chrome"/>

import { syncAllData } from '../api/classroom'

console.log('SkoolBot Service Worker Loaded')

// Install event - runs when extension is installed or updated
chrome.runtime.onInstalled.addListener((details) => {
  console.log('Extension installed:', details.reason)

  if (details.reason === 'install') {
    // First install - set up default settings
    chrome.storage.local.set({
      settings: {
        darkMode: 'system',
        notifications: true,
        notificationTypes: {
          newAssignments: true,
          dueSoon: true,
          graded: true,
          announcements: true,
        },
        refreshInterval: 15,
        urgentThreshold: 2,
        showCompletedAssignments: false,
        defaultView: 'dashboard',
      },
      lastSync: null,
    })

    // Open welcome page or popup
    chrome.action.openPopup()
  }

  // Set up alarm for periodic sync
  setupSyncAlarm()
  setupDailyDigestAlarm()
})

// Set up or update sync alarm
async function setupSyncAlarm() {
  const { settings } = await chrome.storage.local.get(['settings'])
  const intervalMinutes = (settings as any)?.refreshInterval || 15

  // Clear existing alarm
  chrome.alarms.clear('syncClassroom')

  // Create new alarm
  chrome.alarms.create('syncClassroom', {
    periodInMinutes: intervalMinutes,
  })

  console.log(`Sync alarm set for every ${intervalMinutes} minutes`)
}

// Set up daily digest alarm (triggers at 7 AM every day)
async function setupDailyDigestAlarm() {
  const { settings } = await chrome.storage.local.get(['settings'])
  const digestEnabled = (settings as any)?.dailyDigest?.enabled ?? true
  const digestTime = (settings as any)?.dailyDigest?.time || '07:00'

  if (!digestEnabled) {
    chrome.alarms.clear('dailyDigest')
    return
  }

  // Calculate next trigger time
  const [hours, minutes] = digestTime.split(':').map(Number)
  const now = new Date()
  const nextTrigger = new Date()
  nextTrigger.setHours(hours, minutes, 0, 0)

  // If time has passed today, schedule for tomorrow
  if (nextTrigger <= now) {
    nextTrigger.setDate(nextTrigger.getDate() + 1)
  }

  const delayInMinutes = Math.ceil((nextTrigger.getTime() - now.getTime()) / (1000 * 60))

  // Clear existing alarm
  chrome.alarms.clear('dailyDigest')

  // Create new alarm
  chrome.alarms.create('dailyDigest', {
    delayInMinutes,
    periodInMinutes: 24 * 60, // Repeat daily
  })

  console.log(`Daily digest alarm set for ${nextTrigger.toLocaleString()}`)
}

// Alarm handler for periodic sync and daily digest
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'syncClassroom') {
    console.log('Running periodic sync...')
    await performSync()
  } else if (alarm.name === 'dailyDigest') {
    console.log('Triggering daily digest...')
    await sendDailyDigest()
  }
})

// Message handler for communication with popup
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  console.log('Message received:', message)

  switch (message.type) {
    case 'SYNC_NOW':
      performSync()
        .then(() => {
          sendResponse({ success: true })
        })
        .catch((error) => {
          sendResponse({ success: false, error: error.message })
        })
      return true // Keep channel open for async response

    case 'UPDATE_BADGE':
      updateBadge(message.count)
      sendResponse({ success: true })
      break

    case 'UPDATE_SYNC_INTERVAL':
      setupSyncAlarm().then(() => {
        sendResponse({ success: true })
      })
      return true

    case 'TRIGGER_DAILY_DIGEST':
      sendDailyDigest().then(() => {
        sendResponse({ success: true })
      })
      return true

    default:
      sendResponse({ error: 'Unknown message type' })
  }
})

// Perform sync
async function performSync() {
  try {
    console.log('Starting sync...')

    // Check if authenticated
    const { authToken, devMode } = await chrome.storage.local.get(['authToken', 'devMode'])

    // Skip sync in dev mode
    if (devMode === true) {
      console.log('Dev mode enabled, skipping sync')
      return
    }

    if (!authToken || authToken === 'mock-token') {
      console.log('No valid auth token, skipping sync')
      return
    }

    // Get settings
    const { settings } = await chrome.storage.local.get(['settings'])

    // Fetch all data
    const data = await syncAllData()

    console.log('Sync completed:', {
      courses: data.courses.length,
      courseWork: data.courseWork.length,
      submissions: data.submissions.length,
      announcements: data.announcements.length,
    })

    // Calculate urgent items
    const urgentThreshold = (settings as any)?.urgentThreshold || 2
    const now = Date.now()

    const urgentItems = data.courseWork.filter((cw: any) => {
      if (!cw.dueDate) return false

      // Check if not submitted
      const submission = data.submissions.find(
        (s: any) => s.courseWorkId === cw.id && s.courseId === cw.courseId
      )
      if (submission?.state === 'TURNED_IN' || submission?.state === 'RETURNED') {
        return false
      }

      // Check if within threshold
      const dueDate = new Date(
        cw.dueDate.year,
        cw.dueDate.month - 1,
        cw.dueDate.day,
        cw.dueTime?.hours || 23,
        cw.dueTime?.minutes || 59
      )

      const daysUntil = Math.ceil((dueDate.getTime() - now) / (1000 * 60 * 60 * 24))
      return daysUntil >= 0 && daysUntil <= urgentThreshold
    })

    // Update badge
    updateBadge(urgentItems.length)

    // Send notifications if enabled
    if ((settings as any)?.notifications) {
      await checkAndSendNotifications(data, urgentItems, settings as any)
    }

    // Notify popup if open
    chrome.runtime.sendMessage({ type: 'SYNC_COMPLETE' }).catch(() => {
      // Popup not open, ignore
    })
  } catch (error) {
    console.error('Sync failed:', error)
    throw error
  }
}

// Update extension badge
function updateBadge(count: number) {
  if (count > 0) {
    chrome.action.setBadgeText({ text: count.toString() })
    chrome.action.setBadgeBackgroundColor({ color: '#d93025' }) // Red for urgent
  } else {
    chrome.action.setBadgeText({ text: '' })
  }
}

// Check and send notifications
async function checkAndSendNotifications(
  data: any,
  urgentItems: any[],
  settings: any
) {
  try {
    // Get previously notified items
    const result = await chrome.storage.local.get(['notifiedItems'])
    const notifiedItems = (result.notifiedItems || {}) as Record<string, number>

    // Notify about urgent items
    if (settings.notificationTypes.dueSoon && urgentItems.length > 0) {
      for (const item of urgentItems.slice(0, 3)) {
        // Limit to 3 notifications
        const notifId = `urgent-${item.id}`

        if (!notifiedItems[notifId]) {
          const course = data.courses.find((c: any) => c.id === item.courseId)

          showNotification(
            'Assignment Due Soon!',
            `${item.title} in ${course?.name || 'Unknown Course'} is due soon`
          )

          notifiedItems[notifId] = Date.now()
        }
      }
    }

    // Check for newly graded items
    if (settings.notificationTypes.graded) {
      const result2 = await chrome.storage.local.get(['lastCheckedSubmissions'])
      const lastCheckedSubmissions = (result2.lastCheckedSubmissions || []) as any[]

      const newlyGraded = data.submissions.filter((s: any) => {
        const wasChecked = lastCheckedSubmissions.find((ls: any) => ls.id === s.id)
        return (
          s.assignedGrade !== undefined &&
          (!wasChecked || wasChecked.assignedGrade === undefined)
        )
      })

      for (const submission of newlyGraded.slice(0, 3)) {
        const courseWork = data.courseWork.find(
          (cw: any) => cw.id === submission.courseWorkId
        )
        const course = data.courses.find((c: any) => c.id === submission.courseId)

        if (courseWork && course) {
          const grade = submission.assignedGrade
          const maxPoints = courseWork.maxPoints || 100
          const percentage = Math.round((grade / maxPoints) * 100)

          showNotification(
            'Assignment Graded',
            `${courseWork.title}: ${grade}/${maxPoints} (${percentage}%)`
          )
        }
      }

      // Save current submissions for next check
      await chrome.storage.local.set({ lastCheckedSubmissions: data.submissions })
    }

    // Save notified items
    await chrome.storage.local.set({ notifiedItems })
  } catch (error) {
    console.error('Notification check failed:', error)
  }
}

// Show notification
function showNotification(title: string, message: string) {
  chrome.notifications.create({
    type: 'basic',
    iconUrl: '/icons/icon128.png',
    title,
    message,
    priority: 2,
  })
}

// Send daily digest notification
async function sendDailyDigest() {
  try {
    // Check if authenticated
    const { authToken, settings } = await chrome.storage.local.get(['authToken', 'settings'])
    if (!authToken) {
      console.log('No auth token, skipping daily digest')
      return
    }

    // Check if daily digest is enabled
    const digestEnabled = (settings as any)?.dailyDigest?.enabled ?? true
    if (!digestEnabled) {
      console.log('Daily digest disabled')
      return
    }

    // Get data from storage
    const result = await chrome.storage.local.get([
      'courseWork',
      'submissions',
      'announcements',
    ])

    const courseWork = Array.isArray(result.courseWork) ? result.courseWork : []
    const submissions = Array.isArray(result.submissions) ? result.submissions : []
    const announcements = Array.isArray(result.announcements) ? result.announcements : []

    if (courseWork.length === 0) {
      console.log('No data available for daily digest')
      return
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    const endOfToday = new Date(today)
    endOfToday.setHours(23, 59, 59, 999)

    // Calculate digest stats
    const dueToday = courseWork.filter((cw: any) => {
      if (!cw.dueDate) return false
      const dueDate = new Date(cw.dueDate.year, cw.dueDate.month - 1, cw.dueDate.day)
      const submission = submissions.find((s: any) => s.courseWorkId === cw.id)
      const isSubmitted = submission?.state === 'TURNED_IN' || submission?.state === 'RETURNED'
      return dueDate >= today && dueDate <= endOfToday && !isSubmitted
    }).length

    const dueTomorrow = courseWork.filter((cw: any) => {
      if (!cw.dueDate) return false
      const dueDate = new Date(cw.dueDate.year, cw.dueDate.month - 1, cw.dueDate.day)
      const submission = submissions.find((s: any) => s.courseWorkId === cw.id)
      const isSubmitted = submission?.state === 'TURNED_IN' || submission?.state === 'RETURNED'
      return dueDate >= tomorrow && dueDate < new Date(tomorrow.getTime() + 24 * 60 * 60 * 1000) && !isSubmitted
    }).length

    const overdue = courseWork.filter((cw: any) => {
      if (!cw.dueDate) return false
      const dueDate = new Date(cw.dueDate.year, cw.dueDate.month - 1, cw.dueDate.day)
      const submission = submissions.find((s: any) => s.courseWorkId === cw.id)
      const isSubmitted = submission?.state === 'TURNED_IN' || submission?.state === 'RETURNED'
      return dueDate < today && !isSubmitted
    }).length

    const newAnnouncements = announcements.filter((ann: any) => {
      const creationTime = new Date(ann.creationTime)
      return creationTime >= today && creationTime <= endOfToday
    }).length

    // Create notification message
    let message = ''
    const items: string[] = []

    if (overdue > 0) {
      items.push(`⚠️ ${overdue} overdue`)
    }
    if (dueToday > 0) {
      items.push(`📅 ${dueToday} due today`)
    }
    if (dueTomorrow > 0) {
      items.push(`🔔 ${dueTomorrow} due tomorrow`)
    }
    if (newAnnouncements > 0) {
      items.push(`💬 ${newAnnouncements} new announcement${newAnnouncements > 1 ? 's' : ''}`)
    }

    if (items.length === 0) {
      message = 'All caught up! No urgent items for today.'
    } else {
      message = items.join(' • ')
    }

    // Send notification
    chrome.notifications.create('dailyDigest', {
      type: 'basic',
      iconUrl: '/icons/icon128.png',
      title: '🌅 Good Morning! Your Daily Digest',
      message,
      priority: 2,
      buttons: [
        { title: 'View Digest' },
        { title: 'Dismiss' }
      ]
    })

    console.log('Daily digest notification sent:', message)
  } catch (error) {
    console.error('Failed to send daily digest:', error)
  }
}

// Listen for notification clicks
chrome.notifications.onClicked.addListener((notificationId) => {
  if (notificationId === 'dailyDigest') {
    // Open digest in a popup window
    chrome.storage.local.set({ openToTab: 'today' })
    chrome.windows.create({
      url: chrome.runtime.getURL('index.html'),
      type: 'popup',
      width: 600,
      height: 700,
    })
  }
  chrome.notifications.clear(notificationId)
})

// Listen for notification button clicks
chrome.notifications.onButtonClicked.addListener((notificationId, buttonIndex) => {
  if (notificationId === 'dailyDigest') {
    if (buttonIndex === 0) {
      // View Digest button - open in popup window
      chrome.storage.local.set({ openToTab: 'today' })
      chrome.windows.create({
        url: chrome.runtime.getURL('index.html'),
        type: 'popup',
        width: 600,
        height: 700,
      })
    }
    // Button 1 is Dismiss - just clear the notification
    chrome.notifications.clear(notificationId)
  }
})

// Run initial sync if authenticated (but not in dev mode)
chrome.storage.local.get(['authToken', 'devMode']).then(({ authToken, devMode }) => {
  if (devMode === true) {
    console.log('Dev mode enabled, skipping initial sync')
    return
  }

  if (authToken && authToken !== 'mock-token') {
    console.log('Authenticated, running initial sync')
    performSync()
  }
})
