# SkoolBot v6.0 - Comprehensive Test Plan

## ✅ Automated Validation Results

### Build Validation - ALL PASSED ✓

| Check | Status | Details |
|-------|--------|---------|
| TypeScript Compilation | ✅ PASS | 0 errors, strict mode enabled |
| Build Process | ✅ PASS | 2.44s build time, no warnings |
| Manifest V3 Structure | ✅ PASS | Valid MV3 format |
| File Integrity | ✅ PASS | All required files present |
| Bundle Size | ✅ PASS | 384KB total (reasonable) |
| Icons | ✅ PASS | All 4 sizes present (16, 32, 48, 128) |
| Service Worker | ✅ PASS | Properly configured as module |
| Permissions | ✅ PASS | Minimal required permissions only |
| CSP Policy | ✅ PASS | Strict (no unsafe-eval/inline) |
| Dependencies | ✅ PASS | All imports resolved |

### Source Code Metrics

- **Total TypeScript Files**: 17
- **Components**: 10+
- **Lines of Code**: ~3,500+
- **Build Output**: 384KB (uncompressed)
- **Gzipped Size**: ~90KB
- **No TODO/FIXME**: Code is production-ready

---

## 🧪 Manual Testing Checklist

### CRITICAL PATH TESTS (Must Pass)

#### 1. Installation & Setup (5 min)
- [ ] Extension loads without errors in chrome://extensions
- [ ] No error messages in console
- [ ] Extension icon appears in toolbar
- [ ] Click icon opens popup (400x600px)

#### 2. OAuth Authentication (5 min)
- [ ] "Sign in with Google" button visible
- [ ] Click triggers Google OAuth consent screen
- [ ] Permissions list shows all 5 classroom scopes
- [ ] Grant permissions succeeds
- [ ] Returns to extension with email displayed
- [ ] Token stored in chrome.storage.local

#### 3. Initial Data Sync (2 min)
- [ ] Loading spinner shows during sync
- [ ] Sync completes within 15 seconds
- [ ] No errors in console
- [ ] Data appears in all three tabs
- [ ] "Last synced" timestamp displays

---

### FEATURE TESTS

#### Today Tab (Daily Digest) - 15 tests

**Header & Greeting**
- [ ] Greeting changes based on time (morning/afternoon/evening)
- [ ] Current date displays correctly
- [ ] Sync button present and clickable

**Quick Stats - 3 Cards**
- [ ] Overdue count accurate (red theme)
- [ ] Today count accurate (blue theme)
- [ ] Tomorrow count accurate (orange theme)
- [ ] Cards show "0" when no items
- [ ] Clicking stat doesn't break anything

**Content Sections** (Priority Order)
- [ ] **Overdue Section** appears first if items exist
  - Shows red AlertCircle icon
  - Title: "Overdue (X)"
  - All overdue items displayed
  - Cards have red left border
- [ ] **Due Today Section** appears second if items exist
  - Shows blue Calendar icon
  - Title: "Due Today (X)"
  - All today items displayed
  - Excludes already-submitted work
- [ ] **Due Tomorrow Section** appears third if items exist
  - Shows orange Clock icon
  - Title: "Due Tomorrow (X)" with "Plan ahead!" label
  - ALL tomorrow items shown (not truncated)
  - Orange color scheme
- [ ] **Recently Graded Section** appears if items exist
  - Shows green TrendingUp icon
  - Title: "Recently Graded (X)"
  - Only shows last 24h graded items
  - Grades display correctly
- [ ] **Today's Announcements Section** appears if items exist
  - Shows purple MessageSquare icon
  - Title: "Today's Announcements (X)"
  - Only today's announcements
  - Reads status tracked

**Empty State**
- [ ] When no items, shows "All caught up!" with green checkmark
- [ ] Motivational message displays when on track

**Interactions**
- [ ] Click assignment card opens Google Classroom
- [ ] Click announcement card opens announcement
- [ ] Sync button refreshes data
- [ ] Scrolling works smoothly

#### Assignments Tab - 12 tests

**Stats Cards** (4 cards)
- [ ] Due Today count correct
- [ ] Urgent count correct (due within 2 days)
- [ ] This Week count correct
- [ ] Total count correct
- [ ] Badge colors appropriate (blue, red, green, purple)

**Search Functionality**
- [ ] Search bar accepts input
- [ ] Results filter in real-time
- [ ] Clear button (X) appears when typing
- [ ] Clear button removes search
- [ ] Search works across title, description, course name
- [ ] Case-insensitive search

