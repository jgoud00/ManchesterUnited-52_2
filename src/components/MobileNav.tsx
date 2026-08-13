import { useStore } from '../store/useStore';
import type { ViewType } from '../types';
import { LayoutDashboard, Columns3, Calendar, Target, BarChart3, Timer } from 'lucide-react';

const navItems: { view: ViewType; label: string; icon: React.ReactNode }[] = [
  { view: 'dashboard', label: 'Home', icon: <LayoutDashboard size={20} /> },
  { view: 'board', label: 'Board', icon: <Columns3 size={20} /> },
  { view: 'calendar', label: 'Calendar', icon: <Calendar size={20} /> },
  { view: 'analytics', label: 'Stats', icon: <BarChart3 size={20} /> },
  { view: 'pomodoro', label: 'Focus', icon: <Timer size={20} /> },
];

export default function MobileNav() {
  const { currentView, setCurrentView } = useStore();

  return (
    <>
      <nav
        className="mobile-nav"
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          background: 'var(--bg-secondary)',
          borderTop: '1px solid var(--border)',
          display: 'none',
          justifyContent: 'space-around',
          alignItems: 'center',
          padding: '8px 0',
          paddingBottom: 'env(safe-area-inset-bottom, 8px)',
          zIndex: 50,
        }}
      >
        {navItems.map((item) => {
          const active = currentView === item.view;
          return (
            <button
              key={item.view}
              onClick={() => setCurrentView(item.view)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '2px',
                padding: '6px 12px',
                border: 'none',
                borderRadius: 'var(--radius-md)',
                background: active ? 'var(--accent-soft)' : 'transparent',
                color: active ? 'var(--accent)' : 'var(--text-tertiary)',
                cursor: 'pointer',
                fontSize: '10px',
                fontFamily: 'var(--font-body)',
                fontWeight: active ? 600 : 500,
                transition: 'all 0.15s ease',
              }}
            >
              {item.icon}
              {item.label}
            </button>
          );
        })}
      </nav>
      <style>{`
        @media (max-width: 767px) {
          .mobile-nav { display: flex !important; }
        }
      `}</style>
    </>
  );
}
