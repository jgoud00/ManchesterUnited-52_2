import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/useStore';
import type { Priority, TaskStatus } from '../types';
import { X, Trash2, Calendar, Flag, FolderOpen, Plus, Check } from 'lucide-react';

export default function TaskDetail() {
  const { tasks, projects, selectedTaskId, taskDetailOpen, closeTaskDetail, updateTask, deleteTask, moveTask, toggleSubtask, addSubtask } = useStore();
  const task = tasks.find((t) => t.id === selectedTaskId);
  const [newSubtask, setNewSubtask] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');

  useEffect(() => {
    if (task) {
      setEditTitle(task.title);
      setEditDesc(task.description);
    }
  }, [task]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeTaskDetail();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [closeTaskDetail]);

  if (!task) return null;

  const project = projects.find((p) => p.id === task.projectId);

  const handleSave = () => {
    updateTask(task.id, { title: editTitle, description: editDesc });
  };

  const handleDelete = () => {
    deleteTask(task.id);
    closeTaskDetail();
  };

  const handleAddSubtask = () => {
    if (newSubtask.trim()) {
      addSubtask(task.id, newSubtask.trim());
      setNewSubtask('');
    }
  };

  const priorityColors: Record<Priority, string> = {
    low: 'var(--priority-low)',
    medium: 'var(--priority-medium)',
    high: 'var(--priority-high)',
  };

  return (
    <AnimatePresence>
      {taskDetailOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeTaskDetail}
            style={{
              position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)',
              zIndex: 50, backdropFilter: 'blur(2px)',
            }}
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            style={{
              position: 'fixed', top: 0, right: 0, bottom: 0,
              width: '100%', maxWidth: '480px',
              background: 'var(--bg-secondary)',
              borderLeft: '1px solid var(--border)',
              zIndex: 51, overflow: 'auto',
              padding: '24px',
              display: 'flex', flexDirection: 'column', gap: '20px',
            }}
          >
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: project?.color ?? 'var(--text-tertiary)' }} />
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{project?.name ?? 'No project'}</span>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={handleDelete} style={{
                  background: 'none', border: 'none', color: 'var(--priority-high)',
                  cursor: 'pointer', padding: '4px',
                }}>
                  <Trash2 size={18} />
                </button>
                <button onClick={() => { handleSave(); closeTaskDetail(); }} style={{
                  background: 'none', border: 'none', color: 'var(--text-secondary)',
                  cursor: 'pointer', padding: '4px',
                }}>
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Title */}
            <input
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onBlur={handleSave}
              style={{
                fontSize: '20px', fontFamily: 'var(--font-display)', fontWeight: 600,
                color: 'var(--text-primary)', background: 'none', border: 'none',
                outline: 'none', width: '100%',
                textDecoration: task.status === 'done' ? 'line-through' : 'none',
                opacity: task.status === 'done' ? 0.6 : 1,
              }}
            />

            {/* Description */}
            <textarea
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              onBlur={handleSave}
              placeholder="Add a description..."
              rows={3}
              style={{
                fontSize: '14px', color: 'var(--text-secondary)', background: 'var(--bg-primary)',
                border: '1px solid var(--border)', borderRadius: 'var(--radius-md)',
                padding: '12px', outline: 'none', resize: 'vertical',
                fontFamily: 'var(--font-body)',
              }}
            />

            {/* Meta */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {/* Status */}
              <select
                value={task.status}
                onChange={(e) => moveTask(task.id, e.target.value as TaskStatus)}
                style={{
                  padding: '6px 12px', borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border)', background: 'var(--bg-primary)',
                  color: 'var(--text-primary)', fontSize: '13px', fontFamily: 'var(--font-body)',
                  cursor: 'pointer',
                }}
              >
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="done">Done</option>
              </select>

              {/* Priority */}
              <select
                value={task.priority}
                onChange={(e) => updateTask(task.id, { priority: e.target.value as Priority })}
                style={{
                  padding: '6px 12px', borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border)', background: 'var(--bg-primary)',
                  color: priorityColors[task.priority], fontSize: '13px', fontFamily: 'var(--font-body)',
                  cursor: 'pointer',
                }}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>

              {/* Due date */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Calendar size={14} style={{ color: 'var(--text-tertiary)' }} />
                <input
                  type="date"
                  value={task.dueDate}
                  onChange={(e) => updateTask(task.id, { dueDate: e.target.value })}
                  style={{
                    padding: '6px 8px', borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border)', background: 'var(--bg-primary)',
                    color: 'var(--text-primary)', fontSize: '13px', fontFamily: 'var(--font-body)',
                    cursor: 'pointer',
                  }}
                />
              </div>

              {/* Project */}
              <select
                value={task.projectId}
                onChange={(e) => updateTask(task.id, { projectId: e.target.value })}
                style={{
                  padding: '6px 12px', borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border)', background: 'var(--bg-primary)',
                  color: 'var(--text-primary)', fontSize: '13px', fontFamily: 'var(--font-body)',
                  cursor: 'pointer',
                }}
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            {/* Subtasks */}
            <div>
              <h4 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Subtasks ({task.subtasks.filter((s) => s.completed).length}/{task.subtasks.length})
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {task.subtasks.map((st) => (
                  <button
                    key={st.id}
                    onClick={() => toggleSubtask(task.id, st.id)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '10px',
                      padding: '8px 10px', borderRadius: 'var(--radius-sm)',
                      background: 'var(--bg-primary)', border: '1px solid var(--border)',
                      cursor: 'pointer', width: '100%', textAlign: 'left',
                    }}
                  >
                    <div style={{
                      width: 18, height: 18, borderRadius: '4px',
                      border: st.completed ? 'none' : '2px solid var(--border)',
                      background: st.completed ? 'var(--success)' : 'transparent',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0, transition: 'all 0.2s ease',
                    }}>
                      {st.completed && <Check size={12} color="#fff" />}
                    </div>
                    <span style={{
                      fontSize: '13px', color: st.completed ? 'var(--text-tertiary)' : 'var(--text-primary)',
                      textDecoration: st.completed ? 'line-through' : 'none',
                    }}>
                      {st.title}
                    </span>
                  </button>
                ))}
                {/* Add subtask */}
                <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                  <input
                    value={newSubtask}
                    onChange={(e) => setNewSubtask(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddSubtask()}
                    placeholder="Add subtask..."
                    style={{
                      flex: 1, padding: '8px 10px', borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border)', background: 'var(--bg-primary)',
                      color: 'var(--text-primary)', fontSize: '13px', fontFamily: 'var(--font-body)',
                      outline: 'none',
                    }}
                  />
                  <button onClick={handleAddSubtask} className="btn-primary" style={{ padding: '8px 10px' }}>
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            </div>

            {/* Quick actions */}
            <div style={{ marginTop: 'auto', display: 'flex', gap: '8px' }}>
              {task.status !== 'done' && (
                <button
                  onClick={() => { moveTask(task.id, 'done'); closeTaskDetail(); }}
                  className="btn-primary"
                  style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                >
                  <Check size={16} /> Mark complete
                </button>
              )}
              {task.status === 'done' && (
                <button
                  onClick={() => { moveTask(task.id, 'todo'); }}
                  className="btn-secondary"
                  style={{ flex: 1 }}
                >
                  Reopen task
                </button>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
