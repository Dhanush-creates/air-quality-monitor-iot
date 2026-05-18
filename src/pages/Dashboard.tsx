import { useState } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { AQIGauge } from '@/components/AQIGauge';
import { AQIBadge } from '@/components/AQIBadge';
import { DeviceStatus } from '@/components/DeviceStatus';
import { useFirebaseSensor } from '@/hooks/useFirebaseSensor';
import { useSensorHistory } from '@/hooks/useSensorHistory';
import { useWAQI } from '@/hooks/useWAQI';
import { getAQIColor, getAQIHealthMessage, getAQILevel, formatTimestamp } from '@/lib/aqi';
import {
  Wind, Droplets, Thermometer, AlertCircle, RefreshCw,
  Activity, Gauge, Flame, Leaf
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts';

// Skeleton loader for metric cards
function SkeletonCard() {
  return (
    <div className="glass-card p-4 animate-pulse">
      <div className="h-3 w-16 rounded bg-white/10 mb-3" />
      <div className="h-7 w-24 rounded bg-white/10 mb-2" />
      <div className="h-2 rounded-full bg-white/10" />
    </div>
  );
}

// Metric card for a single pollutant reading
function MetricCard({
  label, value, unit, sublabel, color, icon: Icon,
}: {
  label: string; value: number | string; unit: string;
  sublabel?: string; color?: string; icon?: React.ElementType;
}) {
  const c = color || '#22d3ee';
  return (
    <div className="glass-card p-4 flex flex-col gap-1" style={{ borderTop: `2px solid ${c}` }}>
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-mono uppercase tracking-wide">
        {Icon && <Icon size={11} style={{ color: c }} />}
        {label}
      </div>
      <div className="text-2xl font-display font-bold" style={{ color: c }}>
        {typeof value === 'number' ? value.toFixed(1) : value}
        <span className="text-sm font-mono font-normal text-muted-foreground ml-1">{unit}</span>
      </div>
      {sublabel && <p className="text-xs text-muted-foreground">{sublabel}</p>}
    </div>
  );
}

export default function Dashboard() {
  const { data, isOnline, loading, error } = useFirebaseSensor();
  const { history } = useSensorHistory(48);
  const { data: cityAqi } = useWAQI(data?.location || 'Chennai');
  const [timeRange, setTimeRange] = useState<'1H' | '6H' | '24H'>('6H');

  // Filter history by selected time range
  const now = Date.now() / 1000;
  const rangeSeconds = timeRange === '1H' ? 3600 : timeRange === '6H' ? 21600 : 86400;
  const chartData = history
    .filter(h => now - h.timestamp <= rangeSeconds)
    .map(h => ({
      time: new Date(h.timestamp * 1000).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }),
      aqi: h.aqi,
      pm25: h.pm25,
      temp: h.temperature,
    }));

  const aqi = data?.aqi ?? 0;
  const aqiColor = getAQIColor(aqi);
  const aqiLevel = getAQILevel(aqi);

  return (
    <AppLayout>
      <div className="space-y-5">

        {/* Device Status Bar */}
        <DeviceStatus
          isOnline={isOnline}
          lastSeen={data?.timestamp}
          location={data?.location}
        />

        {/* Error state */}
        {error && !loading && (
          <div className="flex items-start gap-3 p-4 rounded-xl"
            style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)' }}>
            <AlertCircle size={16} className="text-red-400 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-red-400">Firebase Connection Error</p>
              <p className="text-xs text-muted-foreground mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Hero — AQI */}
        <div className="glass-card p-6 animate-fade-up" style={{ animationFillMode: 'both' }}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <div>
                <h2 className="text-3xl font-display font-bold text-foreground">
                  {loading ? 'Connecting...' : data?.location || 'Sensor Reading'}
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  {data?.timestamp ? formatTimestamp(data.timestamp) : 'Waiting for data...'}
                </p>
              </div>

              {loading ? (
                <div className="h-10 w-40 rounded-full bg-white/10 animate-pulse" />
              ) : (
                <AQIBadge aqi={aqi} size="lg" pulsing />
              )}

              <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
                {loading ? 'Loading sensor data...' : getAQIHealthMessage(aqi)}
              </p>

              {/* Weather-like quick stats */}
              {data && (
                <div className="flex flex-wrap gap-2">
                  {[
                    { icon: Thermometer, label: `${data.temperature.toFixed(1)}°C` },
                    { icon: Droplets, label: `${data.humidity.toFixed(0)}% RH` },
                    { icon: Wind, label: `CO ${data.co.toFixed(2)} ppm` },
                  ].map(({ icon: Icon, label }) => (
                    <div key={label}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
                      style={{ background: '#141e2d', border: '1px solid rgba(34,211,238,0.12)', color: '#94a3b8' }}
                    >
                      <Icon size={12} className="text-cyan-400" /> {label}
                    </div>
                  ))}
                </div>
              )}

              {/* City comparison from WAQI */}
              {cityAqi && (
                <div className="flex items-center gap-3 p-3 rounded-lg text-xs"
                  style={{ background: '#0f1620', border: '1px solid rgba(34,211,238,0.1)' }}>
                  <Activity size={13} className="text-cyan-400 flex-shrink-0" />
                  <span className="text-muted-foreground">
                    <span className="text-foreground font-semibold">{cityAqi.city?.name}</span> city-wide AQI:
                  </span>
                  <span className="font-mono font-bold" style={{ color: getAQIColor(cityAqi.aqi) }}>
                    {cityAqi.aqi}
                  </span>
                  <span className="text-muted-foreground">({getAQILevel(cityAqi.aqi)})</span>
                  <span className="ml-auto text-muted-foreground/60">via WAQI</span>
                </div>
              )}
            </div>

            {/* AQI Gauge */}
            <div className="flex justify-center">
              {loading ? (
                <div className="w-[260px] h-[260px] rounded-full bg-white/5 animate-pulse" />
              ) : (
                <AQIGauge aqi={aqi} size={260} />
              )}
            </div>
          </div>
        </div>

        {/* Pollutant Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
            : [
                { label: 'PM2.5', value: data?.pm25 ?? 0, unit: 'μg/m³', color: getAQIColor(data?.aqi ?? 0), icon: Activity },
                { label: 'PM10',  value: data?.pm10 ?? 0, unit: 'μg/m³', color: '#f97316', icon: Leaf },
                { label: 'CO',    value: data?.co ?? 0,   unit: 'ppm',   color: '#ef4444', icon: Flame },
                { label: 'Temp',  value: data?.temperature ?? 0, unit: '°C', color: '#f59e0b', icon: Thermometer },
                { label: 'Humidity', value: data?.humidity ?? 0, unit: '%', color: '#22d3ee', icon: Droplets },
                { label: 'AQI', value: data?.aqi ?? 0, unit: '', color: aqiColor, icon: Gauge },
              ].map((m, i) => (
                <div key={m.label} className="animate-fade-up"
                  style={{ animationDelay: `${i * 60}ms`, animationFillMode: 'both' }}>
                  <MetricCard {...m} />
                </div>
              ))
          }
        </div>

        {/* AQI Trend Chart */}
        <div className="glass-card p-5 animate-fade-up" style={{ animationDelay: '400ms', animationFillMode: 'both' }}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display font-semibold text-foreground">AQI Trend</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Real-time data from ESP32 sensor</p>
            </div>
            <div className="flex gap-1">
              {(['1H', '6H', '24H'] as const).map(t => (
                <button key={t} onClick={() => setTimeRange(t)}
                  className="px-3 py-1 rounded text-xs font-mono font-semibold transition-all"
                  style={{
                    background: timeRange === t ? '#22d3ee' : 'rgba(34,211,238,0.08)',
                    color: timeRange === t ? '#080c10' : '#64748b',
                    border: `1px solid ${timeRange === t ? '#22d3ee' : 'rgba(34,211,238,0.15)'}`,
                  }}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          {chartData.length === 0 ? (
            <div className="h-[200px] flex items-center justify-center text-muted-foreground text-sm">
              {loading ? 'Loading chart data...' : 'No history data for this time range yet. Data will appear as ESP32 sends readings.'}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={chartData} margin={{ top: 5, right: 10, bottom: 5, left: -10 }}>
                <defs>
                  <linearGradient id="aqiGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#22d3ee" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="time" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} domain={[0, 'auto']} />
                <Tooltip
                  contentStyle={{ background: '#141e2d', border: '1px solid rgba(34,211,238,0.2)', borderRadius: 8, fontSize: 12, color: '#f1f5f9' }}
                  formatter={(val: number) => [`AQI: ${val}`, '']}
                />
                <Area type="monotone" dataKey="aqi" stroke="#22d3ee" strokeWidth={2}
                  fill="url(#aqiGrad)" dot={false}
                  activeDot={{ r: 4, fill: '#22d3ee', stroke: '#080c10', strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Health Advisory */}
        {data && (
          <div className="glass-card p-5 animate-fade-up" style={{ animationDelay: '500ms', animationFillMode: 'both' }}>
            <h3 className="font-display font-semibold text-foreground mb-3">Health Advisory</h3>
            <div className="flex items-start gap-4 p-4 rounded-xl"
              style={{ background: `${aqiColor}10`, border: `1px solid ${aqiColor}30` }}>
              <div className="w-3 h-3 rounded-full mt-1 flex-shrink-0 animate-pulse"
                style={{ background: aqiColor, boxShadow: `0 0 8px ${aqiColor}` }} />
              <div>
                <p className="text-sm font-semibold" style={{ color: aqiColor }}>
                  {aqiLevel} — AQI {aqi}
                </p>
                <p className="text-sm text-muted-foreground mt-1">{getAQIHealthMessage(aqi)}</p>
              </div>
            </div>
          </div>
        )}

      </div>
    </AppLayout>
  );
}
