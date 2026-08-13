import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';
import { Flame, CheckCircle2, Timer } from 'lucide-react';

export default function FocusScoreRing() {
  const score = useStore((s) => s.getFocusScore());
  const streak = useStore((s) => s.streak);
  const todayCompleted = useStore((s) => s.getTodayCompletedCount());
  const todayTotal = useStore((s) => s.getTodayTotalCount());
  const pomodoroMinutes = useStore((s) => s.getTodayPomodoroMinutes());

  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    let frame: number;
    const start = performance.now();
    const duration = 800;
    const animate = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(eased * score));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [score]);

  const size = 200;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px', padding: '28px 24px' }}>
      <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        Focus Score
      </h3>

      <div style={{ position: 'relative', width: size, height: size }}>
        {/* Background ring */}
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--border)"
            strokeWidth={strokeWidth}
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--accent)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
            style={{
              filter: 'drop-shadow(0 0 16px var(--accent))',
            }}
          />
        </svg>

        {/* Center score */}
        <div style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <span style={{
            fontFamily: 'var(--font-display)',
            fontSize: '48px',
            fontWeight: 700,
            color: 'var(--text-primary)',
            lineHeight: 1,
          }}>
            {displayScore}
          </span>
          <span style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '4px' }}>
            out of 100
          </span>
          {/* Trend indicator */}
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.4 }}
            style={{ fontSize: '11px', color: 'var(--success)', fontWeight: 600, marginTop: '2px' }}
          >
            +5 from yesterday
          </motion.div>
        </div>
      </div>

      {/* Breakdown indicators */}
      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <CheckCircle2 size={14} style={{ color: 'var(--success)' }} />
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            {todayCompleted}/{todayTotal} tasks
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Flame size={14} style={{ color: 'var(--priority-high)' }} />
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            {streak} day streak
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Timer size={14} style={{ color: 'var(--accent)' }} />
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            {pomodoroMinutes}m focused
          </span>
        </div>
      </div>
    </div>
  );
}
