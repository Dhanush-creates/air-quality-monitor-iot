import { useEffect, useState } from 'react';
import { ref, onValue } from 'firebase/database';
import { db } from './firebase';
import { motion } from 'framer-motion';
import { Thermometer, Droplets, Wind, Flame, Wifi, WifiOff, RefreshCw } from 'lucide-react';

import GaugeMeter    from './components/GaugeMeter';
import SensorCard    from './components/SensorCard';
import AQIChart      from './components/AQIChart';
import HazardBanner  from './components/HazardBanner';
import RealTimeClock from './components/RealTimeClock';
import NearbyAQI     from './components/NearbyAQI';
import { getAqiMeta } from './lib/aqiUtils';

/* ─── Types ─────────────────────────────────────────── */
interface SensorData {
  aqi:         number;
  temperature: number;
  humidity:    number;
  gas:         number;
  dust:        number;
  status:      string;
}

interface HistoryPoint { time: string; aqi: number; }

/* ─── Helpers ────────────────────────────────────────── */
function parseData(val: Record<string, any>): SensorData {
  return {
    aqi:         Number(val.aqi         ?? val.AQI         ?? 0),
    temperature: Number(val.temperature ?? val.Temperature ?? val.temp ?? 0),
    humidity:    Number(val.humidity    ?? val.Humidity    ?? val.hum  ?? 0),
    gas:         Number(val.gas         ?? val.gasValue    ?? val.Gas  ?? 0),
    dust:        Number(val.dust        ?? val.dustValue   ?? val.Dust ?? 0),
    status:      String(val.status      ?? val.Status      ?? ''),
  };
}

