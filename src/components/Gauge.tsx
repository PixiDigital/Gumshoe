import type { RiskLevel } from "@/lib/risk/score";

const TONE: Record<RiskLevel, string> = { HIGH_RISK: "#FF8A3D", CAUTION: "#FFC531", LOOKS_OK: "#3DDC84" };

/** Circular score gauge (0-100). */
export function Gauge({ score, level, size = 132 }: { score: number; level: RiskLevel; size?: number }) {
  const stroke = 11;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - Math.max(0, Math.min(100, score)) / 100);
  const id = `g-${level}`;
  return (
    <div className="gauge" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFE08A" />
            <stop offset="100%" stopColor={TONE[level]} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={stroke} />
        <circle
          className="gauge-arc"
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ ["--full" as string]: c } as React.CSSProperties}
        />
      </svg>
      <div className="gauge-num">
        <b>{score}</b>
        <span>out of 100</span>
      </div>
    </div>
  );
}
