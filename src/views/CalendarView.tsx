import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval,
  isSameDay, isSameMonth, isToday, addMonths, subMonths,
  startOfWeek, endOfWeek, parseISO,
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function CalendarView() {
  const { tasks, projects, openTaskDetail, toggleCommandPalette } = useStore();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
  const days = eachDayOfInterval({ start: calStart, end: calEnd });

  const getTasksForDate = (date: Date) =>
    tasks.filter((t) => isSameDay(parseISO(t.dueDate), date));

  const selectedTasks = selectedDate ? getTasksForDate(selectedDate) : [];

  const getProjectColor = (pid: string) => projects.find((p) => p.id === pid)?.color ?? 'var(--text-tertiary)';

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ maxWidth: '900px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 className="text-h1" style={{ color: 'var(--text-primary)' }}>Calendar</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            className="btn-secondary" style={{ padding: '6px 8px' }}
          >
            <ChevronLeft size={18} />
          </button>
          <span style={{
            fontFamily: 'var(--font-display)', fontSize: '16px', fontWeight: 600,
            color: 'var(--text-primary)', minWidth: '140px', textAlign: 'center',
          }}>
            {format(currentMonth, 'MMMM yyyy')}
          </span>
          <button
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            className="btn-secondary" style={{ padding: '6px 8px' }}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '20px', flexDirection: window.innerWidth < 768 ? 'column' : 'row' }}>
        {/* Calendar grid */}
        <div className="card" style={{ flex: 1, padding: '16px' }}>
          {/* Day headers */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px', marginBottom: '8px' }}>
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} style={{
                textAlign: 'center', fontSize: '11px', fontWeight: 600,
                color: 'var(--text-tertiary)', padding: '4px 0',
                textTransform: 'uppercase', letterSpacing: '0.08em',
              }}>
                {d}
              </div>
            ))}
          </div>

          {/* Day cells */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px' }}>
            {days.map((day) => {
              const dayTasks = getTasksForDate(day);
              const inMonth = isSameMonth(day, currentMonth);
              const today = isToday(day);
              const selected = selectedDate && isSameDay(day, selectedDate);

              return (
                <button
                  key={day.toISOString()}
                  onClick={() => setSelectedDate(day)}
                  style={{
                    aspectRatio: '1',
                    display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center', gap: '3px',
                    borderRadius: 'var(--radius-md)',
                    border: selected ? '2px solid var(--accent)' : '2px solid transparent',
                    background: today ? 'var(--accent-soft)' : 'transparent',
                    cursor: 'pointer',
                    opacity: inMonth ? 1 : 0.3,
                    transition: 'all 0.15s ease',
                    padding: '4px',
                  }}
                  onMouseEnter={(e) => {
                    if (!selected) e.currentTarget.style.background = 'var(--bg-tertiary)';
                  }}
                  onMouseLeave={(e) => {
                    if (!selected && !today) e.currentTarget.style.background = 'transparent';
                    else if (today && !selected) e.currentTarget.style.background = 'var(--accent-soft)';
                  }}
                >
                  <span style={{
                    fontSize: '13px', fontWeight: today ? 700 : 500,
                    color: today ? 'var(--accent)' : 'var(--text-primary)',
                  }}>
                    {format(day, 'd')}
                  </span>
                  {dayTasks.length > 0 && (
                    <div style={{ display: 'flex', gap: '2px' }}>
                      {dayTasks.slice(0, 3).map((t) => (
                        <div key={t.id} style={{
                          width: 5, height: 5, borderRadius: '50%',
                          background: t.status === 'done' ? 'var(--success)' : getProjectColor(t.projectId),
                        }} />
                      ))}
                      {dayTasks.length > 3 && (
                        <span style={{ fontSize: '8px', color: 'var(--text-tertiary)', lineHeight: 1 }}>+</span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected day panel */}
        <div style={{ width: window.innerWidth < 768 ? '100%' : '280px', flexShrink: 0 }}>
          <div className="card" style={{ padding: '16px' }}>
            <h3 style={{
              fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)',
              textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '12px',
            }}>
              {selectedDate ? format(selectedDate, 'EEEE, MMM d') : 'Select a date'}
            </h3>
            {selectedDate && selectedTasks.length === 0 && (
              <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text-tertiary)', fontSize: '13px' }}>
                <p style={{ marginBottom: '8px' }}>No tasks on this day</p>
                <button onClick={toggleCommandPalette} className="btn-secondary" style={{ fontSize: '12px' }}>
                  + Add task
                </button>
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {selectedTasks.map((task) => (
                <button
                  key={task.id}
                  onClick={() => openTaskDetail(task.id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '10px',
                    padding: '10px', borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-primary)', border: '1px solid var(--border)',
                    cursor: 'pointer', width: '100%', textAlign: 'left',
                    transition: 'border-color 0.15s ease',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--accent)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; }}
                >
                  <div style={{
                    width: 8, height: 8, borderRadius: '50%',
                    background: task.status === 'done' ? 'var(--success)' : getProjectColor(task.projectId),
                    flexShrink: 0,
                  }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)',
                      textDecoration: task.status === 'done' ? 'line-through' : 'none',
                      opacity: task.status === 'done' ? 0.6 : 1,
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    }}>
                      {task.title}
                    </div>
                  </div>
                  <span className={`badge badge-${task.priority}`} style={{ fontSize: '10px' }}>
                    {task.priority}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
