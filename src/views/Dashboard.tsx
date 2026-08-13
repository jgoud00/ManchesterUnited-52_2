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
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

export default function Dashboard() {
  const tasks = useStore((s) => s.tasks);
  const projects = useStore((s) => s.projects);
  const goals = useStore((s) => s.goals);
  const streak = useStore((s) => s.streak);
  const todayCompleted = useStore((s) => s.getTodayCompletedCount());
  const setView = useStore((s) => s.setCurrentView);
  const openTaskDetail = useStore((s) => s.openTaskDetail);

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
    if (diff < 0) return 'var(--priority-high)';
    if (diff <= 1) return 'var(--priority-medium)';
    return 'var(--text-tertiary)';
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
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px 20px' }}>
            <div style={{
              width: 40, height: 40, borderRadius: 'var(--radius-md)',
              background: 'var(--accent-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center',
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

          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px 20px' }}>
            <div style={{
              width: 40, height: 40, borderRadius: 'var(--radius-md)',
              background: 'rgba(199, 87, 61, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center',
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

          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px 20px' }}>
            <div style={{
              width: 40, height: 40, borderRadius: 'var(--radius-md)',
              background: 'rgba(199, 87, 61, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center',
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
                  <button
                    key={task.id}
                    onClick={() => openTaskDetail(task.id)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '12px',
                      padding: '10px 12px', borderRadius: 'var(--radius-md)',
                      background: 'var(--bg-primary)', border: '1px solid var(--border)',
                      cursor: 'pointer', width: '100%', textAlign: 'left',
                      transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--accent)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; }}
                  >
                    <div style={{
                      width: 8, height: 8, borderRadius: '50%',
                      background: getProjectColor(task.projectId), flexShrink: 0,
                    }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{
                        fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)',
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                      }}>
                        {task.title}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
                        {getProjectName(task.projectId)}
                      </div>
                    </div>
                    <span style={{ fontSize: '11px', fontWeight: 600, color: getDueColor(task.dueDate), whiteSpace: 'nowrap' }}>
                      {formatDue(task.dueDate)}
                    </span>
                  </button>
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
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {goals.map((goal) => {
                const pct = Math.round((goal.currentCount / goal.targetCount) * 100);
                return (
                  <div key={goal.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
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
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
                        style={{
                          height: '100%', borderRadius: 3,
                          background: pct >= 100 ? 'var(--success)' : 'var(--accent)',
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
    </motion.div>
  );
}
