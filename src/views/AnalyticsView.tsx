import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid,
} from 'recharts';
import { format, subDays } from 'date-fns';
import { Flame, TrendingUp, CheckCircle2, Clock } from 'lucide-react';

const COLORS = ['#3F3CBB', '#C7573D', '#7C9A72', '#C8973E', '#6360E0', '#3A7D44'];

export default function AnalyticsView() {
  const tasks = useStore((s) => s.tasks);
  const projects = useStore((s) => s.projects);
  const streak = useStore((s) => s.streak);
  const pomodoroSessions = useStore((s) => s.pomodoroSessions);
  const [range, setRange] = useState<7 | 30>(7);

  const completionData = useMemo(() => {
    const days = [];
    for (let i = range - 1; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dateStr = format(date, 'yyyy-MM-dd');
      const completed = tasks.filter(
        (t) => t.completedAt && t.completedAt.startsWith(dateStr)
      ).length;
      days.push({
        day: range <= 7 ? format(date, 'EEE') : format(date, 'MMM d'),
        completed,
      });
    }
    return days;
  }, [tasks, range]);

  const projectData = useMemo(() => {
    return projects.map((p) => ({
      name: p.name,
      value: tasks.filter((t) => t.projectId === p.id && t.status === 'done').length,
      color: p.color,
    })).filter((d) => d.value > 0);
  }, [tasks, projects]);

  const priorityData = useMemo(() => {
    const counts = { high: 0, medium: 0, low: 0 };
    tasks.forEach((t) => { counts[t.priority]++; });
    return [
      { name: 'High', value: counts.high, color: 'var(--priority-high)' },
      { name: 'Medium', value: counts.medium, color: 'var(--priority-medium)' },
      { name: 'Low', value: counts.low, color: 'var(--priority-low)' },
    ];
  }, [tasks]);

  const totalCompleted = tasks.filter((t) => t.status === 'done').length;
  const totalTasks = tasks.length;
  const completionRate = totalTasks > 0 ? Math.round((totalCompleted / totalTasks) * 100) : 0;
  const totalFocusMinutes = pomodoroSessions.filter((s) => s.type === 'focus' && s.completed).reduce((sum, s) => sum + s.duration, 0);

  const tooltipStyle = {
    contentStyle: {
      background: 'var(--bg-secondary)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-md)',
      fontSize: '12px',
      color: 'var(--text-primary)',
    },
    labelStyle: { color: 'var(--text-secondary)' },
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ maxWidth: '1200px' }}>
      <h1 className="text-h1" style={{ color: 'var(--text-primary)', marginBottom: '24px' }}>Analytics</h1>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '24px' }}>
        {[
          { icon: <CheckCircle2 size={20} />, label: 'Completed', value: totalCompleted, color: 'var(--success)' },
          { icon: <TrendingUp size={20} />, label: 'Completion Rate', value: `${completionRate}%`, color: 'var(--accent)' },
          { icon: <Flame size={20} />, label: 'Current Streak', value: `${streak} days`, color: 'var(--priority-high)' },
          { icon: <Clock size={20} />, label: 'Focus Time', value: `${totalFocusMinutes}m`, color: 'var(--priority-medium)' },
        ].map((stat) => (
          <div key={stat.label} className="card" style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '16px 20px' }}>
            <div style={{
              width: 40, height: 40, borderRadius: 'var(--radius-md)',
              background: `color-mix(in srgb, ${stat.color} 15%, transparent)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: stat.color,
            }}>
              {stat.icon}
            </div>
            <div>
              <div style={{ fontSize: '20px', fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>
                {stat.value}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px' }}>
        {/* Completion rate chart */}
        <div className="card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Completion Rate
            </h3>
            <div style={{ display: 'flex', gap: '4px' }}>
              {([7, 30] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setRange(r)}
                  style={{
                    padding: '4px 10px', borderRadius: 'var(--radius-sm)',
                    border: 'none', fontSize: '12px', fontWeight: 600, cursor: 'pointer',
                    background: range === r ? 'var(--accent-soft)' : 'transparent',
                    color: range === r ? 'var(--accent)' : 'var(--text-tertiary)',
                  }}
                >
                  {r}d
                </button>
              ))}
            </div>
          </div>
          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={completionData}>
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }} allowDecimals={false} />
                <Tooltip {...tooltipStyle} />
                <Bar dataKey="completed" fill="var(--accent)" radius={[4, 4, 0, 0]} animationDuration={800} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Project distribution */}
        <div className="card" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '16px' }}>
            By Project
          </h3>
          {projectData.length === 0 ? (
            <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-tertiary)', fontSize: '13px' }}>
              Complete tasks to see distribution
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
              <div style={{ width: 160, height: 160 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={projectData}
                      cx="50%" cy="50%"
                      innerRadius={45} outerRadius={70}
                      paddingAngle={3}
                      dataKey="value"
                      animationDuration={800}
                    >
                      {projectData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip {...tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {projectData.map((d) => (
                  <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: d.color }} />
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{d.name}</span>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Priority distribution */}
        <div className="card" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '16px' }}>
            Priority Distribution
          </h3>
          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priorityData} layout="vertical">
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }} allowDecimals={false} />
                <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} width={60} />
                <Tooltip {...tooltipStyle} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} animationDuration={800}>
                  {priorityData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
