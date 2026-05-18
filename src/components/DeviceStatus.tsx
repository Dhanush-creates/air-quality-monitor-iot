import { Wifi, WifiOff, Clock } from 'lucide-react';
import { timeAgo } from '@/lib/aqi';

interface DeviceStatusProps {
  isOnline: boolean;
  lastSeen?: number;
  location?: string;
}

export function DeviceStatus({ isOnline, lastSeen, location }: DeviceStatusProps) {
  return (
    <div
      className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm"
      style={{
        background: isOnline ? 'rgba(34,197,94,0.08)' : 'rgba(239,68,68,0.08)',
        border: `1px solid ${isOnline ? 'rgba(34,197,94,0.25)' : 'rgba(239,68,68,0.25)'}`,
      }}
    >
      <div className="flex items-center gap-2">
        {isOnline ? (
          <Wifi size={15} className="text-green-400" />
        ) : (
          <WifiOff size={15} className="text-red-400" />
        )}
        <span
          className="font-semibold font-mono text-xs"
          style={{ color: isOnline ? '#4ade80' : '#f87171' }}
        >
          ESP32 {isOnline ? 'ONLINE' : 'OFFLINE'}
        </span>
      </div>
      <div className="w-px h-4 bg-white/10" />
      {location && (
        <>
          <span className="text-muted-foreground text-xs truncate max-w-[120px]">{location}</span>
          <div className="w-px h-4 bg-white/10" />
        </>
      )}
      {lastSeen ? (
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock size={11} /> {timeAgo(lastSeen)}
        </span>
      ) : (
        <span className="text-xs text-muted-foreground">No data received yet</span>
      )}
      {isOnline && (
        <span
          className="ml-auto w-2 h-2 rounded-full bg-green-400 animate-pulse"
          style={{ boxShadow: '0 0 6px #4ade80' }}
        />
      )}
    </div>
  );
}
