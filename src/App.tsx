import { useEffect, Suspense, lazy } from 'react';
import { useStore } from './store/useStore';
import Sidebar from './components/Sidebar';
import MobileNav from './components/MobileNav';
import TaskDetail from './components/TaskDetail';
import CommandPalette from './components/CommandPalette';

// Lazy load views for better performance
const Dashboard = lazy(() => import('./views/Dashboard'));
const BoardView = lazy(() => import('./views/BoardView'));
const CalendarView = lazy(() => import('./views/CalendarView'));
const GoalsView = lazy(() => import('./views/GoalsView'));
const AnalyticsView = lazy(() => import('./views/AnalyticsView'));
const PomodoroView = lazy(() => import('./views/PomodoroView'));

export default function App() {
  const { currentView, darkMode, sidebarCollapsed, taskDetailOpen, commandPaletteOpen, toggleCommandPalette } = useStore();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        toggleCommandPalette();
      }
      if (e.key === 'Escape' && commandPaletteOpen) {
        toggleCommandPalette();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [commandPaletteOpen, toggleCommandPalette]);

  const renderView = () => {
    switch (currentView) {
      case 'dashboard': return <Dashboard />;
      case 'board': return <BoardView />;
      case 'calendar': return <CalendarView />;
      case 'goals': return <GoalsView />;
      case 'analytics': return <AnalyticsView />;
      case 'pomodoro': return <PomodoroView />;
      default: return <Dashboard />;
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <Sidebar />
      <main
        style={{
          flex: 1,
          marginLeft: window.innerWidth >= 768 ? (sidebarCollapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)') : 0,
          padding: '24px',
          paddingBottom: window.innerWidth < 768 ? '80px' : '24px',
          transition: 'margin-left 0.3s ease',
          maxWidth: '100%',
          overflow: 'hidden',
        }}
      >
        <Suspense fallback={
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-tertiary)' }}>
            Loading view...
          </div>
        }>
          {renderView()}
        </Suspense>
      </main>
      <MobileNav />
      {taskDetailOpen && <TaskDetail />}
      {commandPaletteOpen && <CommandPalette />}
    </div>
  );
}
