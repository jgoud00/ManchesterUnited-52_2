import { useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';
import { format, parseISO, differenceInDays } from 'date-fns';
import { Plus, Trash2, Target, TrendingUp } from 'lucide-react';

export default function GoalsView() {
  const { goals, addGoal, updateGoal, deleteGoal, incrementGoal } = useStore();
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTarget, setNewTarget] = useState(10);
  const [newUnit, setNewUnit] = useState('tasks');
  const [newDeadline, setNewDeadline] = useState('');

  const handleAdd = () => {
    if (!newTitle.trim() || !newDeadline) return;
    addGoal({
      title: newTitle.trim(),
      targetCount: newTarget,
      currentCount: 0,
      unit: newUnit,
      deadline: newDeadline,
    });
    setNewTitle('');
    setNewTarget(10);
    setNewUnit('tasks');
    setNewDeadline('');
    setShowAdd(false);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ maxWidth: '800px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 className="text-h1" style={{ color: 'var(--text-primary)' }}>Goals</h1>
        <button onClick={() => setShowAdd(!showAdd)} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Plus size={14} /> Add goal
        </button>
      </div>

      {/* Add form */}
      {showAdd && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="card"
          style={{ marginBottom: '20px', padding: '20px' }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Goal title..."
              style={{
                padding: '10px 12px', borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border)', background: 'var(--bg-primary)',
                color: 'var(--text-primary)', fontSize: '14px', fontFamily: 'var(--font-body)',
                outline: 'none',
              }}
            />
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <input
                type="number"
                value={newTarget}
                onChange={(e) => setNewTarget(parseInt(e.target.value) || 0)}
                min={1}
                style={{
                  width: '80px', padding: '8px 12px', borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border)', background: 'var(--bg-primary)',
                  color: 'var(--text-primary)', fontSize: '13px', fontFamily: 'var(--font-body)',
                }}
              />
              <input
                value={newUnit}
                onChange={(e) => setNewUnit(e.target.value)}
                placeholder="unit"
                style={{
                  width: '100px', padding: '8px 12px', borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border)', background: 'var(--bg-primary)',
                  color: 'var(--text-primary)', fontSize: '13px', fontFamily: 'var(--font-body)',
                }}
              />
              <input
                type="date"
                value={newDeadline}
                onChange={(e) => setNewDeadline(e.target.value)}
                style={{
                  padding: '8px 12px', borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border)', background: 'var(--bg-primary)',
                  color: 'var(--text-primary)', fontSize: '13px', fontFamily: 'var(--font-body)',
                }}
              />
            </div>
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <button onClick={() => setShowAdd(false)} className="btn-secondary">Cancel</button>
              <button onClick={handleAdd} className="btn-primary">Create goal</button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Goals list */}
      {goals.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '48px 24px' }}>
          <Target size={32} style={{ color: 'var(--text-tertiary)', margin: '0 auto 12px' }} />
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '4px' }}>No goals yet</p>
          <p style={{ fontSize: '13px', color: 'var(--text-tertiary)' }}>Set a goal to track your progress</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {goals.map((goal) => {
            const pct = Math.round((goal.currentCount / goal.targetCount) * 100);
            const daysLeft = differenceInDays(parseISO(goal.deadline), new Date());
            const completed = goal.currentCount >= goal.targetCount;

            return (
              <motion.div
                key={goal.id}
                layout
                className="card stat-card"
                style={{ padding: '20px', transition: 'all 0.2s ease' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div>
                    <h3 style={{
                      fontSize: '16px', fontFamily: 'var(--font-display)', fontWeight: 600,
                      color: completed ? 'var(--success)' : 'var(--text-primary)',
                    }}>
                      {completed ? '✓ ' : ''}{goal.title}
                    </h3>
                    <p style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '2px' }}>
                      {daysLeft > 0 ? `${daysLeft} days left` : daysLeft === 0 ? 'Due today' : 'Overdue'} · Due {format(parseISO(goal.deadline), 'MMM d')}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {!completed && (
                      <button
                        onClick={() => incrementGoal(goal.id)}
                        className="btn-primary"
                        style={{ padding: '6px 12px', fontSize: '12px' }}
                      >
                        +1 {goal.unit}
                      </button>
                    )}
                    <button
                      onClick={() => deleteGoal(goal.id)}
                      style={{
                        background: 'none', border: 'none', color: 'var(--text-tertiary)',
                        cursor: 'pointer', padding: '6px',
                        transition: 'color 0.15s ease'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.color = 'var(--priority-high)'}
                      onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-tertiary)'}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{
                    flex: 1, height: 8, borderRadius: 4,
                    background: 'var(--bg-tertiary)', overflow: 'hidden',
                  }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(pct, 100)}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                      style={{
                        height: '100%', borderRadius: 4,
                        background: (completed || pct >= 80) ? 'var(--success)' : 'var(--accent)',
                        boxShadow: `0 0 8px ${(completed || pct >= 80) ? 'var(--success)' : 'var(--accent)'}`,
                      }}
                    />
                  </div>
                  <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', minWidth: '60px', textAlign: 'right' }}>
                    {goal.currentCount}/{goal.targetCount}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
