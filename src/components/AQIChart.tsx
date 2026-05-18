import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis,
  Tooltip, CartesianGrid, ReferenceLine
} from 'recharts';
import { getAqiMeta } from '../lib/aqiUtils';

interface DataPoint { time: string; aqi: number; }
interface Props { history: DataPoint[]; currentAqi: number; }

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  const aqi = payload[0].value as number;
  const meta = getAqiMeta(aqi);
  return (
    <div className="glass-card-elevated p-3 text-xs min-w-[110px]">
      <p className="text-slate-400 mb-1 font-mono">{label}</p>
      <p className={`font-black text-xl ${meta.color}`}>{aqi}</p>
      <p className={`font-semibold ${meta.color}`}>{meta.label}</p>
    </div>
  );
};

export default function AQIChart({ history, currentAqi }: Props) {
  const meta = getAqiMeta(currentAqi);

  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-display font-bold text-white text-lg">Live AQI Trend</h3>
          <p className="text-xs text-slate-500 mt-0.5">Last {history.length} readings from sensor</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-800/60 px-3 py-1.5 rounded-lg border border-slate-700/50">
          <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: meta.stroke }} />
          Live
        </div>
      </div>

      <div className="h-60">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={history} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
            <defs>
              <linearGradient id="aqiLine" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor={meta.stroke} stopOpacity={0.6} />
                <stop offset="100%" stopColor={meta.stroke} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 6" stroke="#1a2535" vertical={false} />
            {/* AQI zone reference lines */}
            <ReferenceLine y={50}  stroke="#4ade80" strokeDasharray="4 4" strokeOpacity={0.3} />
            <ReferenceLine y={100} stroke="#facc15" strokeDasharray="4 4" strokeOpacity={0.3} />
            <ReferenceLine y={150} stroke="#fb923c" strokeDasharray="4 4" strokeOpacity={0.3} />
            <ReferenceLine y={200} stroke="#f87171" strokeDasharray="4 4" strokeOpacity={0.3} />
            <XAxis
              dataKey="time"
              stroke="#334155"
              tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'JetBrains Mono' }}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              stroke="#334155"
              tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'JetBrains Mono' }}
              tickLine={false}
              axisLine={false}
              domain={[0, 'dataMax + 30']}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#334155', strokeWidth: 1.5, strokeDasharray: '4 4' }} />
            <Line
              type="monotoneX"
              dataKey="aqi"
              stroke={`url(#aqiLine)`}
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 5, fill: meta.stroke, stroke: '#080c10', strokeWidth: 2 }}
              animationDuration={400}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Zone legend */}
      <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-slate-800">
        {[
          { label: 'Good', color: '#4ade80' },
          { label: 'Moderate', color: '#facc15' },
          { label: 'Poor', color: '#fb923c' },
          { label: 'Hazardous', color: '#f87171' },
        ].map(z => (
          <div key={z.label} className="flex items-center gap-1.5 text-xs text-slate-500">
            <span className="w-2.5 h-0.5 rounded-full inline-block" style={{ background: z.color }} />
            {z.label}
          </div>
        ))}
      </div>
    </div>
  );
}
