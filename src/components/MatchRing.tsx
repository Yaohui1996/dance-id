import { useEffect, useState } from 'react';

interface MatchRingProps {
  pct: number;
  color: string;
  label?: string;
}

const R = 64;
const CIRCUMFERENCE = 2 * Math.PI * R;

export default function MatchRing({ pct, color, label = '命定契合度' }: MatchRingProps) {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setOn(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  return (
    <div className="ring" style={{ ['--accent' as string]: color }}>
      <svg viewBox="0 0 168 168" aria-hidden="true">
        <circle cx="84" cy="84" r={R} className="ring-bg" />
        <circle
          cx="84"
          cy="84"
          r={R}
          className="ring-fg"
          stroke={color}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={on ? CIRCUMFERENCE * (1 - pct / 100) : CIRCUMFERENCE}
        />
      </svg>
      <div className="ring-center">
        <b>
          {pct}
          <small>%</small>
        </b>
        <span>{label}</span>
      </div>
    </div>
  );
}
