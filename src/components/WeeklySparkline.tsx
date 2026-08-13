import { useMemo } from 'react';
import { useStore } from '../store/useStore';
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis, CartesianGrid } from 'recharts';
import { format, subDays } from 'date-fns';
import { TrendingUp } from 'lucide-react';

export default function WeeklySparkline() {
  const tasks = useStore((s) => s.tasks);

  const data = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dateStr = format(date, 'yyyy-MM-dd');
      const completed = tasks.filter(
        (t) => t.completedAt && t.completedAt.startsWith(dateStr)
      ).length;
      days.push({
        day: format(date, 'EEE'),
        completed,
      });
    }
    return days;
  }, [tasks]);

  const total = data.reduce((s, d) => s + d.completed, 0);

  return (
    <div className="card" style={{ padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          This Week
        </h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <TrendingUp size={14} style={{ color: 'var(--success)' }} />
          <span style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>
            {total} <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>completed</span>
          </span>
        </div>
      </div>
      <div style={{ height: 120 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.3} />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" opacity={0.4} />
            <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }} dy={10} />
            <Tooltip
              contentStyle={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                fontSize: '12px',
                color: 'var(--text-primary)',
                boxShadow: 'var(--shadow-lg)'
              }}
              labelStyle={{ color: 'var(--text-secondary)', marginBottom: '4px' }}
              cursor={{ stroke: 'var(--border)', strokeWidth: 1, strokeDasharray: '3 3' }}
            />
            <Area
              type="monotone"
              dataKey="completed"
              stroke="var(--accent)"
              strokeWidth={3}
              fill="url(#sparkGrad)"
              dot={{ r: 3, fill: 'var(--bg-primary)', stroke: 'var(--accent)', strokeWidth: 2 }}
              activeDot={{ r: 5, fill: 'var(--accent)', stroke: 'var(--bg-primary)', strokeWidth: 2 }}
              animationDuration={1000}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
