import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';
import { Play, Pause, RotateCcw, Volume2 } from 'lucide-react';

export default function PomodoroView() {
  const {
    pomodoroActive, pomodoroTimeLeft, pomodoroType, pomodoroTaskId,
    startPomodoro, stopPomodoro, tickPomodoro,
    tasks, pomodoroSessions,
  } = useStore();

  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (pomodoroActive) {
      intervalRef.current = window.setInterval(() => {
        tickPomodoro();
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [pomodoroActive, tickPomodoro]);

  // Notify on completion
  useEffect(() => {
    if (pomodoroTimeLeft <= 0 && pomodoroActive) {
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Flow — Pomodoro', {
          body: pomodoroType === 'focus' ? 'Focus session complete! Take a break.' : 'Break over! Ready to focus?',
        });
      }
      // Play sound
      try {
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = 800;
        gain.gain.value = 0.1;
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      } catch {}
    }
  }, [pomodoroTimeLeft, pomodoroActive, pomodoroType]);

  const requestNotificationPermission = () => {
    if ('Notification' in window) {
      Notification.requestPermission();
    }
  };

  const minutes = Math.floor(pomodoroTimeLeft / 60);
  const seconds = pomodoroTimeLeft % 60;
  const totalTime = pomodoroType === 'focus' ? 25 * 60 : 5 * 60;
  const progress = 1 - pomodoroTimeLeft / totalTime;

  const size = 280;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - progress * circumference;

  const currentTask = pomodoroTaskId ? tasks.find((t) => t.id === pomodoroTaskId) : null;

  const todayStr = new Date().toISOString().split('T')[0];
  const todaySessions = pomodoroSessions.filter(
    (s) => s.startedAt.startsWith(todayStr) && s.type === 'focus' && s.completed
  );
  const todayMinutes = todaySessions.reduce((sum, s) => sum + s.duration, 0);

  const availableTasks = tasks.filter((t) => t.status !== 'done');

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
      <h1 className="text-h1" style={{ color: 'var(--text-primary)', marginBottom: '32px' }}>Pomodoro</h1>

      {/* Timer ring */}
      <div style={{ position: 'relative', width: size, height: size, margin: '0 auto 32px' }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle
            cx={size / 2} cy={size / 2} r={radius}
            fill="none" stroke="var(--border)" strokeWidth={strokeWidth}
          />
          <motion.circle
            cx={size / 2} cy={size / 2} r={radius}
            fill="none"
            stroke={pomodoroType === 'focus' ? 'var(--accent)' : 'var(--success)'}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.5, ease: 'linear' }}
            style={{
              filter: pomodoroActive ? `drop-shadow(0 0 6px ${pomodoroType === 'focus' ? 'var(--accent)' : 'var(--success)'})` : 'none',
            }}
          />
        </svg>
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
        }}>
          <span style={{
            fontFamily: 'var(--font-display)', fontSize: '56px', fontWeight: 700,
            color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums',
          }}>
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </span>
          <span style={{
            fontSize: '14px', color: pomodoroType === 'focus' ? 'var(--accent)' : 'var(--success)',
            fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em',
          }}>
            {pomodoroType === 'focus' ? 'Focus' : 'Break'}
          </span>
        </div>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginBottom: '32px' }}>
        {!pomodoroActive ? (
          <button
            onClick={() => startPomodoro(currentTask?.id)}
            className="btn-primary"
            style={{ padding: '12px 32px', fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Play size={18} /> Start
          </button>
        ) : (
          <button
            onClick={stopPomodoro}
            className="btn-secondary"
            style={{ padding: '12px 32px', fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Pause size={18} /> Stop
          </button>
        )}
        <button
          onClick={stopPomodoro}
          className="btn-secondary"
          style={{ padding: '12px 16px' }}
          title="Reset"
        >
          <RotateCcw size={18} />
        </button>
        <button
          onClick={requestNotificationPermission}
          className="btn-secondary"
          style={{ padding: '12px 16px' }}
          title="Enable notifications"
        >
          <Volume2 size={18} />
        </button>
      </div>

      {/* Task selector */}
      <div className="card" style={{ padding: '20px', textAlign: 'left', marginBottom: '20px' }}>
        <h3 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '10px' }}>
          Focus on
        </h3>
        <select
          value={pomodoroTaskId ?? ''}
          onChange={(e) => {
            const store = useStore.getState();
            store.pomodoroTaskId !== null && useStore.setState({ pomodoroTaskId: e.target.value || null });
            useStore.setState({ pomodoroTaskId: e.target.value || null });
          }}
          style={{
            width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border)', background: 'var(--bg-primary)',
            color: 'var(--text-primary)', fontSize: '14px', fontFamily: 'var(--font-body)',
          }}
        >
          <option value="">General focus session</option>
          {availableTasks.map((t) => (
            <option key={t.id} value={t.id}>{t.title}</option>
          ))}
        </select>
      </div>

      {/* Today stats */}
      <div className="card" style={{ padding: '20px', textAlign: 'left' }}>
        <h3 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '12px' }}>
          Today's Sessions
        </h3>
        <div style={{ display: 'flex', gap: '20px' }}>
          <div>
            <div style={{ fontSize: '28px', fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>
              {todaySessions.length}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Sessions</div>
          </div>
          <div>
            <div style={{ fontSize: '28px', fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>
              {todayMinutes}m
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Focus time</div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
