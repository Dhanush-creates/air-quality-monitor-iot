import { useState } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { useSensorHistory } from '@/hooks/useSensorHistory';
import { getAQIColor, getAQILevel, formatTimestamp } from '@/lib/aqi';
import { Download } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, LineChart, Line, Legend,
} from 'recharts';

type View = 'chart' | 'table';
type Metric = 'aqi' | 'pm25' | 'pm10' | 'temperature' | 'humidity' | 'co';

const METRICS: { key: Metric; label: string; unit: string; color: string }[] = [
  { key: 'aqi',         label: 'AQI',         unit: '',       color: '#22d3ee' },
  { key: 'pm25',        label: 'PM2.5',        unit: 'μg/m³', color: '#ef4444' },
  { key: 'pm10',        label: 'PM10',         unit: 'μg/m³', color: '#f97316' },
  { key: 'temperature', label: 'Temperature',  unit: '°C',    color: '#f59e0b' },
  { key: 'humidity',    label: 'Humidity',     unit: '%',     color: '#38bdf8' },
  { key: 'co',          label: 'CO',           unit: 'ppm',   color: '#a78bfa' },
];

export default function History() {
  const { history, loading } = useSensorHistory(200);
  const [view, setView] = useState<View>('chart');
  const [activeMetric, setActiveMetric] = useState<Metric>('aqi');
  const [limit, setLimit] = useState<24 | 48 | 96>(48);

  const displayed = history.slice(-limit);
  const chartData = displayed.map(h => ({
    time: new Date(h.timestamp * 1000).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    aqi: h.aqi, pm25: h.pm25, pm10: h.pm10,
    temperature: h.temperature, humidity: h.humidity, co: h.co,
  }));

  const metricInfo = METRICS.find(m => m.key === activeMetric)!;

  function exportCSV() {
    const header = 'Timestamp,AQI,PM2.5,PM10,Temperature,Humidity,CO\n';
    const rows = history.map(h =>
      `${formatTimestamp(h.timestamp)},${h.aqi},${h.pm25},${h.pm10},${h.temperature},${h.humidity},${h.co}`
    ).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url;
    a.download = `airpulse_history_${Date.now()}.csv`; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AppLayout>
      <div className="space-y-5">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-display font-bold text-foreground">Historical Data</h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              {history.length} readings from ESP32 sensor
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={exportCSV}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all"
              style={{ background: 'rgba(34,211,238,0.1)', border: '1px solid rgba(34,211,238,0.25)', color: '#22d3ee' }}>
              <Download size={14} /> Export CSV
            </button>
            {(['chart', 'table'] as View[]).map(v => (
              <button key={v} onClick={() => setView(v)}
                className="px-3 py-2 rounded-lg text-xs font-semibold capitalize transition-all"
                style={{
                  background: view === v ? '#22d3ee' : 'rgba(34,211,238,0.08)',
                  color: view === v ? '#080c10' : '#64748b',
                  border: `1px solid ${view === v ? '#22d3ee' : 'rgba(34,211,238,0.15)'}`,
                }}>
                {v}
              </button>
            ))}
          </div>
        </div>

        {/* Metric selector + Limit selector */}
        <div className="glass-card p-4 flex flex-wrap items-center gap-3">
          <span className="text-xs text-muted-foreground font-mono">METRIC:</span>
          <div className="flex flex-wrap gap-2 flex-1">
            {METRICS.map(m => (
              <button key={m.key} onClick={() => setActiveMetric(m.key)}
                className="px-3 py-1 rounded-full text-xs font-mono font-semibold transition-all"
                style={{
                  background: activeMetric === m.key ? `${m.color}20` : 'transparent',
                  border: `1px solid ${activeMetric === m.key ? m.color : 'rgba(255,255,255,0.1)'}`,
                  color: activeMetric === m.key ? m.color : '#64748b',
                }}>
                {m.label}
              </button>
            ))}
          </div>
          <span className="text-xs text-muted-foreground font-mono">SHOW:</span>
          {([24, 48, 96] as const).map(n => (
            <button key={n} onClick={() => setLimit(n)}
              className="px-2 py-1 rounded text-xs font-mono transition-all"
              style={{
                background: limit === n ? 'rgba(34,211,238,0.15)' : 'transparent',
                color: limit === n ? '#22d3ee' : '#64748b',
                border: `1px solid ${limit === n ? 'rgba(34,211,238,0.3)' : 'transparent'}`,
              }}>
              Last {n}
            </button>
          ))}
        </div>

        {/* Chart / Table */}
        {loading ? (
          <div className="glass-card p-10 flex items-center justify-center">
            <p className="text-muted-foreground text-sm">Loading historical data from Firebase...</p>
          </div>
        ) : history.length === 0 ? (
          <div className="glass-card p-10 flex flex-col items-center justify-center gap-3 text-center">
            <p className="text-muted-foreground text-sm">No historical data yet.</p>
            <p className="text-xs text-muted-foreground max-w-sm">
              Data will appear here as your ESP32 writes readings to{' '}
              <code className="text-cyan-400 bg-cyan-400/10 px-1 rounded">sensors/history</code> in Firebase.
            </p>
          </div>
        ) : view === 'chart' ? (
          <div className="glass-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-3 h-3 rounded-full" style={{ background: metricInfo.color }} />
              <h3 className="font-display font-semibold text-foreground">
                {metricInfo.label} {metricInfo.unit && `(${metricInfo.unit})`}
              </h3>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={chartData} margin={{ top: 5, right: 10, bottom: 5, left: -10 }}>
                <defs>
                  <linearGradient id="metricGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor={metricInfo.color} stopOpacity={0.25} />
                    <stop offset="95%" stopColor={metricInfo.color} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="time" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#141e2d', border: `1px solid ${metricInfo.color}30`, borderRadius: 8, fontSize: 12, color: '#f1f5f9' }}
                  formatter={(val: number) => [`${val.toFixed(2)} ${metricInfo.unit}`, metricInfo.label]}
                />
                <Area type="monotone" dataKey={activeMetric} stroke={metricInfo.color}
                  strokeWidth={2} fill="url(#metricGrad)" dot={false}
                  activeDot={{ r: 4, fill: metricInfo.color, stroke: '#080c10', strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(34,211,238,0.08)' }}>
                    {['Timestamp', 'AQI', 'Level', 'PM2.5', 'PM10', 'Temp', 'Humidity', 'CO'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-mono font-semibold text-muted-foreground uppercase tracking-wider">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {displayed.slice().reverse().map((row, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid rgba(34,211,238,0.04)' }}
                      className="hover:bg-white/5 transition-colors">
                      <td className="px-4 py-3 text-xs text-muted-foreground font-mono whitespace-nowrap">
                        {formatTimestamp(row.timestamp)}
                      </td>
                      <td className="px-4 py-3 font-mono font-bold" style={{ color: getAQIColor(row.aqi) }}>
                        {row.aqi}
                      </td>
                      <td className="px-4 py-3 text-xs" style={{ color: getAQIColor(row.aqi) }}>
                        {getAQILevel(row.aqi)}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-foreground">{row.pm25.toFixed(1)}</td>
                      <td className="px-4 py-3 font-mono text-xs text-foreground">{row.pm10.toFixed(1)}</td>
                      <td className="px-4 py-3 font-mono text-xs text-foreground">{row.temperature.toFixed(1)}°C</td>
                      <td className="px-4 py-3 font-mono text-xs text-foreground">{row.humidity.toFixed(0)}%</td>
                      <td className="px-4 py-3 font-mono text-xs text-foreground">{row.co.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </AppLayout>
  );
}