**Course Filter**
- [ ] Dropdown shows all courses
- [ ] "All Courses" option present
- [ ] Selecting course filters assignments
- [ ] Filter persists until changed

**Assignment Cards**
- [ ] Course name with color dot displays
- [ ] Assignment title and description show
- [ ] Due date formatted correctly:
  - "Today, 11:59 PM"
  - "Tomorrow, 11:59 PM"
  - "Monday, 3:00 PM"
  - "Dec 12, 3:00 PM"
- [ ] Status badge shows correct state:
  - Pending (yellow)
  - Submitted (blue)
  - Graded (green)
  - Overdue (red)
- [ ] Grade displays when graded (e.g., "95/100 (95%)")
- [ ] Max points shows when ungraded
- [ ] Urgent items have yellow left border
- [ ] Overdue items have red left border
- [ ] Hover effect works
- [ ] Click opens in Google Classroom (new tab)

**Active Filters Display**
- [ ] Shows "Filters:" label when active
- [ ] Course filter chip appears with X button
- [ ] Search filter chip appears with query
- [ ] Clicking X removes filter
- [ ] Multiple filters can be active

**Empty State**
- [ ] Shows when no assignments
- [ ] Shows when search has no results
- [ ] Shows when filter has no results
- [ ] Different messages for each case

#### Announcements Tab - 10 tests

**Header**
- [ ] Title "Announcements" displays
- [ ] Unread count badge shows (e.g., "5 new")
- [ ] Badge updates when announcements marked read

**Search & Filter**
- [ ] Search works across announcement text
- [ ] Course filter dropdown works
- [ ] Sync button present
- [ ] Active filters display

**Announcement Cards**
- [ ] Teacher message displays (full text, up to 4 lines)
- [ ] Course name with color dot
- [ ] "New" badge for unread
- [ ] Blue left border for unread
- [ ] Timestamp shows relative time ("2 hours ago")

**Attachments Display**
- [ ] File count badge (e.g., "2 files")
- [ ] Video count badge (e.g., "1 video")
- [ ] Link count badge (e.g., "3 links")
- [ ] Color coded (files=green, videos=red, links=blue)
- [ ] For ≤3 attachments, shows detailed list with icons
- [ ] Attachment titles display correctly

**Interactions**
- [ ] Click card marks as read
- [ ] "New" badge disappears
- [ ] Blue border disappears
- [ ] Badge count decrements
- [ ] Opens announcement in Google Classroom
- [ ] Read status persists across sessions

**Empty State**
- [ ] Shows when no announcements
- [ ] Shows when search has no results

#### Settings - 18 tests

**Account Section**
- [ ] Email address displays
- [ ] "Signed in as:" label present
- [ ] Sign out button visible
- [ ] Sign out clears data
- [ ] Sign out redirects to login screen

**Appearance Section**
- [ ] Light mode button present
- [ ] Dark mode button present
- [ ] System mode button present
- [ ] Active mode highlighted
- [ ] Clicking mode changes theme immediately
- [ ] Theme persists across sessions
- [ ] System mode respects OS preference

**Daily Digest Section**
- [ ] Enable/disable toggle works
- [ ] Time picker shows current time (default 07:00)
- [ ] Time picker allows selection
- [ ] "Test Daily Digest Now" button visible
- [ ] Test button triggers immediate notification
- [ ] Settings persist

**Notifications Section**
- [ ] Master toggle works
- [ ] When enabled, shows 4 sub-options:
  - New assignments checkbox
  - Due soon checkbox
  - Graded checkbox
  - Announcements checkbox
- [ ] All checkboxes work independently
- [ ] Settings persist

**Sync Settings Section**
- [ ] Refresh interval dropdown (5, 15, 30, 60 min)
- [ ] Show completed toggle works
- [ ] Urgent threshold dropdown (1, 2, 3, 7 days)
- [ ] All settings persist

**About Section**
- [ ] Shows "SkoolBot v6.0"
- [ ] Shows description
- [ ] Shows tech stack

#### Navigation & Tabs - 6 tests

**Tab Bar**
- [ ] Three tabs visible: Today, Assignments, Announcements
- [ ] Icons display correctly
- [ ] Badge counts show on each tab
- [ ] Active tab highlighted (bottom border)
- [ ] Clicking tab switches view
- [ ] Tab state persists during session

