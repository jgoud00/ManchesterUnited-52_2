# Flow — Focus Studio

A single-page, frontend-only Personal Productivity Workspace built for focused, distraction-free work.

## Features

- **Dashboard**: Get an overview of your day, track your Focus Score, and see your weekly progress.
- **Focus Score**: A dynamic metric combining task completion, daily streaks, and Pomodoro focus time.
- **Kanban Board**: Drag and drop tasks across columns with smooth physics (@dnd-kit). Sort and filter by project, priority, and due date.
- **Analytics**: Visualize your completion rate, project distribution, and priority breakdown using interactive charts (Recharts).
- **Pomodoro Timer**: A dedicated focus timer with circular progress, browser notifications, and automatic session logging.
- **Calendar**: A custom-built calendar view to see tasks plotted on their due dates.
- **Goals**: Set target-based goals and track your progress with visual progress bars.
- **Command Palette**: Press `Cmd+K` (or `Ctrl+K`) anywhere to quick-add tasks or navigate the app.
- **Offline First**: All data is persisted to `localStorage` using Zustand.

## Tech Stack

- **Framework**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS v4 + Custom Design Tokens (CSS Variables)
- **State Management**: Zustand (with Persist Middleware)
- **Charts**: Recharts
- **Drag & Drop**: @dnd-kit
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Date Parsing**: date-fns

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run the development server:**
   ```bash
   npm run dev
   ```

3. **Build for production:**
   ```bash
   npm run build
   ```

## Deployment

The application is completely frontend-only and can be deployed to any static hosting provider.

### Vercel
```bash
npx vercel --prod
```

### Netlify
```bash
npx netlify deploy --prod
```
