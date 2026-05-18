// AQI calculation utilities — US EPA standard breakpoints

export type AQILevel =
  | 'Good'
  | 'Moderate'
  | 'Unhealthy for Sensitive Groups'
  | 'Unhealthy'
  | 'Very Unhealthy'
  | 'Hazardous';

interface Breakpoint {
  cLow: number; cHigh: number;
  iLow: number; iHigh: number;
}

const PM25_BP: Breakpoint[] = [
  { cLow: 0.0,   cHigh: 12.0,  iLow: 0,   iHigh: 50  },
  { cLow: 12.1,  cHigh: 35.4,  iLow: 51,  iHigh: 100 },
  { cLow: 35.5,  cHigh: 55.4,  iLow: 101, iHigh: 150 },
  { cLow: 55.5,  cHigh: 150.4, iLow: 151, iHigh: 200 },
  { cLow: 150.5, cHigh: 250.4, iLow: 201, iHigh: 300 },
  { cLow: 250.5, cHigh: 350.4, iLow: 301, iHigh: 400 },
  { cLow: 350.5, cHigh: 500.4, iLow: 401, iHigh: 500 },
];

export function calculatePM25AQI(pm25: number): number {
  const c = Math.round(pm25 * 10) / 10;
  const bp = PM25_BP.find(b => c >= b.cLow && c <= b.cHigh);
  if (!bp) return Math.min(Math.round(pm25), 500);
  return Math.round(((bp.iHigh - bp.iLow) / (bp.cHigh - bp.cLow)) * (c - bp.cLow) + bp.iLow);
}

export function getAQILevel(aqi: number): AQILevel {
  if (aqi <= 50)  return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
  if (aqi <= 200) return 'Unhealthy';
  if (aqi <= 300) return 'Very Unhealthy';
  return 'Hazardous';
}

export function getAQIColor(aqi: number): string {
  if (aqi <= 50)  return '#22c55e';
  if (aqi <= 100) return '#eab308';
  if (aqi <= 150) return '#f97316';
  if (aqi <= 200) return '#ef4444';
  if (aqi <= 300) return '#8b5cf6';
  return '#dc2626';
}

export function getAQIHealthMessage(aqi: number): string {
  if (aqi <= 50)  return 'Air quality is satisfactory. Outdoor activities are safe for everyone.';
  if (aqi <= 100) return 'Acceptable air quality. Unusually sensitive individuals may experience minor discomfort.';
  if (aqi <= 150) return 'Sensitive groups should reduce prolonged outdoor exertion. Consider wearing a mask.';
  if (aqi <= 200) return 'Everyone may experience health effects. Limit prolonged outdoor activities.';
  if (aqi <= 300) return 'Health alert — everyone may experience serious health effects. Avoid outdoor activities.';
  return 'Emergency conditions. Entire population likely to be affected. Stay indoors with windows closed.';
}

export function formatTimestamp(ts: number): string {
  if (!ts) return 'N/A';
  return new Date(ts * 1000).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true,
  });
}

export function timeAgo(ts: number): string {
  const diff = Math.floor(Date.now() / 1000) - ts;
  if (diff < 60)   return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}