/* ─── App ────────────────────────────────────────────── */
export default function App() {
  const [data,      setData]      = useState<SensorData | null>(null);
  const [history,   setHistory]   = useState<HistoryPoint[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [connected, setConnected] = useState(false);
  const [lastSeen,  setLastSeen]  = useState<Date | null>(null);

  useEffect(() => {
    /* Firebase connection state */
    const unsubConn = onValue(ref(db, '.info/connected'), snap => {
      setConnected(snap.val() === true);
    });

    /* Live sensor data */
    const unsubData = onValue(ref(db, 'airQuality'), snap => {
      setLoading(false);
      if (!snap.exists()) return;

      const parsed = parseData(snap.val() as Record<string, any>);
      setData(parsed);
      setLastSeen(new Date());

      setHistory(prev => {
        const t = new Date().toLocaleTimeString('en-IN', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
        // Deduplicate same-second entries
        if (prev.at(-1)?.time === t) {
          return prev.map((p, i) => i === prev.length - 1 ? { ...p, aqi: parsed.aqi } : p);
        }
        return [...prev, { time: t, aqi: parsed.aqi }].slice(-20);
      });
    });

    return () => { unsubConn(); unsubData(); };
  }, []);

  const meta = data ? getAqiMeta(data.aqi) : null;

  return (
    <div className="min-h-screen bg-[#080c10] text-slate-100 antialiased">
      {/* ── Header ─────────────────────────────────────── */}
      <header className="sticky top-0 z-30 backdrop-blur-xl border-b border-cyan-400/10 bg-[#080c10]/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          {/* Logo */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0">
              <Wind size={16} className="text-cyan-400" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display font-extrabold text-lg text-white leading-none tracking-tight truncate">
                Clarity<span className="text-cyan-400">Air</span>
              </h1>
              <p className="text-xs text-slate-500 leading-none mt-0.5 hidden sm:block">Air Quality Monitor</p>
            </div>
          </div>

          {/* Centre: connection badge */}
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors
            ${connected
              ? 'bg-green-500/10 text-green-400 border-green-500/20'
              : 'bg-red-500/10  text-red-400  border-red-500/20'}`}
          >
            {connected ? <Wifi size={13} /> : <WifiOff size={13} />}
            <span className="hidden sm:inline">{connected ? 'Connected' : 'Disconnected'}</span>
            <span className="sm:hidden">{connected ? 'Live' : 'Off'}</span>
          </div>

          {/* Right: clock */}
          <RealTimeClock />
        </div>
      </header>

      {/* ── Main content ────────────────────────────────── */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        {/* Hazard banner */}
        {data && <HazardBanner aqi={data.aqi} />}

        {/* Last updated bar */}
        {lastSeen && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <RefreshCw size={11} className="animate-spin-slow" />
            Last updated: <span className="font-mono text-slate-400">{lastSeen.toLocaleTimeString('en-IN')}</span>
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="flex flex-col items-center justify-center h-72 gap-4">
            <div className="w-12 h-12 rounded-full border-2 border-cyan-400/20 border-t-cyan-400 animate-spin" />
            <p className="text-slate-500 text-sm animate-pulse">Connecting to Firebase…</p>
          </div>
        )}

        {!loading && !data && (
          <div className="glass-card flex flex-col items-center justify-center h-64 gap-3 text-slate-500">
            <Wind size={44} strokeWidth={1} />
            <p>No sensor data yet</p>
            <p className="text-xs">Waiting for ESP32 to push to <code className="text-cyan-400">airQuality/</code></p>
          </div>
        )}

        {!loading && data && meta && (
          <>
            {/* ── Row 1: Gauge + Status ─────────────────── */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <motion.div
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 80, damping: 14 }}
                className={`glass-card p-8 flex flex-col items-center justify-center gap-2 md:col-span-1 ${meta.glow}`}
              >
                <GaugeMeter value={data.aqi} />
              </motion.div>

              {/* Status breakdown */}
              <motion.div
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15, type: 'spring', stiffness: 80 }}
                className="glass-card p-6 md:col-span-2 flex flex-col justify-between gap-6"
              >
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold mb-2">Current Status</p>
                  <p className={`font-display font-extrabold text-4xl ${meta.color}`}>{meta.label}</p>
                  <p className="text-slate-400 text-sm mt-2 leading-relaxed">{meta.advice}</p>
                </div>

                {/* Status from ESP32 if present */}
                {data.status && (
                  <div className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border ${meta.bg} ${meta.border}`}>
                    <span className="text-xs text-slate-400 font-mono">ESP32 Status:</span>
                    <span className={`text-sm font-bold ${meta.color}`}>{data.status}</span>
                  </div>
                )}

                {/* Mini stats */}
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'Good',      range: '0–50',    color: 'bg-green-400'  },
                    { label: 'Moderate',  range: '51–100',  color: 'bg-yellow-400' },
                    { label: 'Poor',      range: '101–150', color: 'bg-orange-400' },
                    { label: 'Unhealthy', range: '151–200', color: 'bg-red-400'    },
                    { label: 'V. Unhealthy', range: '201–300', color: 'bg-purple-400' },
                    { label: 'Hazardous', range: '300+',    color: 'bg-red-700'    },
                  ].map(s => (
                    <div key={s.label} className="flex items-center gap-1.5 text-xs text-slate-500">
                      <span className={`w-2 h-2 rounded-full ${s.color} shrink-0`} />
                      <span className="truncate">{s.label}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* ── Row 2: Sensor cards ───────────────────── */}
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <SensorCard
                title="Temperature"
                value={data.temperature.toFixed(1)}
                unit="°C"
                icon={<Thermometer size={20} />}
                iconBg="bg-orange-500/10 text-orange-400"
                delay={0.1}
                sub={data.temperature > 35 ? '⚠ High' : data.temperature < 15 ? '⚠ Cold' : 'Normal range'}
              />
              <SensorCard
                title="Humidity"
                value={data.humidity.toFixed(1)}
                unit="%"
                icon={<Droplets size={20} />}
                iconBg="bg-blue-500/10 text-blue-400"
                delay={0.2}
                sub={data.humidity > 70 ? '⚠ Very humid' : data.humidity < 30 ? '⚠ Very dry' : 'Comfortable'}
              />
              <SensorCard
                title="Gas (MQ)"
                value={Math.round(data.gas)}
                unit="ppm"
                icon={<Flame size={20} />}
                iconBg="bg-purple-500/10 text-purple-400"
                delay={0.3}
                sub={data.gas > 1000 ? '⚠ Elevated' : 'Normal'}
              />
              <SensorCard
                title="Dust"
                value={data.dust.toFixed(2)}
                unit="μg/m³"
                icon={<Wind size={20} />}
                iconBg="bg-teal-500/10 text-teal-400"
                delay={0.4}
                sub={data.dust > 35 ? '⚠ Elevated PM' : 'Clean air'}
              />
            </div>

            {/* ── Row 3: Chart ──────────────────────────── */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <AQIChart history={history} currentAqi={data.aqi} />
            </motion.div>

            {/* ── Row 4: Nearby AQI comparison ─────────── */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <NearbyAQI localAqi={data.aqi} />
            </motion.div>
          </>
        )}
      </main>

      {/* ── Footer ─────────────────────────────────────── */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 py-6 border-t border-slate-800/50 text-xs text-slate-600 flex flex-col sm:flex-row items-center justify-between gap-2">
        <span>ClarityAir — Real-time Air Quality Monitor</span>
        <span className="font-mono">Firebase Realtime DB · ESP32 Sensor</span>
      </footer>
    </div>
  );
}
