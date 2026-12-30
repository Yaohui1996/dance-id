interface DoodleProps {
  className?: string;
}

/** 品牌 Logo：唱片 + 速度线 */
export function LogoMark({ className }: DoodleProps) {
  return (
    <svg className={className} viewBox="0 0 86 52" aria-hidden="true">
      <g fill="currentColor">
        <rect x="1" y="14" width="18" height="5.2" rx="2.6" />
        <rect x="8" y="23.4" width="14" height="5.2" rx="2.6" />
        <rect x="1" y="32.8" width="20" height="5.2" rx="2.6" />
      </g>
      <g transform="translate(53 26) skewX(-8)">
        <circle r="24" fill="currentColor" />
        <path d="M-15-12q5-8 14-10" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" opacity="0.9" />
        <circle r="13" fill="var(--yellow)" stroke="var(--ink)" strokeWidth="2.6" />
        <circle r="3.6" fill="var(--ink)" />
      </g>
    </svg>
  );
}

/** 黄色笑脸贴纸 */
export function SmileySticker({ className }: DoodleProps) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="44" fill="var(--yellow)" stroke="var(--ink)" strokeWidth="4.5" />
      <circle cx="50" cy="50" r="35" fill="none" stroke="var(--ink)" strokeWidth="2" strokeDasharray="2.5 5" opacity="0.4" />
      <circle cx="35" cy="43" r="5" fill="var(--ink)" />
      <circle cx="65" cy="43" r="5" fill="var(--ink)" />
      <path d="M29 59q21 22 42 0" fill="none" stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" />
      <path d="M15 26q7-11 19-14M85 74q-7 11-19 14" fill="none" stroke="var(--ink)" strokeWidth="4" strokeLinecap="round" opacity="0.5" />
    </svg>
  );
}

/** 四角星 */
export function Sparkle4({ className, fill = 'var(--yellow)' }: DoodleProps & { fill?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" aria-hidden="true">
      <path
        d="M20 1q2 14 19 19-17 5-19 19-2-14-19-19Q18 15 20 1Z"
        fill={fill}
        stroke="var(--ink)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** 黄色闪电 */
export function Bolt({ className }: DoodleProps) {
  return (
    <svg className={className} viewBox="0 0 60 84" aria-hidden="true">
      <path
        d="M37 4 6 46l20-2-14 36 43-46-23 4 16-34Z"
        fill="var(--yellow)"
        stroke="var(--ink)"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** 手绘卷曲箭头 */
export function CurlyArrow({ className }: DoodleProps) {
  return (
    <svg className={className} viewBox="0 0 120 70" fill="none" aria-hidden="true">
      <path
        d="M114 6C110 32 74 54 64 28 55 6 106 14 82 42 65 60 30 58 8 48M24 36 7 48l16 16"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** 12 角爆炸星底衬 */
export function BurstStar({ className }: DoodleProps) {
  const pts: string[] = [];
  for (let i = 0; i < 24; i++) {
    const r = i % 2 === 0 ? 100 : 72;
    const a = (Math.PI * i) / 12 - Math.PI / 2;
    pts.push(`${(100 + r * Math.cos(a)).toFixed(1)},${(100 + r * Math.sin(a)).toFixed(1)}`);
  }
  return (
    <svg className={className} viewBox="0 0 200 200" aria-hidden="true">
      <polygon points={pts.join(' ')} fill="var(--yellow)" stroke="var(--ink)" strokeWidth="4.5" strokeLinejoin="round" />
    </svg>
  );
}

/** 标题旁的漫画式强调线 */
export function ShoutMarks({ className }: DoodleProps) {
  return (
    <svg className={className} viewBox="0 0 84 72" aria-hidden="true">
      <g fill="var(--yellow)" stroke="var(--ink)" strokeWidth="4" strokeLinejoin="round">
        <path d="M6 34 22 4l10 8L14 38Z" />
        <path d="M22 46 48 14l10 12L28 50Z" />
        <path d="M36 62 78 40l5 13-42 14Z" />
      </g>
    </svg>
  );
}

export function ClockIcon({ className }: DoodleProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" aria-hidden="true">
      <circle cx="10" cy="10" r="8" />
      <path d="M10 5.4v4.8l3 1.9" />
    </svg>
  );
}

export function PlayIcon({ className }: DoodleProps) {
  return (
    <svg className={className} viewBox="0 0 24 26" aria-hidden="true">
      <path d="M3 4.2Q3 .8 6.6 2.6l14.2 8.8q2.8 1.7 0 3.4L6.6 23.4Q3 25.2 3 21.8Z" fill="currentColor" />
    </svg>
  );
}

export function DownloadIcon({ className }: DoodleProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3v12M6.5 10.5 12 16l5.5-5.5M4 20h16" />
    </svg>
  );
}

export function CopyIcon({ className }: DoodleProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="8" y="8" width="12" height="13" rx="3" />
      <path d="M16 8V6a2.5 2.5 0 0 0-2.5-2.5h-7A2.5 2.5 0 0 0 4 6v9.5A2.5 2.5 0 0 0 6.5 18H8" />
    </svg>
  );
}

export function RefreshIcon({ className }: DoodleProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v5h-5" />
    </svg>
  );
}

export function BackIcon({ className }: DoodleProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 7 4 12l5 5M4.5 12H15a5 5 0 0 1 5 5v1" />
    </svg>
  );
}
