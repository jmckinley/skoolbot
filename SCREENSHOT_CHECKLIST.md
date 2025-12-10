# Quick Start: Screenshot Capture Checklist

## ✅ Pre-flight Check (Already Done!)
- [x] Extension built (`dist/` folder exists)
- [x] Mock data files present (`src/mocks/`)
- [x] Components ready (DailyDigest, ToDo, Assignments, Grades, Settings)
- [x] Window size configured (600x700)

## 📋 Quick Setup Steps

### 1. Load Extension in Chrome (5 min)
```bash
# Open Chrome and go to:
chrome://extensions

# Then:
1. Enable "Developer mode" (toggle in top right)
2. Click "Load unpacked"
3. Select: /Users/johnmckinley/newskoolbot/dist
4. Pin the extension to your toolbar (puzzle icon → pin SkoolBot)
```

### 2. Enable Mock Data (1 min)
```
1. Click SkoolBot extension icon
2. You'll see login screen (or existing data)
3. Go to Settings tab (gear icon)
4. Scroll to "Developer Tools" section (yellow box)
5. Toggle "Mock Data Mode" ON
6. Extension will reload with test data
```

### 3. Set Browser Window Size (1 min)
```
Option A - DevTools Device Mode:
1. Open extension popup
2. Press F12 (DevTools)
3. Click device toolbar icon (Ctrl+Shift+M / Cmd+Shift+M)
4. Select "Responsive"
5. Set dimensions: 600 × 700

Option B - Just use the popup as-is:
The popup is already sized at 600×700, perfect for screenshots!
```

## 📸 Screenshot Capture Order

### Screenshot 1: Daily Digest ⭐ (MOST IMPORTANT)
**File:** `screenshots/01-daily-digest.png`

**Setup:**
1. Click extension icon
2. Go to "Today" tab (should be default)
3. Should show:
   - ✅ Good morning/afternoon greeting with date
   - ✅ 3 stat badges (Overdue, Today, Tomorrow) with numbers
   - ✅ Mix of assignments and tasks
   - ✅ Color-coded sections
   - ✅ "Recently Graded" section
   - ✅ "Today's Announcements"

**Capture:**
- Full popup window (600×700)
- Make sure it's centered and clean
- This is your HERO SHOT - make it count!

---

### Screenshot 2: To-Do Manager
**File:** `screenshots/02-todo-manager.png`

**Setup:**
1. Go to "To-Do" tab
2. Should show:
   - ✅ Stats at top (Total, Today, Overdue, Done)
   - ✅ Filter/group selector
   - ✅ Task list with checkboxes
   - ✅ Different priority flags (🚩 red/yellow/gray)
   - ✅ Due date indicators
   - ✅ "Add task" button at top

**Optional:** Click one of the stat badges to show filtering

---

### Screenshot 3: Assignments Dashboard
**File:** `screenshots/03-assignments.png`

**Setup:**
1. Go to "H/W" tab
2. Should show:
   - ✅ Stat cards at top (urgent, overdue, due today, etc.)
   - ✅ List of assignments
   - ✅ Different course colors/badges
   - ✅ Due dates and status indicators

**Optional:** Click a course filter to show that feature

---

### Screenshot 4: Grades View
**File:** `screenshots/04-grades.png`

**Setup:**
1. Go to "Grades" tab
2. Should show:
   - ✅ Overall statistics at top
   - ✅ Courses with grades
   - ✅ Color-coded percentages (green/yellow/red)
   - ✅ Clean grade cards

**Optional:** Expand one course to show individual grades

---

### Screenshot 5: Settings & Features
**File:** `screenshots/05-settings.png`

**Setup:**
1. Go to Settings (gear icon)
2. Scroll to show:
   - ✅ Dark/light/system mode toggle
   - ✅ Notification settings
   - ✅ Daily digest settings
   - ✅ Data management (export/import)

**Capture:** Settings page showing configurability

---

## 🎯 Screenshot Capture Methods

### Method 1: Chrome Built-in (Easiest)
```
1. Open extension popup
2. Right-click anywhere on popup
3. Select "Capture screenshot" or "Inspect"
4. If Inspect: Right-click element → Capture node screenshot
5. Or: DevTools → ⋮ menu → Capture screenshot
```

### Method 2: macOS Screenshot (Quick)
```
1. Open extension popup
2. Position it centered on screen
3. Press: Cmd + Shift + 4
4. Drag to select popup area
5. Screenshot saved to Desktop
```

### Method 3: Windows Screenshot (Quick)
```
1. Open extension popup
2. Position it centered on screen
3. Press: Win + Shift + S
4. Select area
5. Screenshot copied to clipboard (paste to save)
```

## ✅ Quality Checklist

Before saving each screenshot:
- [ ] Popup is fully visible (no cut-off edges)
- [ ] No browser chrome visible (just the extension popup)
- [ ] Content is clear and readable
- [ ] Mock data is showing (not empty states)
- [ ] Light mode enabled (recommended for store)
- [ ] No personal information visible
- [ ] Image dimensions close to 1280×800 (Chrome Web Store prefers this)

## 📁 Save Location

Create screenshots folder and save there:
```bash
mkdir -p /Users/johnmckinley/newskoolbot/screenshots
```

## 🚀 After Screenshots

Once you have all 5 screenshots:
1. Review them - make sure they look professional
2. Optional: Resize to 1280×800 if needed (see SCREENSHOT_GUIDE.md)
3. Optional: Optimize file size (see SCREENSHOT_GUIDE.md)
4. Ready to upload to Chrome Web Store!

## 💡 Quick Tips

✅ **DO:**
- Use light mode (clearer on store page)
- Show variety (different courses, priorities, dates)
- Make sure mock data is populated
- Center popup in screen for clean capture

❌ **DON'T:**
- Include browser UI/chrome
- Show empty states
- Use blurry images
- Show error states

## Need Help?

If you run into issues:
1. Make sure Dev Mode switch is ON in Settings
2. Try reloading extension (chrome://extensions → reload)
3. Check browser console for errors (F12)
4. Verify mock data files exist: `ls src/mocks/`

---

**Time estimate:** 15-20 minutes total for all 5 screenshots

Good luck! 🎉
