import type {
  Course,
  CourseWork,
  StudentSubmission,
  Announcement,
  CourseWorkMaterial,
  Topic,
  Teacher,
  Student,
} from '../types/classroom'

const BASE_URL = 'https://classroom.googleapis.com/v1'

interface APIResponse<T> {
  data?: T
  error?: string
}

/**
 * Check if dev mode is enabled
 * Dev mode only works in popup/content scripts, not in service workers
 */
async function isDevMode(): Promise<boolean> {
  // Service workers don't have window object, so dev mode won't work there
  if (typeof window === 'undefined') {
    return false
  }

  const result = await chrome.storage.local.get(['devMode'])
  return result.devMode === true
}

/**
 * Get OAuth token using launchWebAuthFlow
 */
export async function getAuthToken(interactive = false): Promise<string> {
  // Check for cached token first
  const cached = await chrome.storage.local.get(['authToken', 'tokenExpiry'])
  if (
    typeof cached.authToken === 'string' &&
    typeof cached.tokenExpiry === 'number' &&
    Date.now() < cached.tokenExpiry
  ) {
    return cached.authToken
  }

  if (!interactive) {
    throw new Error('No cached token available')
  }

  const CLIENT_ID = '996223469808-v4ggc52pcl9hot0j9jogfsqedn47d6g7.apps.googleusercontent.com'
  const REDIRECT_URI = `https://${chrome.runtime.id}.chromiumapp.org/`
  const SCOPES = [
    'https://www.googleapis.com/auth/classroom.courses.readonly',
    'https://www.googleapis.com/auth/classroom.coursework.me',
    'https://www.googleapis.com/auth/classroom.student-submissions.me.readonly',
    'https://www.googleapis.com/auth/classroom.announcements.readonly',
    'https://www.googleapis.com/auth/classroom.courseworkmaterials.readonly'
  ].join(' ')

  const authUrl = `https://accounts.google.com/o/oauth2/auth?` +
    `client_id=${CLIENT_ID}&` +
    `response_type=token&` +
    `redirect_uri=${encodeURIComponent(REDIRECT_URI)}&` +
    `scope=${encodeURIComponent(SCOPES)}`

  return new Promise((resolve, reject) => {
    chrome.identity.launchWebAuthFlow(
      {
        url: authUrl,
        interactive: true
      },
      (redirectUrl) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message))
          return
        }

        if (!redirectUrl) {
          reject(new Error('No redirect URL received'))
          return
        }

        // Parse access token from URL fragment
        const url = new URL(redirectUrl)
        const params = new URLSearchParams(url.hash.substring(1))
        const token = params.get('access_token')
        const expiresIn = parseInt(params.get('expires_in') || '3600')

        if (!token) {
          reject(new Error('No access token in response'))
          return
        }

        // Cache the token
        chrome.storage.local.set({
          authToken: token,
          tokenExpiry: Date.now() + (expiresIn * 1000)
        })

        resolve(token)
      }
    )
  })
}

/**
 * Remove cached OAuth token
 */
export async function removeAuthToken(): Promise<void> {
  return new Promise((resolve, reject) => {
    chrome.identity.getAuthToken({ interactive: false }, (token) => {
      if (!token || typeof token !== 'string') {
        resolve()
        return
      }

      chrome.identity.removeCachedAuthToken({ token }, () => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message))
        } else {
          resolve()
        }
      })
    })
  })
}

