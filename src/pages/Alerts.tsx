import { useState } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { useFirebaseSensor } from '@/hooks/useFirebaseSensor';
import { getAQIColor, getAQILevel } from '@/lib/aqi';
import { Bell, BellOff, Plus, Trash2, AlertTriangle } from 'lucide-react';

interface AlertRule {
  id: string;
  metric: string;
  condition: 'above' | 'below';
  threshold: number;
  active: boolean;
}

const DEFAULT_ALERTS: AlertRule[] = [
  { id: '1', metric: 'AQI',   condition: 'above', threshold: 150, active: true },
  { id: '2', metric: 'PM2.5', condition: 'above', threshold: 60,  active: true },
  { id: '3', metric: 'CO',    condition: 'above', threshold: 4,   active: false },
];

const METRICS = ['AQI', 'PM2.5', 'PM10', 'Temperature', 'Humidity', 'CO'];

function getMetricValue(data: Record<string, number> | null, metric: string): number | null {
  if (!data) return null;
  const map: Record<string, string> = {
    'AQI': 'aqi', 'PM2.5': 'pm25', 'PM10': 'pm10',
    'Temperature': 'temperature', 'Humidity': 'humidity', 'CO': 'co',
  };
  return data[map[metric]] ?? null;
}

export default function Alerts() {
  const { data } = useFirebaseSensor();
  const [alerts, setAlerts] = useState<AlertRule[]>(DEFAULT_ALERTS);
  const [adding, setAdding] = useState(false);
  const [newMetric, setNewMetric] = useState('AQI');
  const [newCondition, setNewCondition] = useState<'above' | 'below'>('above');
  const [newThreshold, setNewThreshold] = useState('');

  const sensorMap = data
    ? { aqi: data.aqi, pm25: data.pm25, pm10: data.pm10, temperature: data.temperature, humidity: data.humidity, co: data.co }
    : null;

  function addAlert() {
    if (!newThreshold) return;
    setAlerts(prev => [...prev, {
      id: Date.now().toString(), metric: newMetric,
      condition: newCondition, threshold: parseFloat(newThreshold), active: true,
    }]);
    setNewThreshold(''); setAdding(false);
  }

  function toggleAlert(id: string) {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, active: !a.active } : a));
  }

  function deleteAlert(id: string) {
    setAlerts(prev => prev.filter(a => a.id !== id));
  }

  return (
    <AppLayout>
      <div className="space-y-5">

        {/* Current readings reference */}
        {data && (
          <div className="glass-card p-4">
            <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-3">Current Sensor Readings</p>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              {[
                { label: 'AQI', value: data.aqi, color: getAQIColor(data.aqi) },
                { label: 'PM2.5', value: `${data.pm25.toFixed(1)} μg/m³`, color: '#ef4444' },
                { label: 'PM10', value: `${data.pm10.toFixed(1)} μg/m³`, color: '#f97316' },
                { label: 'Temp', value: `${data.temperature.toFixed(1)}°C`, color: '#f59e0b' },
                { label: 'Humidity', value: `${data.humidity.toFixed(0)}%`, color: '#22d3ee' },
                { label: 'CO', value: `${data.co.toFixed(2)} ppm`, color: '#a78bfa' },
              ].map(item => (
                <div key={item.label} className="text-center">
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                  <p className="text-sm font-mono font-bold mt-0.5" style={{ color: item.color }}>{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Alert Rules */}
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-display font-semibold text-foreground">Threshold Alerts</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Alerts trigger when sensor values cross these thresholds</p>
            </div>
            <button onClick={() => setAdding(true)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all"
              style={{ background: 'rgba(34,211,238,0.1)', border: '1px solid rgba(34,211,238,0.25)', color: '#22d3ee' }}>
              <Plus size={14} /> Add Alert
            </button>
          </div>

          <div className="space-y-3">
            {alerts.map(alert => {
              const currentVal = getMetricValue(sensorMap, alert.metric);
              const triggered = currentVal !== null && (
                alert.condition === 'above' ? currentVal > alert.threshold : currentVal < alert.threshold
              );

              return (
                <div key={alert.id}
                  className="flex items-center gap-4 p-4 rounded-xl transition-all"
                  style={{
                    background: triggered && alert.active ? 'rgba(239,68,68,0.08)' : '#0f1620',
                    border: `1px solid ${triggered && alert.active ? 'rgba(239,68,68,0.3)' : 'rgba(34,211,238,0.08)'}`,
                  }}>
                  {triggered && alert.active && (
                    <AlertTriangle size={15} className="text-red-400 flex-shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">
                      {alert.metric}{' '}
                      <span className="text-muted-foreground">{alert.condition}</span>{' '}
                      <span className="font-mono font-bold text-cyan-400">{alert.threshold}</span>
                    </p>
                    {currentVal !== null && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Current: <span className="font-mono" style={{ color: getAQIColor(alert.metric === 'AQI' ? currentVal : 100) }}>{currentVal.toFixed(1)}</span>
                        {triggered && alert.active && <span className="text-red-400 ml-2 font-semibold">⚡ TRIGGERED</span>}
                      </p>
                    )}
                  </div>
                  <button onClick={() => toggleAlert(alert.id)}
                    className="p-2 rounded-lg transition-all"
                    style={{ color: alert.active ? '#22d3ee' : '#475569' }}
                    title={alert.active ? 'Disable alert' : 'Enable alert'}>
                    {alert.active ? <Bell size={15} /> : <BellOff size={15} />}
                  </button>
                  <button onClick={() => deleteAlert(alert.id)}
                    className="p-2 rounded-lg transition-all text-muted-foreground hover:text-red-400">
                    <Trash2 size={15} />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Add alert form */}
          {adding && (
            <div className="mt-4 p-4 rounded-xl" style={{ background: '#141e2d', border: '1px solid rgba(34,211,238,0.15)' }}>
              <p className="text-sm font-semibold text-foreground mb-3">New Alert Rule</p>
              <div className="grid grid-cols-3 gap-3 mb-3">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Metric</label>
                  <select value={newMetric} onChange={e => setNewMetric(e.target.value)}
                    className="input-dark w-full text-sm">
                    {METRICS.map(m => <option key={m}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Condition</label>
                  <select value={newCondition} onChange={e => setNewCondition(e.target.value as 'above' | 'below')}
                    className="input-dark w-full text-sm">
                    <option value="above">Above</option>
                    <option value="below">Below</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Threshold</label>
                  <input type="number" value={newThreshold} onChange={e => setNewThreshold(e.target.value)}
                    placeholder="e.g. 150" className="input-dark w-full text-sm" />
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={addAlert}
                  className="px-4 py-2 rounded-lg text-sm font-semibold text-surface-deep"
                  style={{ background: '#22d3ee' }}>
                  Add
                </button>
                <button onClick={() => setAdding(false)}
                  className="px-4 py-2 rounded-lg text-sm text-muted-foreground"
                  style={{ border: '1px solid rgba(255,255,255,0.1)' }}>
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </AppLayout>
  );
}
