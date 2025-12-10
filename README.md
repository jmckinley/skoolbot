# SkoolBot v6.0 - Modern Google Classroom Assistant

A modern, feature-rich Chrome extension for Google Classroom built with React 18, TypeScript, and Tailwind CSS.

## Features

- **Real-time Assignment Dashboard** - View all assignments, materials, and announcements in one place
- **Smart Notifications** - Get notified about upcoming due dates and new assignments
- **Calendar View** - Visual timeline of all your assignments and deadlines
- **Grade Tracking** - Monitor your grades across all courses
- **Dark Mode** - System-aware dark mode support
- **Completion Tracking** - Mark assignments as done and track your progress
- **Multi-Course Support** - Manage all your classes from a single interface
- **Offline Support** - Access cached data even when offline

## Tech Stack

- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite with CRXJS plugin
- **Styling**: Tailwind CSS 3
- **State Management**: Zustand
- **UI Components**: Radix UI primitives
- **Icons**: Lucide React
- **Date Handling**: date-fns
- **Extension**: Chrome Manifest V3

## Development

### Prerequisites

- Node.js 18+
- npm 9+
- Google Chrome

### Setup

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run dev
```

3. Load extension in Chrome:
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `dist` folder

### Build

Build for production:
```bash
npm run build
```

The built extension will be in the `dist` folder.

### Type Checking

Run TypeScript type checking:
```bash
npm run lint
```

## Architecture

### Manifest V3

The extension uses Chrome's latest Manifest V3 architecture with:
- Service worker for background tasks
- Secure OAuth2 authentication
- Strict Content Security Policy
- Minimal permissions

### Project Structure

```
src/
├── api/              # Google Classroom API clients
├── background/       # Service worker and background tasks
├── components/       # React components
├── hooks/           # Custom React hooks
├── lib/             # Utility functions
├── store/           # Zustand state management
├── types/           # TypeScript type definitions
├── App.tsx          # Main application component
├── main.tsx         # React entry point
└── index.css        # Global styles
```

## Google Classroom API

The extension uses the following OAuth scopes:
- `classroom.courses.readonly` - View your courses
- `classroom.coursework.me.readonly` - View your coursework
- `classroom.student-submissions.me.readonly` - View your submissions
- `classroom.announcements.readonly` - View announcements
- `classroom.courseworkmaterials.readonly` - View course materials

## Configuration

You'll need to set up Google OAuth credentials:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable the Google Classroom API
4. Create OAuth 2.0 credentials for Chrome extension
5. Update `manifest.json` with your client ID

## License

MIT

## Credits

Built with ❤️ for students and teachers using Google Classroom
