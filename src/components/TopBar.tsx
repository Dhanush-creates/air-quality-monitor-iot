import { useState, useRef, useEffect } from 'react';
import { Search, RefreshCw, X } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const pageTitles: Record<string, string> = {
  '/':        'Dashboard',
  '/history': 'Historical Data',
  '/alerts':  'Alerts',
  '/about':   'About',
};

interface TopBarProps {
  onRefresh?: () => void;
}

export function TopBar({ onRefresh }: TopBarProps) {
  const location = useLocation();
  const [search, setSearch] = useState('');
  const [spinning, setSpinning] = useState(false);

  const title = pageTitles[location.pathname] || 'AirPulse';

  function handleRefresh() {
    setSpinning(true);
    onRefresh?.();
    setTimeout(() => setSpinning(false), 1000);
  }

  return (
    <header className="fixed top-0 left-[240px] right-0 h-[60px] flex items-center gap-4 px-6 z-30"
      style={{ background: 'rgba(8,12,16,0.97)', borderBottom: '1px solid rgba(34,211,238,0.08)', backdropFilter: 'blur(12px)' }}>

      <h1 className="text-base font-display font-bold text-foreground w-36 shrink-0">{title}</h1>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Right controls */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground hidden sm:flex">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block animate-pulse" />
          Live Data
        </div>

        <button
          onClick={handleRefresh}
          className="p-2 rounded-lg text-muted-foreground hover:text-cyan-400 hover:bg-cyan-400/10 transition-all"
          title="Refresh"
        >
          <RefreshCw size={15} className={spinning ? 'animate-spin' : ''} />
        </button>

        {/* AQI Scale Legend */}
        <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-mono"
          style={{ background: '#0f1620', border: '1px solid rgba(34,211,238,0.08)' }}>
          {[
            { label: 'Good', color: '#22c55e' },
            { label: 'Mod', color: '#eab308' },
            { label: 'USG', color: '#f97316' },
            { label: 'UNH', color: '#ef4444' },
            { label: 'VU', color: '#8b5cf6' },
            { label: 'HAZ', color: '#dc2626' },
          ].map(({ label, color }) => (
            <span key={label} className="flex items-center gap-0.5" style={{ color }}>
              <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: color }} />
              {label}
            </span>
          ))}
        </div>
      </div>
    </header>
  );
}
