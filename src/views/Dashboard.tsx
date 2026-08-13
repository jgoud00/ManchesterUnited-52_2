import { motion, type Variants } from 'framer-motion';
import { useStore } from '../store/useStore';
import FocusScoreRing from '../components/FocusScoreRing';
import WeeklySparkline from '../components/WeeklySparkline';
import { format, isToday, isTomorrow, differenceInDays, parseISO } from 'date-fns';
import { Clock, CheckCircle2, AlertTriangle, ArrowRight, Command } from 'lucide-react';

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
};

export default function Dashboard() {
  const tasks = useStore((s) => s.tasks);
  const projects = useStore((s) => s.projects);
  const goals = useStore((s) => s.goals);
  const streak = useStore((s) => s.streak);
  const todayCompleted = useStore((s) => s.getTodayCompletedCount());
  const openCommandPalette = useStore((s) => s.openCommandPalette);
  const setView = useStore((s) => s.setCurrentView);
  const openTaskDetail = useStore((s) => s.openTaskDetail);
  const updateTask = useStore((s) => s.updateTask);

  const todayStr = new Date().toISOString().split('T')[0];
  const todayTasks = tasks.filter((t) => t.dueDate <= todayStr && t.status !== 'done');
  const pendingCount = todayTasks.length;

  const upcoming = tasks
    .filter((t) => t.status !== 'done' && t.dueDate >= todayStr)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 5);

  const getProjectColor = (pid: string) => projects.find((p) => p.id === pid)?.color ?? 'var(--text-tertiary)';
  const getProjectName = (pid: string) => projects.find((p) => p.id === pid)?.name ?? 'No project';

  const formatDue = (date: string) => {
    const d = parseISO(date);
    if (isToday(d)) return 'Today';
    if (isTomorrow(d)) return 'Tomorrow';
    const diff = differenceInDays(d, new Date());
    if (diff < 0) return `${Math.abs(diff)}d overdue`;
    if (diff <= 7) return `${diff}d left`;
    return format(d, 'MMM d');
  };

  const getDueColor = (date: string) => {
    const diff = differenceInDays(parseISO(date), new Date());
    if (diff < 1) return 'var(--priority-high)'; // red for <24h
    if (diff <= 2) return 'var(--priority-medium)'; // amber for 1-2 days
    return 'var(--text-tertiary)'; // neutral for 3+ days
  };

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" style={{ maxWidth: '1200px' }}>
      {/* Header */}
      <motion.div variants={fadeUp} style={{ marginBottom: '32px' }}>
        <h1 className="text-h1" style={{ color: 'var(--text-primary)', marginBottom: '4px' }}>
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
          {todayCompleted > 0
            ? `You've completed ${todayCompleted} task${todayCompleted > 1 ? 's' : ''} today. ${pendingCount > 0 ? `${pendingCount} still pending.` : 'All caught up!'}`
            : pendingCount > 0
            ? `You have ${pendingCount} task${pendingCount > 1 ? 's' : ''} due today.`
            : 'No tasks due today — plan ahead or start a focus session.'}
        </p>
      </motion.div>

      {/* Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '20px',
      }}>
        {/* Focus Score */}
        <motion.div variants={fadeUp}>
          <FocusScoreRing />
        </motion.div>

        {/* Quick stats */}
        <motion.div variants={fadeUp} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {/* Today summary */}
          <div className="card stat-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px 20px', transition: 'all 0.2s ease', cursor: 'default' }}>
            <div style={{
              width: 40, height: 40, borderRadius: 'var(--radius-md)',
              background: 'rgba(99, 96, 224, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <CheckCircle2 size={20} style={{ color: 'var(--accent)' }} />
            </div>
            <div>
              <div style={{ fontSize: '24px', fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>
                {todayCompleted}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Completed today</div>
            </div>
          </div>

          <div className="card stat-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px 20px', transition: 'all 0.2s ease', cursor: 'default' }}>
            <div style={{
              width: 40, height: 40, borderRadius: 'var(--radius-md)',
              background: 'rgba(199, 87, 61, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <AlertTriangle size={20} style={{ color: 'var(--priority-high)' }} />
            </div>
            <div>
              <div style={{ fontSize: '24px', fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>
                {pendingCount}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Pending today</div>
            </div>
          </div>

          <div className="card stat-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px 20px', transition: 'all 0.2s ease', cursor: 'default' }}>
            <div style={{
              width: 40, height: 40, borderRadius: 'var(--radius-md)',
              background: 'rgba(200, 151, 62, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Clock size={20} style={{ color: 'var(--priority-medium)' }} />
            </div>
            <div>
              <div style={{ fontSize: '24px', fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>
                {streak}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Day streak 🔥</div>
            </div>
          </div>
        </motion.div>

        {/* Weekly sparkline */}
        <motion.div variants={fadeUp}>
          <WeeklySparkline />
        </motion.div>

        {/* Upcoming deadlines */}
        <motion.div variants={fadeUp}>
          <div className="card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Upcoming
              </h3>
              <button
                onClick={() => setView('board')}
                style={{
                  background: 'none', border: 'none', color: 'var(--accent)',
                  cursor: 'pointer', fontSize: '12px', fontWeight: 600,
                  display: 'flex', alignItems: 'center', gap: '4px',
                }}
              >
                View all <ArrowRight size={12} />
              </button>
            </div>
            {upcoming.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-tertiary)', fontSize: '14px' }}>
                <Command size={24} style={{ margin: '0 auto 8px', opacity: 0.5 }} />
                No upcoming tasks — press <kbd style={{
                  background: 'var(--bg-tertiary)', padding: '2px 6px', borderRadius: '4px', fontSize: '12px',
                }}>⌘K</kbd> to add one
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {upcoming.map((task) => (
                  <div
                    key={task.id}
                    className="upcoming-task"
                    style={{
                      display: 'flex', alignItems: 'center', gap: '12px',
                      padding: '10px 12px', borderRadius: 'var(--radius-md)',
                      background: 'var(--bg-primary)', border: '1px solid var(--border)',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        updateTask(task.id, { status: 'done' });
                      }}
                      className="task-checkbox"
                      style={{
                        width: 16, height: 16, borderRadius: '4px',
                        border: '1.5px solid var(--text-tertiary)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        background: 'transparent', cursor: 'pointer', flexShrink: 0,
                      }}
                    >
                      <CheckCircle2 size={12} className="check-icon" style={{ opacity: 0, color: 'var(--accent)' }} />
                    </button>
                    
                    <button
                      onClick={() => openTaskDetail(task.id)}
                      style={{
                        flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: '12px',
                        background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', padding: 0
                      }}
                    >
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{
                          fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)',
                          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                          display: 'flex', alignItems: 'center', gap: '6px'
                        }}>
                          {task.title}
                          <div style={{
                            width: 6, height: 6, borderRadius: '50%',
                            background: task.priority === 'high' ? 'var(--priority-high)' : task.priority === 'medium' ? 'var(--priority-medium)' : 'var(--priority-low)',
                            flexShrink: 0,
                          }} title={`Priority: ${task.priority}`} />
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
                          {getProjectName(task.projectId)}
                        </div>
                      </div>
                      <span style={{ fontSize: '11px', fontWeight: 600, color: getDueColor(task.dueDate), whiteSpace: 'nowrap' }}>
                        {formatDue(task.dueDate)}
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* Goals progress */}
        <motion.div variants={fadeUp}>
          <div className="card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Goals
              </h3>
              <button
                onClick={() => setView('goals')}
                style={{
                  background: 'none', border: 'none', color: 'var(--accent)',
                  cursor: 'pointer', fontSize: '12px', fontWeight: 600,
                  display: 'flex', alignItems: 'center', gap: '4px',
                }}
              >
                See all <ArrowRight size={12} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {goals.map((goal) => {
                const pct = Math.round((goal.currentCount / goal.targetCount) * 100);
                const isNearCompletion = pct >= 80;
                return (
                  <div key={goal.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)' }}>
                        {goal.title}
                      </span>
                      <span style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
                        {goal.currentCount}/{goal.targetCount} {goal.unit}
                      </span>
                    </div>
                    <div style={{
                      height: 6, borderRadius: 3,
                      background: 'var(--bg-tertiary)',
                      overflow: 'hidden',
                    }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(pct, 100)}%` }}
                        transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
                        style={{
                          height: '100%', borderRadius: 3,
                          background: isNearCompletion ? 'var(--success)' : 'var(--accent)',
                          boxShadow: `0 0 8px ${isNearCompletion ? 'var(--success)' : 'var(--accent)'}`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
      
      <style>{`
        .stat-card:hover {
          transform: translateY(-2px);
          box-shadow: var(--shadow-lg);
          border-color: rgba(255, 255, 255, 0.1);
        }
        .upcoming-task:hover {
          border-color: var(--text-secondary) !important;
        }
        .upcoming-task:hover .task-checkbox {
          border-color: var(--accent) !important;
        }
        .task-checkbox:hover {
          background: var(--accent-soft) !important;
        }
        .task-checkbox:hover .check-icon {
          opacity: 1 !important;
        }
      `}</style>
    </motion.div>
  );
}
