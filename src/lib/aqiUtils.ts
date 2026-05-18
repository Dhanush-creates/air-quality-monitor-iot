export interface AqiMeta {
  label: string;
  color: string;        // Tailwind text class
  bg: string;           // Tailwind bg class
  border: string;       // Tailwind border class
  stroke: string;       // Hex color for SVG / recharts
  glow: string;         // box-shadow class
  advice: string;
}

export function getAqiMeta(aqi: number): AqiMeta {
  if (aqi <= 50)  return {
    label: 'Good', color: 'text-green-400', bg: 'bg-green-400/10',
    border: 'border-green-400/25', stroke: '#4ade80', glow: 'glow-green',
    advice: 'Air quality is satisfactory. Outdoor activities are safe.'
  };
  if (aqi <= 100) return {
    label: 'Moderate', color: 'text-yellow-400', bg: 'bg-yellow-400/10',
    border: 'border-yellow-400/25', stroke: '#facc15', glow: 'glow-amber',
    advice: 'Sensitive groups may experience minor discomfort outdoors.'
  };
  if (aqi <= 150) return {
    label: 'Poor', color: 'text-orange-400', bg: 'bg-orange-400/10',
    border: 'border-orange-400/25', stroke: '#fb923c', glow: '',
    advice: 'Everyone may begin to experience health effects. Limit outdoor exertion.'
  };
  if (aqi <= 200) return {
    label: 'Unhealthy', color: 'text-red-400', bg: 'bg-red-400/10',
    border: 'border-red-400/25', stroke: '#f87171', glow: 'glow-red',
    advice: 'Increased likelihood of adverse effects. Sensitive groups should avoid outdoors.'
  };
  if (aqi <= 300) return {
    label: 'Very Unhealthy', color: 'text-purple-400', bg: 'bg-purple-400/10',
    border: 'border-purple-400/25', stroke: '#c084fc', glow: '',
    advice: 'Health alert — everyone may experience serious effects. Stay indoors.'
  };
  return {
    label: 'Hazardous', color: 'text-red-600', bg: 'bg-red-600/10',
    border: 'border-red-600/25', stroke: '#dc2626', glow: 'glow-red',
    advice: 'Emergency conditions. Avoid all outdoor activity. Seal windows and doors.'
  };
}

/** Convert OpenWeatherMap AQI (1–5 scale) to approximate US AQI midpoint */
export function owAqiToUsAqi(owIndex: number): number {
  const map: Record<number, number> = { 1: 25, 2: 75, 3: 125, 4: 175, 5: 250 };
  return map[owIndex] ?? 0;
}
