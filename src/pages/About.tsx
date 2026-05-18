import { AppLayout } from '@/components/AppLayout';
import { Cpu, Globe, Wifi, BookOpen, Code2, ExternalLink } from 'lucide-react';

const DATA_SOURCES = [
  {
    icon: Cpu,
    title: 'ESP32 Sensor Node',
    desc: 'Microcontroller reads PM2.5, PM10, Temperature, Humidity, and CO sensors. Sends data to Firebase Realtime Database every 30 seconds.',
    link: null,
    tag: 'Hardware',
    color: '#22d3ee',
  },
  {
    icon: Wifi,
    title: 'Firebase Realtime Database',
    desc: 'Google Firebase RTDB receives and stores sensor readings at /sensors/current and /sensors/history paths in real time.',
    link: 'https://firebase.google.com/docs/database',
    tag: 'Backend',
    color: '#f59e0b',
  },
  {
    icon: Globe,
    title: 'WAQI — World Air Quality Index',
    desc: 'Public API providing city-level air quality data from government monitoring stations worldwide. Used for city-wide reference AQI.',
    link: 'https://aqicn.org/api/',
    tag: 'Public API',
    color: '#22c55e',
  },
  {
    icon: BookOpen,
    title: 'US EPA AQI Standard',
    desc: 'AQI is calculated from PM2.5 concentration using official US EPA breakpoints (40 CFR Part 58 Appendix G).',
    link: 'https://www.airnow.gov/aqi/',
    tag: 'Standard',
    color: '#a78bfa',
  },
];

const TECH_STACK = [
  { label: 'Framework', value: 'React 18 + TypeScript' },
  { label: 'Build Tool', value: 'Vite' },
  { label: 'Styling', value: 'Tailwind CSS' },
  { label: 'Charts', value: 'Recharts' },
  { label: 'Database', value: 'Firebase Realtime DB' },
  { label: 'Mobile APK', value: 'Capacitor (Android)' },
  { label: 'City AQI', value: 'WAQI Public API' },
  { label: 'AQI Standard', value: 'US EPA PM2.5 Breakpoints' },
];

export default function About() {
  return (
    <AppLayout>
      <div className="space-y-5 max-w-4xl">

        {/* Hero */}
        <div className="glass-card p-6 animate-fade-up" style={{ animationFillMode: 'both' }}>
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0"
              style={{ background: 'rgba(34,211,238,0.15)', border: '1px solid rgba(34,211,238,0.3)' }}>
              <Cpu size={24} className="text-cyan-400" />
            </div>
            <div>
              <h2 className="text-2xl font-display font-bold text-foreground">AirPulse Monitor</h2>
              <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                A real-time air quality monitoring system built for the B.E. Final Year Project.
                An ESP32 microcontroller reads environmental sensor data and streams it to Firebase,
                which this web application displays with live charts and health advisories.
              </p>
              <div className="flex flex-wrap gap-2 mt-3">
                {['IoT', 'ESP32', 'Firebase', 'React', 'Android APK'].map(tag => (
                  <span key={tag} className="text-xs font-mono px-2 py-1 rounded-full"
                    style={{ background: 'rgba(34,211,238,0.1)', border: '1px solid rgba(34,211,238,0.2)', color: '#22d3ee' }}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Data Sources */}
        <div className="space-y-1">
          <h3 className="text-sm font-mono font-semibold text-muted-foreground uppercase tracking-wider px-1 mb-3">
            Data Sources & Architecture
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {DATA_SOURCES.map((src) => (
              <div key={src.title} className="glass-card p-5 animate-fade-up"
                style={{ animationFillMode: 'both', borderLeft: `3px solid ${src.color}` }}>
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                    style={{ background: `${src.color}15` }}>
                    <src.icon size={16} style={{ color: src.color }} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-sm font-display font-semibold text-foreground">{src.title}</h4>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded"
                        style={{ background: `${src.color}15`, color: src.color }}>
                        {src.tag}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{src.desc}</p>
                    {src.link && (
                      <a href={src.link} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-1 text-xs mt-2 transition-colors"
                        style={{ color: src.color }}>
                        Learn more <ExternalLink size={10} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Firebase path reference */}
        <div className="glass-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Code2 size={16} className="text-cyan-400" />
            <h3 className="font-display font-semibold text-foreground">ESP32 Firebase Path Reference</h3>
          </div>
          <pre className="text-xs text-cyan-400 font-mono leading-relaxed p-4 rounded-xl overflow-x-auto"
            style={{ background: '#080c10', border: '1px solid rgba(34,211,238,0.1)' }}>
{`Firebase Realtime Database structure:

sensors/
├── current/          ← ESP32 writes here every 30s
│   ├── pm25          (float, μg/m³)
│   ├── pm10          (float, μg/m³)
│   ├── temperature   (float, °C)
│   ├── humidity      (float, %)
│   ├── co            (float, ppm)
│   ├── aqi           (int, calculated)
│   ├── timestamp     (Unix timestamp)
│   └── location      (string, e.g. "Lab Room 203")
├── history/          ← ESP32 pushes entries here
│   └── {auto_id}/   (same fields as current)
└── status/           ← Optional: device health
    ├── online        (boolean)
    └── last_seen     (Unix timestamp)`}
          </pre>
        </div>

        {/* Tech Stack */}
        <div className="glass-card p-5">
          <h3 className="font-display font-semibold text-foreground mb-4">Technology Stack</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {TECH_STACK.map(item => (
              <div key={item.label} className="p-3 rounded-xl"
                style={{ background: '#0f1620', border: '1px solid rgba(34,211,238,0.06)' }}>
                <p className="text-xs text-muted-foreground font-mono">{item.label}</p>
                <p className="text-sm font-semibold text-foreground mt-1">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </AppLayout>
  );
}
