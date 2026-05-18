import { getAqiMeta } from '../lib/aqiUtils';

interface Props { value: number; size?: number; }

export default function GaugeMeter({ value, size = 220 }: Props) {
  const meta = getAqiMeta(value);
  const r = 88;
  const circ = 2 * Math.PI * r;
  const pct  = Math.min(value / 300, 1);
  const offset = circ - circ * pct;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size} height={size}
          viewBox="0 0 192 192"
          className="-rotate-90"
          style={{ filter: `drop-shadow(0 0 12px ${meta.stroke}50)` }}
        >
          {/* Track */}
          <circle cx="96" cy="96" r={r} stroke="#1a2535" strokeWidth="14" fill="transparent" />
          {/* Arc */}
          <circle
            cx="96" cy="96" r={r}
            stroke={meta.stroke}
            strokeWidth="14"
            fill="transparent"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.34,1.56,0.64,1), stroke 0.5s ease' }}
          />
          {/* Subtle tick marks */}
          {[0, 60, 120, 180, 240, 300].map((deg, i) => (
            <line
              key={i}
              x1="96" y1="12"
              x2="96" y2="22"
              stroke="#1f3040"
              strokeWidth="2"
              transform={`rotate(${deg} 96 96)`}
            />
          ))}
        </svg>

        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
          <span className="text-xs text-slate-500 font-mono tracking-widest uppercase">AQI</span>
          <span className={`text-5xl font-black font-display ${meta.color}`} style={{ lineHeight: 1 }}>
            {value}
          </span>
          <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${meta.bg} ${meta.color} ${meta.border}`}>
            {meta.label}
          </span>
        </div>
      </div>

      {/* Health advice */}
      <p className="text-center text-xs text-slate-400 max-w-[240px] leading-relaxed">
        {meta.advice}
      </p>
    </div>
  );
}
