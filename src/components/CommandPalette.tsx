import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/useStore';
import type { ViewType, Priority } from '../types';
import { Search, Plus, LayoutDashboard, Columns3, Calendar, Target, BarChart3, Timer } from 'lucide-react';

const viewItems: { view: ViewType; label: string; icon: React.ReactNode }[] = [
  { view: 'dashboard', label: 'Go to Dashboard', icon: <LayoutDashboard size={16} /> },
  { view: 'board', label: 'Go to Board', icon: <Columns3 size={16} /> },
  { view: 'calendar', label: 'Go to Calendar', icon: <Calendar size={16} /> },
  { view: 'goals', label: 'Go to Goals', icon: <Target size={16} /> },
  { view: 'analytics', label: 'Go to Analytics', icon: <BarChart3 size={16} /> },
  { view: 'pomodoro', label: 'Go to Pomodoro', icon: <Timer size={16} /> },
];

export default function CommandPalette() {
  const { toggleCommandPalette, setCurrentView, addTask, projects, commandPaletteMode, openCommandPalette } = useStore();
  const [query, setQuery] = useState('');
  const mode = commandPaletteMode;
  const [newTitle, setNewTitle] = useState('');
  const [newProjectId, setNewProjectId] = useState(projects[0]?.id ?? '');
  const [newPriority, setNewPriority] = useState<Priority>('medium');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, [mode]);

  const filteredViews = viewItems.filter((v) =>
    v.label.toLowerCase().includes(query.toLowerCase())
  );

  const handleNavigate = (view: ViewType) => {
    setCurrentView(view);
    toggleCommandPalette();
  };

  const handleAddTask = () => {
    if (!newTitle.trim()) return;
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    addTask({
      title: newTitle.trim(),
      description: '',
      projectId: newProjectId,
      priority: newPriority,
      status: 'todo',
      dueDate: tomorrow.toISOString().split('T')[0],
      subtasks: [],
    });
    toggleCommandPalette();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={toggleCommandPalette}
        style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
          zIndex: 60, display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
          paddingTop: '20vh', backdropFilter: 'blur(4px)',
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -10 }}
          transition={{ duration: 0.15 }}
          onClick={(e) => e.stopPropagation()}
          style={{
            width: '100%', maxWidth: '520px',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
            boxShadow: '0 24px 48px var(--shadow-lg)',
          }}
        >
          {mode === 'search' ? (
            <>
              <div style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                padding: '14px 20px', borderBottom: '1px solid var(--border)',
              }}>
                <Search size={18} style={{ color: 'var(--text-tertiary)' }} />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search or navigate..."
                  style={{
                    flex: 1, background: 'none', border: 'none', outline: 'none',
                    fontSize: '15px', color: 'var(--text-primary)', fontFamily: 'var(--font-body)',
                  }}
                />
                <kbd style={{
                  background: 'var(--bg-tertiary)', padding: '2px 8px',
                  borderRadius: '4px', fontSize: '11px', color: 'var(--text-tertiary)',
                }}>
                  ESC
                </kbd>
              </div>
              <div style={{ padding: '8px', maxHeight: '300px', overflow: 'auto' }}>
                {/* Quick add */}
                <button
                  onClick={() => openCommandPalette('add')}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '12px',
                    padding: '10px 12px', borderRadius: 'var(--radius-md)',
                    border: 'none', background: 'transparent',
                    color: 'var(--accent)', cursor: 'pointer', width: '100%',
                    fontSize: '14px', fontFamily: 'var(--font-body)', fontWeight: 500,
                    textAlign: 'left',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--accent-soft)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                >
                  <Plus size={16} /> Add new task
                </button>

                {filteredViews.map((item) => (
                  <button
                    key={item.view}
                    onClick={() => handleNavigate(item.view)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '12px',
                      padding: '10px 12px', borderRadius: 'var(--radius-md)',
                      border: 'none', background: 'transparent',
                      color: 'var(--text-primary)', cursor: 'pointer', width: '100%',
                      fontSize: '14px', fontFamily: 'var(--font-body)',
                      textAlign: 'left',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-tertiary)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                  >
                    <span style={{ color: 'var(--text-tertiary)' }}>{item.icon}</span>
                    {item.label}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <h3 style={{ fontSize: '16px', fontFamily: 'var(--font-display)', fontWeight: 600, color: 'var(--text-primary)' }}>
                Quick add task
              </h3>
              <input
                ref={inputRef}
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
                placeholder="Task title..."
                style={{
                  padding: '10px 12px', borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border)', background: 'var(--bg-primary)',
                  color: 'var(--text-primary)', fontSize: '14px', fontFamily: 'var(--font-body)',
                  outline: 'none',
                }}
              />
              <div style={{ display: 'flex', gap: '8px' }}>
                <select
                  value={newProjectId}
                  onChange={(e) => setNewProjectId(e.target.value)}
                  style={{
                    flex: 1, padding: '8px 12px', borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border)', background: 'var(--bg-primary)',
                    color: 'var(--text-primary)', fontSize: '13px', fontFamily: 'var(--font-body)',
                  }}
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as Priority)}
                  style={{
                    padding: '8px 12px', borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border)', background: 'var(--bg-primary)',
                    color: 'var(--text-primary)', fontSize: '13px', fontFamily: 'var(--font-body)',
                  }}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                <button onClick={() => openCommandPalette('search')} className="btn-secondary">Cancel</button>
                <button onClick={handleAddTask} className="btn-primary">Add task</button>
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
