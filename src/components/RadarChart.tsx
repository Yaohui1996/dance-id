import { DIMS, DIM_ORDER } from '../data/dims';
import type { Dim } from '../data/types';

interface RadarChartProps {
  values: Record<Dim, number>;
  color: string;
}

const CX = 210;
const CY = 172;
const R = 102;
const LABEL_RATIO = 1.24;

const angle = (i: number) => ((-90 + i * 60) * Math.PI) / 180;

const point = (i: number, ratio: number) => ({
  x: CX + R * ratio * Math.cos(angle(i)),
  y: CY + R * ratio * Math.sin(angle(i)),
});

const polygonPoints = (ratios: number[]) =>
  ratios
    .map((ratio, i) => {
      const p = point(i, ratio);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

export default function RadarChart({ values, color }: RadarChartProps) {
  // 0 分时留一点最小半径，避免六个点全部缩在圆心
  const ratios = DIM_ORDER.map((d) => Math.max(0.06, Math.min(100, values[d]) / 100));

  return (
    <svg className="radar" viewBox="0 0 420 352" role="img" aria-label="舞魂六维雷达图">
      {[0.25, 0.5, 0.75, 1].map((level) => (
        <polygon
          key={level}
          points={polygonPoints(DIM_ORDER.map(() => level))}
          className={`radar-ring${level === 1 ? ' is-outer' : ''}`}
        />
      ))}

      {DIM_ORDER.map((d, i) => {
        const p = point(i, 1);
        return <line key={d} x1={CX} y1={CY} x2={p.x} y2={p.y} className="radar-spoke" />;
      })}

      <polygon
        points={polygonPoints(ratios)}
        fill={color}
        fillOpacity="0.24"
        stroke={color}
        strokeWidth="2.6"
        strokeLinejoin="round"
        className="radar-shape"
      />

      {DIM_ORDER.map((d, i) => {
        const p = point(i, ratios[i]);
        return (
          <circle
            key={d}
            cx={p.x}
            cy={p.y}
            r="4.4"
            fill={color}
            stroke="#0c0c11"
            strokeWidth="2"
            className="radar-dot"
            style={{ animationDelay: `${0.3 + i * 0.05}s` }}
          />
        );
      })}

      {DIM_ORDER.map((d, i) => {
        const p = point(i, LABEL_RATIO);
        const cos = Math.cos(angle(i));
        const sin = Math.sin(angle(i));
        const anchor = cos > 0.3 ? 'start' : cos < -0.3 ? 'end' : 'middle';
        const nameDy = sin > 0.7 ? 18 : sin < -0.7 ? -12 : 4;
        return (
          <g key={d} className="radar-label">
            <text x={p.x} y={p.y + nameDy} textAnchor={anchor} className="radar-name">
              {DIMS[d].name}
            </text>
            <text x={p.x} y={p.y + nameDy + 19} textAnchor={anchor} className="radar-val" fill={DIMS[d].color}>
              {values[d]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
