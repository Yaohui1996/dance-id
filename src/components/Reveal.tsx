import { useEffect, useState } from 'react';
import { Sparkle4 } from './Doodles';

const LINES = [
  '正在读取你的舞魂基因…',
  '正在比对 10 大舞种 DNA…',
  '正在回放你的舞室名场面…',
  '正在给舞魂称重…',
  '鉴定报告生成完毕！',
];

interface RevealProps {
  leaving: boolean;
  onSkip: () => void;
}

export default function Reveal({ leaving, onSkip }: RevealProps) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIdx((i) => Math.min(LINES.length - 1, i + 1));
    }, 270);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div
      className={`reveal${leaving ? ' is-leaving' : ''}`}
      role="status"
      aria-live="polite"
      onClick={onSkip}
    >
      <Sparkle4 className="reveal-spark reveal-spark-1" />
      <Sparkle4 className="reveal-spark reveal-spark-2" fill="var(--violet)" />
      <Sparkle4 className="reveal-spark reveal-spark-3" fill="var(--white)" />
      <div className="reveal-inner">
        <div className="reveal-disc" aria-hidden="true">
          <span>舞</span>
        </div>
        <p className="reveal-line" key={idx}>
          {LINES[idx]}
        </p>
        <div className="reveal-bar" aria-hidden="true">
          <i style={{ width: `${((idx + 1) / LINES.length) * 100}%` }} />
        </div>
        <span className="reveal-skip">点击任意处跳过</span>
      </div>
    </div>
  );
}
