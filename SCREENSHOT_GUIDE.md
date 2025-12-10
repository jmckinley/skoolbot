# SkoolBot Screenshot Guide

## Setup First

1. **Load the extension in Chrome**
   ```
   chrome://extensions → Load unpacked → select dist/ folder
   ```

2. **Set window size for consistent screenshots**
   - Open Chrome DevTools (F12)
   - Click "Toggle device toolbar" (Ctrl+Shift+M)
   - Set dimensions: 1280×800
   - Or use: Responsive → 1280×800

3. **Enable mock data** (for nice test data)
   - Open extension → Settings
   - Enable "Mock Data Mode"
   - Reload extension

## Screenshot 1: Daily Digest (Hero Shot)
**This is your main screenshot - make it count!**

**Setup:**
- Open extension
- Go to "Today" tab
- Should show:
  - Good morning greeting
  - Badge counts (overdue, today, tomorrow)
  - Mix of assignments and tasks
  - Color-coded sections

**Capture:**
- Click extension icon to open popup
- Take screenshot of full popup window
- Should show: header, badges, assignment cards

**Save as:** `01-daily-digest.png`

---

## Screenshot 2: To-Do Manager
**Show off the new task management features**

**Setup:**
- Go to "To-Do" tab
- Make sure there are tasks visible
- Show mix of priorities (high/medium/low)
- Have some tasks with due dates

**Should show:**
- Task list with checkboxes
- Different priority flags (red/yellow/gray)
- Due date indicators
- Filter/group options at top
- Quick add task button

**Capture:** Full popup window

**Save as:** `02-todo-manager.png`

---

## Screenshot 3: Assignments Dashboard
**Show the comprehensive assignment view**

**Setup:**
- Go to "H/W" (Assignments) tab
- Should show:
  - Stat cards at top (urgent, overdue, due today, etc.)
  - List of assignments below
  - Different course colors/badges

**Optional:** Click one of the stat badges to show filtering in action

**Capture:** Full popup window

**Save as:** `03-assignments.png`

---

## Screenshot 4: Grades View
**Demonstrate grade tracking**

**Setup:**
- Go to "Grades" tab
- Should show:
  - Overall statistics at top
  - Courses with grades
  - Color-coded percentages (green for good, etc.)
  - Expandable course sections

**Capture:** Full popup window

**Save as:** `04-grades.png`

---

## Screenshot 5: Settings & Features
**Show the configurability**

**Setup:**
- Go to Settings (gear icon)
- Scroll to show:
  - Dark/light/system mode toggle
  - Notification settings
  - Data management (export/import)

**Capture:** Settings page

**Save as:** `05-settings.png`

---

## Alternative: Add Task Form
**Optional - shows the improved task creation**

**Setup:**
- Go to To-Do tab
- Click "Add task"
- Fill in form partially to show features:
  - Title: "Study for Math exam"
  - Course: "Math 101"
  - Due date: Click "Tomorrow" button (show it highlighted)
  - Priority: Click "High" (show it highlighted)

**Capture:** Form expanded

**Save as:** `06-add-task.png` (optional 6th screenshot)

---

## Taking the Screenshots

### Option A: Manual (Recommended)

1. **Open extension** in Chrome
2. **Position popup** in center of screen
3. **Use browser screenshot**:
   - Chrome: Right-click → "Capture screenshot"
   - Or press: Print Screen / Cmd+Shift+4 (Mac)
4. **Crop** to just the popup window (no browser chrome)

### Option B: Chrome DevTools

1. **Open DevTools** (F12)
2. **Set device dimensions**: 1280×800
3. **Open extension** in that viewport
4. **Capture**: DevTools → ⋮ menu → "Capture screenshot"

### Option C: Extension Screenshot Tool

1. Install "GoFullPage" or "Awesome Screenshot"
2. Open your extension
3. Use screenshot tool to capture popup
4. Crop to desired size

---

## Tips for Great Screenshots

✅ **DO:**
- Use mock data (makes it look full and realistic)
- Show variety (different courses, priorities, dates)
- Keep UI clean (no weird scrollbar positions)
- Show features in action (selected filters, expanded menus)
- Use light mode (easier to see on store page)

❌ **DON'T:**
- Show personal information (use mock data)
- Have empty states (boring!)
- Include browser UI/chrome
- Use blurry or pixelated images
- Show error states

---

## After Capturing

### Verify Dimensions
```bash
# Check image dimensions
file *.png

# Should show: 1280 x 800 or similar
```

### Optional: Resize if needed
```bash
# Install imagemagick (if not installed)
brew install imagemagick

# Resize to 1280x800
for img in *.png; do
  convert "$img" -resize 1280x800 -background white -gravity center -extent 1280x800 "resized-$img"
done
```

### Optimize File Size
```bash
# Reduce file size (optional)
for img in *.png; do
  pngquant --quality=85-95 "$img" --output "optimized-$img"
done
```

---

## Quick Checklist

Before submitting:
- [ ] All screenshots are 1280×800
- [ ] PNG or JPG format
- [ ] Show different features
- [ ] No personal data visible
- [ ] Clean, professional look
- [ ] Light mode (recommended)
- [ ] Mock data enabled
- [ ] 3-5 screenshots total

---

## Naming Convention

When uploading to Chrome Web Store, they'll be shown in order:
1. `01-daily-digest.png` ← Hero shot (most important!)
2. `02-todo-manager.png`
3. `03-assignments.png`
4. `04-grades.png`
5. `05-settings.png`

Save to: `/Users/johnmckinley/newskoolbot/screenshots/`
