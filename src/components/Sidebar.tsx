import { useStore } from '../store/useStore';
import type { ViewType } from '../types';
import {
  LayoutDashboard, Columns3, Calendar, Target, BarChart3, Timer,
  PanelLeftClose, PanelLeft, Moon, Sun, Zap
} from 'lucide-react';

const navItems: { view: ViewType; label: string; icon: React.ReactNode }[] = [
  { view: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
  { view: 'board', label: 'Board', icon: <Columns3 size={20} /> },
  { view: 'calendar', label: 'Calendar', icon: <Calendar size={20} /> },
  { view: 'goals', label: 'Goals', icon: <Target size={20} /> },
  { view: 'analytics', label: 'Analytics', icon: <BarChart3 size={20} /> },
  { view: 'pomodoro', label: 'Pomodoro', icon: <Timer size={20} /> },
];

export default function Sidebar() {
  const { currentView, setCurrentView, sidebarCollapsed, toggleSidebar, darkMode, toggleDarkMode } = useStore();

  return (
    <aside
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        bottom: 0,
        width: sidebarCollapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)',
        background: 'var(--bg-secondary)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.3s ease',
        zIndex: 40,
        overflow: 'hidden',
      }}
      className="sidebar-desktop"
    >
      {/* Logo */}
      <div style={{
        padding: sidebarCollapsed ? '20px 16px' : '20px 24px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        borderBottom: '1px solid var(--border)',
        minHeight: '68px',
      }}>
        <div style={{
          width: 36,
          height: 36,
          borderRadius: 'var(--radius-md)',
          background: 'var(--accent)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}>
          <Zap size={20} color="#fff" />
        </div>
        {!sidebarCollapsed && (
          <span style={{
            fontFamily: 'var(--font-display)',
            fontSize: '20px',
            fontWeight: 700,
            color: 'var(--text-primary)',
            whiteSpace: 'nowrap',
          }}>
            Flow
          </span>
        )}
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 8px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
        {navItems.map((item) => {
          const active = currentView === item.view;
          return (
            <button
              key={item.view}
              onClick={() => setCurrentView(item.view)}
              className="nav-item"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: sidebarCollapsed ? '10px 16px' : '10px 16px',
                borderRadius: 'var(--radius-md)',
                border: 'none',
                background: active ? 'var(--accent-soft)' : 'transparent',
                color: active ? 'var(--accent)' : 'var(--text-secondary)',
                cursor: 'pointer',
                fontFamily: 'var(--font-body)',
                fontSize: '14px',
                fontWeight: active ? 600 : 500,
                width: '100%',
                textAlign: 'left',
                justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
              }}
              title={sidebarCollapsed ? item.label : undefined}
            >
              {item.icon}
              {!sidebarCollapsed && item.label}
            </button>
          );
        })}
      </nav>

      {/* Bottom controls */}
      <div style={{
        padding: '12px 8px',
        borderTop: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        gap: '2px',
      }}>
        <button
          onClick={toggleDarkMode}
          className="nav-item"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '10px 16px',
            borderRadius: 'var(--radius-md)',
            border: 'none',
            background: 'transparent',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            fontFamily: 'var(--font-body)',
            fontSize: '14px',
            fontWeight: 500,
            width: '100%',
            justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
          }}
          title={darkMode ? 'Light mode' : 'Dark mode'}
        >
          {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          {!sidebarCollapsed && (darkMode ? 'Light mode' : 'Dark mode')}
        </button>
        <button
          onClick={toggleSidebar}
          className="nav-item"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '10px 16px',
            borderRadius: 'var(--radius-md)',
            border: 'none',
            background: 'transparent',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            fontFamily: 'var(--font-body)',
            fontSize: '14px',
            fontWeight: 500,
            width: '100%',
            justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
          }}
        >
          {sidebarCollapsed ? <PanelLeft size={20} /> : <PanelLeftClose size={20} />}
          {!sidebarCollapsed && 'Collapse'}
        </button>

        {/* User Profile */}
        <div style={{
          marginTop: '8px',
          padding: sidebarCollapsed ? '8px 0' : '8px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
          gap: '10px',
          cursor: 'pointer',
          borderRadius: 'var(--radius-md)',
        }} className="nav-item">
          <div style={{
            width: 32,
            height: 32,
            borderRadius: '50%',
            background: 'var(--accent)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'var(--font-display)',
            fontWeight: 600,
            fontSize: '14px',
            flexShrink: 0,
          }}>
            A
          </div>
          {!sidebarCollapsed && (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>Alex Rivera</span>
              <span style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>Pro Plan</span>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 767px) {
          .sidebar-desktop { display: none !important; }
        }
        .nav-item {
          transition: all 0.15s ease;
        }
        .nav-item:hover {
          background: var(--bg-tertiary) !important;
        }
      `}</style>
    </aside>
  );
}
