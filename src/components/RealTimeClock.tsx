import { useState, useEffect } from 'react';

export default function RealTimeClock() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const date = now.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
  const time = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });

  return (
    <div className="text-right">
      <p className="font-mono text-xl font-semibold text-cyan-400 tracking-widest">{time}</p>
      <p className="text-xs text-slate-500 mt-0.5">{date}</p>
    </div>
  );
}