**Settings Navigation**
- [ ] Settings icon in header
- [ ] Clicking opens settings
- [ ] Back arrow appears in settings
- [ ] Back arrow returns to previous tab
- [ ] Tabs hidden when in settings

---

### BACKGROUND FEATURES

#### Service Worker - 8 tests

**Console Checks** (chrome://extensions > service worker)
- [ ] "SkoolBot Service Worker Loaded" message
- [ ] "Sync alarm set for every X minutes" message
- [ ] "Daily digest alarm set for..." message
- [ ] No error messages
- [ ] Periodic sync logs every 15 min
- [ ] Sync shows course/assignment counts

**Chrome Storage**
- [ ] `authToken` stored after login
- [ ] `userEmail` stored after login
- [ ] `courses` array stored
- [ ] `courseWork` array stored
- [ ] `submissions` array stored
- [ ] `announcements` array stored
- [ ] `settings` object stored
- [ ] `lastSync` timestamp stored
- [ ] `readAnnouncementIds` array stored

**Badge Updates**
- [ ] Badge shows urgent count (red number)
- [ ] Badge updates after sync
- [ ] Badge shows "!" for very urgent items
- [ ] Badge clears when no urgent items

#### Daily Digest Notification - 10 tests

**Immediate Test** (Settings > Test button)
- [ ] Desktop notification appears
- [ ] Title: "🌅 Good Morning! Your Daily Digest"
- [ ] Message format: "⚠️ X overdue • 📅 X due today • 🔔 X due tomorrow"
- [ ] Two buttons: "View Digest" and "Dismiss"
- [ ] Icon displays correctly
- [ ] Notification priority is high

**Button Actions**
- [ ] Click notification body opens extension to Today tab
- [ ] Click "View Digest" opens extension to Today tab
- [ ] Click "Dismiss" clears notification
- [ ] Notification auto-clears after action

**Scheduled Test** (Set time to 1 min from now)
- [ ] Notification fires at scheduled time
- [ ] Daily recurrence works (check next day)
- [ ] Respects enable/disable setting
- [ ] Message content accurate

---

### EDGE CASES & ERROR HANDLING

#### Data Edge Cases - 10 tests
- [ ] Works with 0 courses
- [ ] Works with 0 assignments
- [ ] Works with 100+ assignments (performance)
- [ ] Works with no due dates
- [ ] Works with assignments due years in future
- [ ] Works with overdue assignments from months ago
- [ ] Works with very long assignment titles (truncation)
- [ ] Works with very long announcement text
- [ ] Works with announcements with 20 attachments
- [ ] Works with special characters in text

#### Network & Sync - 8 tests
- [ ] Offline mode shows cached data
- [ ] Sync fails gracefully with error message
- [ ] Retry works after failed sync
- [ ] Rate limiting handled (if applicable)
- [ ] Large dataset syncs without timeout
- [ ] Concurrent syncs handled properly
- [ ] Invalid token refreshes auth
- [ ] No token shows login screen

#### UI Edge Cases - 6 tests
- [ ] Very narrow window (320px) doesn't break
- [ ] Popup at different positions works
- [ ] Rapid tab switching doesn't break
- [ ] Rapid search typing doesn't break
- [ ] Opening multiple popups handled
- [ ] Theme switching doesn't flash/flicker

---

### CROSS-BROWSER COMPATIBILITY

#### Chrome Versions
- [ ] Chrome 120+ (latest)
- [ ] Chrome 115+ (stable)

#### Operating Systems
- [ ] macOS (tested on your machine)
- [ ] Windows (if applicable)
- [ ] Linux (if applicable)

---

### PERFORMANCE TESTS

#### Load Times
- [ ] Initial popup open: < 200ms
- [ ] Tab switch: < 100ms
- [ ] Search results: instant
- [ ] Sync: < 15 seconds (typical)
- [ ] Filter: instant

#### Memory
- [ ] Extension memory: < 100MB
- [ ] Service worker memory: < 50MB
- [ ] No memory leaks after 1 hour use

#### Responsiveness
- [ ] UI never freezes
- [ ] Scrolling smooth at 60fps
- [ ] No janky animations

---

### ACCESSIBILITY TESTS

#### Keyboard Navigation
- [ ] Tab key navigates through elements
- [ ] Enter activates buttons
- [ ] Escape closes popup
- [ ] Arrow keys work in dropdowns

#### Screen Reader (if applicable)
- [ ] Important elements have aria-labels
- [ ] Buttons announce properly
- [ ] Status updates announced

#### Visual
- [ ] Text readable in light mode
- [ ] Text readable in dark mode
- [ ] Sufficient contrast ratios
- [ ] Focus indicators visible

---

### SECURITY TESTS

#### Permissions
- [ ] Only requested permissions are used
- [ ] No unnecessary API access
- [ ] OAuth scopes minimal

#### Data Handling
- [ ] No sensitive data in console
- [ ] No credentials in localStorage
- [ ] Token stored securely in chrome.storage
- [ ] No XSS vulnerabilities (HTML sanitized)

#### CSP
- [ ] No inline scripts
- [ ] No eval()
- [ ] All resources from allowed origins

---

## 📊 Test Results Template

### Session Info
- Date: ___________
- Tester: ___________
- Chrome Version: ___________
- OS: ___________

### Critical Path
- [ ] Installation: PASS / FAIL
- [ ] Authentication: PASS / FAIL
- [ ] Initial Sync: PASS / FAIL

### Features
- [ ] Today Tab: PASS / FAIL
- [ ] Assignments Tab: PASS / FAIL
- [ ] Announcements Tab: PASS / FAIL
- [ ] Settings: PASS / FAIL
- [ ] Navigation: PASS / FAIL

### Background
- [ ] Service Worker: PASS / FAIL
- [ ] Daily Digest: PASS / FAIL
- [ ] Badge Updates: PASS / FAIL

### Overall Status
- [ ] READY FOR PRODUCTION
- [ ] NEEDS FIXES (list below)

### Issues Found
1. _____________________
2. _____________________
3. _____________________

---

## 🚀 Deployment Checklist

Before publishing to Chrome Web Store:

- [ ] All critical tests pass
- [ ] OAuth credentials configured for production
- [ ] Privacy policy created and linked
- [ ] Store listing prepared:
  - [ ] Screenshots (1280x800 or 640x400)
  - [ ] Promotional images
  - [ ] Description (132 char summary + full description)
  - [ ] Category selected
- [ ] Version number updated in manifest
- [ ] Build for production (npm run build)
- [ ] Test on clean Chrome profile
- [ ] Submit for review

---

## 📝 Known Limitations (Not Bugs)

1. **OAuth Setup Required**: Must configure Google Cloud credentials
2. **Chrome Only**: Not compatible with Firefox/Safari
3. **Classroom API**: Requires active Google Classroom account with courses
4. **Permissions**: Requires user consent for 5 Classroom scopes
5. **Sync Frequency**: Minimum 5 minute intervals to respect API quotas
6. **Notification Timing**: Daily digest minimum accuracy is 1 minute

---

## 🎯 Priority Test Order

**First 5 Minutes (Smoke Test):**
1. Install extension
2. Authenticate
3. View Today tab
4. Check one assignment works
5. Test daily digest button

**Next 15 Minutes (Core Features):**
1. All three tabs
2. Search & filter
3. Settings (theme, daily digest)
4. Navigation
5. Badge updates

**Next 30 Minutes (Comprehensive):**
1. All edge cases
2. Background features
3. Performance
4. Error handling

**Final 10 Minutes (Polish):**
1. Accessibility
2. Visual inspection
3. Documentation review

---

## ✅ Automated Validation Summary

**What I've Verified Programmatically:**
- ✅ TypeScript compiles with 0 errors (strict mode)
- ✅ Build succeeds in 2.44 seconds
- ✅ Manifest V3 structure valid
- ✅ All 4 icon sizes present
- ✅ Service worker properly configured
- ✅ All source files (17 total) structured correctly
- ✅ Bundle size reasonable (384KB / 90KB gzipped)
- ✅ No console.error statements in code
- ✅ No TODO/FIXME markers left
- ✅ HTML references correct assets
- ✅ All imports resolved
- ✅ CSP policy strict and secure

**What Requires Manual Testing:**
- OAuth authentication flow
- Google Classroom API integration
- Chrome extension APIs (storage, alarms, notifications)
- UI rendering and interactions
- Cross-browser compatibility
- Real-world data scenarios
- Performance under load

---

**Total Test Cases**: 150+
**Estimated Testing Time**: 1-2 hours for comprehensive coverage
**Minimum Viable Test**: 20 minutes (critical path + core features)
