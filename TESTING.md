# SkoolBot v6.0 - Testing Guide

## Build Status

✅ **Build successful!**
- Total bundle size: ~272 KB (~84 KB gzipped)
- Zero TypeScript errors
- All components compiled successfully

## Before You Test

### 1. Set Up Google OAuth Credentials

You need to configure Google OAuth2 credentials for the extension to authenticate with Google Classroom:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **Google Classroom API**:
   - Go to "APIs & Services" > "Library"
   - Search for "Google Classroom API"
   - Click "Enable"
4. Create OAuth 2.0 credentials:
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth client ID"
   - Choose "Chrome Extension" as the application type
   - Add your extension ID (you'll get this after loading the extension)
   - Note down the **Client ID**
5. Update `manifest.json` with your Client ID:
   ```json
   "oauth2": {
     "client_id": "YOUR_CLIENT_ID.apps.googleusercontent.com",
     ...
   }
   ```

### 2. Load the Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable **"Developer mode"** (toggle in top right)
3. Click **"Load unpacked"**
4. Select the `/Users/johnmckinley/newskoolbot/dist` folder
5. Note the **Extension ID** shown under the extension card
6. If you haven't already, add this extension ID to your OAuth credentials in Google Cloud Console

### 3. First-Time Setup

After loading the extension, go back to `chrome://extensions/` and update the OAuth client ID:
1. Update the extension ID in your Google Cloud Console OAuth credentials
2. Click the puzzle icon in Chrome toolbar
3. Pin SkoolBot for easy access
4. Click the SkoolBot icon to open the popup

## Testing Checklist

### Authentication Flow
- [ ] Click "Sign in with Google" button
- [ ] Google OAuth consent screen appears
- [ ] Grant necessary permissions
- [ ] Extension successfully authenticates
- [ ] User email displays correctly

### Dashboard Features
- [ ] **Stats Cards**:
  - [ ] Due Today count
  - [ ] Urgent count
  - [ ] This Week count
  - [ ] Total assignments count

- [ ] **Search**:
  - [ ] Type in search box to filter assignments
  - [ ] Clear button (X) works
  - [ ] Results update in real-time

- [ ] **Course Filter**:
  - [ ] Dropdown shows all courses
  - [ ] Selecting a course filters assignments
  - [ ] "All Courses" option works

- [ ] **Sync Button**:
  - [ ] Clicking sync shows loading state
  - [ ] Data refreshes after sync
  - [ ] "Last synced" timestamp updates

- [ ] **Assignment Cards**:
  - [ ] Course name with color indicator
  - [ ] Assignment title and description
  - [ ] Due date formatting (Today, Tomorrow, etc.)
  - [ ] Status badge (Pending, Submitted, Graded, Overdue)
  - [ ] Grade display for graded assignments
  - [ ] Click card to open in Google Classroom
  - [ ] Hover effect works

- [ ] **Empty States**:
  - [ ] Shows appropriate message when no assignments
  - [ ] Shows message when search has no results

### Settings Panel
- [ ] **Navigation**:
  - [ ] Settings icon in header opens settings
  - [ ] Back arrow returns to dashboard

- [ ] **Account**:
  - [ ] Displays signed-in email
  - [ ] Sign out button works
  - [ ] Clears data on sign out

- [ ] **Appearance**:
  - [ ] Light mode button works
  - [ ] Dark mode button works
  - [ ] System mode respects OS preference
  - [ ] Theme persists across sessions

- [ ] **Notifications**:
  - [ ] Toggle notifications on/off
  - [ ] Individual notification types can be toggled
  - [ ] Settings persist

- [ ] **Sync Settings**:
  - [ ] Refresh interval dropdown works
  - [ ] Show completed assignments toggle works
  - [ ] Urgent threshold dropdown works
  - [ ] Settings persist across sessions

### Background Sync
- [ ] Extension icon badge shows urgent count
- [ ] Periodic sync runs (check console: `chrome://extensions` > Service Worker)
- [ ] Notifications appear for urgent assignments (if enabled)
- [ ] Badge updates after sync

### Edge Cases
- [ ] Works with no courses enrolled
- [ ] Works with no assignments
- [ ] Handles API errors gracefully
- [ ] Works offline (shows cached data)
- [ ] Large number of assignments (100+) renders correctly

## Known Limitations

1. **OAuth Setup Required**: You must configure Google OAuth credentials before the extension will work
2. **Demo Data**: The extension requires real Google Classroom data - there's no demo mode
3. **Teacher View**: Currently optimized for students - teacher view features are limited
4. **Calendar View**: Not yet implemented (planned for future release)

## Troubleshooting

### "Login failed" Error
- Check that OAuth credentials are configured correctly
- Ensure Google Classroom API is enabled in Cloud Console
- Verify extension ID matches OAuth credentials

### No Data Showing
- Click the sync button manually
- Check browser console for errors (`chrome://extensions` > inspect views: service worker)
- Verify you have courses/assignments in Google Classroom

### Dark Mode Not Working
- Check Settings > Appearance
- Try toggling between modes manually
- Restart Chrome if system mode isn't detected

### Badge Not Updating
- Open the extension popup to trigger a refresh
- Check service worker console for sync errors
- Verify alarm permissions in manifest

## Development Testing

To test during development with hot reload:

```bash
npm run dev
```

Then load the `dist` folder in Chrome. Changes will rebuild automatically.

## Performance Metrics

Expected performance:
- **Initial sync**: 5-15 seconds (depends on number of courses/assignments)
- **Popup open**: < 200ms
- **Search/filter**: Instant
- **Memory usage**: ~50-80 MB (typical)

## Next Steps

After successful testing:
1. Gather feedback on UX/UI
2. Add calendar view component
3. Implement export to calendar feature
4. Add keyboard shortcuts
5. Optimize API request batching
6. Add offline mode improvements
7. Prepare for Chrome Web Store submission

## Support

If you encounter issues:
1. Check browser console for errors
2. Check service worker console
3. Verify OAuth setup
4. Review this testing guide

Happy testing! 🎉