/**
 * Make authenticated API request
 */
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<APIResponse<T>> {
  try {
    const token = await getAuthToken(false)

    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error?.message || `API Error: ${response.status}`)
    }

    const data = await response.json()
    return { data }
  } catch (error) {
    console.error('API Request failed:', error)
    return { error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

/**
 * Fetch all pages of a paginated resource
 */
async function fetchAllPages<T>(
  endpoint: string,
  pageSize = 100
): Promise<T[]> {
  const items: T[] = []
  let pageToken: string | undefined

  do {
    const separator = endpoint.includes('?') ? '&' : '?'
    const url = pageToken
      ? `${endpoint}${separator}pageSize=${pageSize}&pageToken=${pageToken}`
      : `${endpoint}${separator}pageSize=${pageSize}`

    const response = await apiRequest<{ [key: string]: any }>(url)

    if (response.error) {
      console.error('Error fetching page:', response.error)
      break
    }

    if (response.data) {
      // The response typically has a key like 'courses', 'courseWork', etc.
      const dataKeys = Object.keys(response.data)
      const itemsKey = dataKeys.find((key) => Array.isArray(response.data![key]))

      if (itemsKey && Array.isArray(response.data[itemsKey])) {
        items.push(...response.data[itemsKey])
      }

      pageToken = response.data.nextPageToken
    } else {
      break
    }
  } while (pageToken)

  return items
}

/**
 * Get all courses for the authenticated user
 */
export async function getCourses(
  courseStates: string[] = ['ACTIVE']
): Promise<Course[]> {
  const devMode = await isDevMode()
  if (devMode) {
    console.log('[SkoolBot API] Loading mock courses')
    const mockData = await import('../mocks/courses.json')
    console.log('[SkoolBot API] Loaded', mockData.default.length, 'mock courses')
    return mockData.default as Course[]
  }
  const statesParam = courseStates.map((s) => `courseStates=${s}`).join('&')
  return fetchAllPages<Course>(`/courses?${statesParam}`)
}

/**
 * Get a specific course
 */
export async function getCourse(courseId: string): Promise<Course | null> {
  const response = await apiRequest<Course>(`/courses/${courseId}`)
  return response.data || null
}

/**
 * Get all course work for a course
 */
export async function getCourseWork(
  courseId: string,
  orderBy?: string
): Promise<CourseWork[]> {
  const orderParam = orderBy ? `&orderBy=${orderBy}` : ''
  return fetchAllPages<CourseWork>(
    `/courses/${courseId}/courseWork?courseWorkStates=PUBLISHED${orderParam}`
  )
}

/**
 * Get specific course work
 */
export async function getCourseWorkItem(
  courseId: string,
  courseWorkId: string
): Promise<CourseWork | null> {
  const response = await apiRequest<CourseWork>(
    `/courses/${courseId}/courseWork/${courseWorkId}`
  )
  return response.data || null
}

/**
 * Get all course work across all courses
 */
export async function getAllCourseWork(): Promise<CourseWork[]> {
  if (await isDevMode()) {
    const mockData = await import('../mocks/courseWork.json')
    return mockData.default as CourseWork[]
  }

  const courses = await getCourses(['ACTIVE'])
  const allCourseWork: CourseWork[] = []

  await Promise.all(
    courses.map(async (course) => {
      const courseWork = await getCourseWork(course.id)
      allCourseWork.push(...courseWork)
    })
  )

  return allCourseWork
}

/**
 * Get student submissions for course work
 */
export async function getStudentSubmissions(
  courseId: string,
  courseWorkId: string,
  userId?: string
): Promise<StudentSubmission[]> {
  const userParam = userId ? `&userId=${userId}` : ''
  return fetchAllPages<StudentSubmission>(
    `/courses/${courseId}/courseWork/${courseWorkId}/studentSubmissions?${userParam}`
  )
}

/**
 * Get all student submissions for a user across all course work
 */
export async function getAllStudentSubmissions(
  courseId: string,
  userId: string
): Promise<StudentSubmission[]> {
  return fetchAllPages<StudentSubmission>(
    `/courses/${courseId}/courseWork/-/studentSubmissions?userId=${userId}`
  )
}

/**
 * Get all submissions across all courses for the current user
 */
export async function getAllMySubmissions(): Promise<StudentSubmission[]> {
  if (await isDevMode()) {
    const mockData = await import('../mocks/submissions.json')
    return mockData.default as StudentSubmission[]
  }

  const courses = await getCourses(['ACTIVE'])
  const allSubmissions: StudentSubmission[] = []

  // Get user ID from first course enrollment
  if (courses.length === 0) return []

  const userId = 'me' // Special identifier for current user

  await Promise.all(
    courses.map(async (course) => {
      try {
        const submissions = await getAllStudentSubmissions(course.id, userId)
        allSubmissions.push(...submissions)
      } catch (error) {
        console.error(`Error fetching submissions for course ${course.id}:`, error)
      }
    })
  )

  return allSubmissions
}

/**
 * Get announcements for a course
 */
export async function getAnnouncements(courseId: string): Promise<Announcement[]> {
  return fetchAllPages<Announcement>(
    `/courses/${courseId}/announcements?announcementStates=PUBLISHED`
  )
}

/**
 * Get all announcements across all courses
 */
export async function getAllAnnouncements(): Promise<Announcement[]> {
  if (await isDevMode()) {
    const mockData = await import('../mocks/announcements.json')
    return mockData.default as Announcement[]
  }

  const courses = await getCourses(['ACTIVE'])
  const allAnnouncements: Announcement[] = []

  await Promise.all(
    courses.map(async (course) => {
      const announcements = await getAnnouncements(course.id)
      allAnnouncements.push(...announcements)
    })
  )

  return allAnnouncements
}

/**
 * Get course work materials
 */
export async function getCourseWorkMaterials(
  courseId: string
): Promise<CourseWorkMaterial[]> {
  return fetchAllPages<CourseWorkMaterial>(
    `/courses/${courseId}/courseWorkMaterials?materialStates=PUBLISHED`
  )
}

/**
 * Get topics for a course
 */
export async function getTopics(courseId: string): Promise<Topic[]> {
  return fetchAllPages<Topic>(`/courses/${courseId}/topics`)
}

/**
 * Get teachers for a course
 */
export async function getTeachers(courseId: string): Promise<Teacher[]> {
  return fetchAllPages<Teacher>(`/courses/${courseId}/teachers`)
}

/**
 * Get students for a course
 */
export async function getStudents(courseId: string): Promise<Student[]> {
  return fetchAllPages<Student>(`/courses/${courseId}/students`)
}

/**
 * Get current user profile
 */
export async function getUserProfile(): Promise<any> {
  const response = await apiRequest<any>('/userProfiles/me')
  return response.data
}

/**
 * Sync all data for dashboard
 */
export async function syncAllData() {
  try {
    console.log('[SkoolBot API] Starting sync...')

    const [courses, allCourseWork, allSubmissions, allAnnouncements] =
      await Promise.all([
        getCourses(['ACTIVE']),
        getAllCourseWork(),
        getAllMySubmissions(),
        getAllAnnouncements(),
      ])

    console.log('[SkoolBot API] Synced:', {
      courses: courses.length,
      courseWork: allCourseWork.length,
      submissions: allSubmissions.length,
      announcements: allAnnouncements.length,
    })

    // Store in Chrome storage
    await chrome.storage.local.set({
      courses,
      courseWork: allCourseWork,
      submissions: allSubmissions,
      announcements: allAnnouncements,
      lastSync: new Date().toISOString(),
    })

    console.log('[SkoolBot API] Data stored to chrome.storage')

    return {
      courses,
      courseWork: allCourseWork,
      submissions: allSubmissions,
      announcements: allAnnouncements,
    }
  } catch (error) {
    console.error('[SkoolBot API] Sync failed:', error)
    throw error
  }
}
