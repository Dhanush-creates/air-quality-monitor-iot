import { useEffect, useState } from 'react';
import { MapPin, Globe, ArrowUp, ArrowDown, Minus } from 'lucide-react';
import { owAqiToUsAqi, getAqiMeta } from '../lib/aqiUtils';

interface Props { localAqi: number; }

interface OnlineAqiState {
  aqi: number | null;
  city: string;
  loading: boolean;
  error: string | null;
}

const OW_KEY = import.meta.env.VITE_OPENWEATHER_KEY;

export default function NearbyAQI({ localAqi }: Props) {
  const [online, setOnline] = useState<OnlineAqiState>({ aqi: null, city: '', loading: true, error: null });

  useEffect(() => {
    if (!OW_KEY || OW_KEY === 'your_key_here') {
      setOnline({ aqi: null, city: '', loading: false, error: 'Add VITE_OPENWEATHER_KEY to .env to enable nearby AQI.' });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const { latitude: lat, longitude: lon } = coords;

          // Reverse geocode city name
          const geoRes  = await fetch(`https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${OW_KEY}`);
          const geoData = await geoRes.json();
          const city = geoData[0]?.name ?? 'Nearby';

          // Air pollution AQI
          const aqiRes  = await fetch(`https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${OW_KEY}`);
          const aqiData = await aqiRes.json();
          const owIndex = aqiData?.list?.[0]?.main?.aqi ?? null;

          if (owIndex === null) throw new Error('No data from OpenWeather');
          const usAqi = owAqiToUsAqi(owIndex);
          setOnline({ aqi: usAqi, city, loading: false, error: null });
        } catch (e: any) {
          setOnline({ aqi: null, city: '', loading: false, error: e.message ?? 'Failed to fetch online AQI.' });
        }
      },
      (err) => {
        setOnline({ aqi: null, city: '', loading: false, error: `Location access denied: ${err.message}` });
      }
    );
  }, []);

  const diff = (online.aqi !== null) ? localAqi - online.aqi : null;

  const DiffBadge = () => {
    if (diff === null) return null;
    if (diff > 5)  return <span className="flex items-center gap-1 text-red-400 font-semibold text-sm"><ArrowUp size={13}/> {diff} worse</span>;
    if (diff < -5) return <span className="flex items-center gap-1 text-green-400 font-semibold text-sm"><ArrowDown size={13}/> {Math.abs(diff)} better</span>;
    return <span className="flex items-center gap-1 text-slate-400 font-semibold text-sm"><Minus size={13}/> Similar</span>;
  };

  return (
    <div className="glass-card p-6">
      <div className="flex items-center gap-2 mb-5">
        <Globe size={16} className="text-cyan-400" />
        <h3 className="font-display font-bold text-white text-base">Nearby Online AQI</h3>
        <span className="ml-auto text-xs text-slate-500 px-2 py-0.5 bg-slate-800 rounded-md border border-slate-700">OpenWeather</span>
      </div>

      {online.loading ? (
        <div className="flex items-center gap-3 text-slate-500 text-sm">
          <div className="w-4 h-4 rounded-full border-2 border-cyan-500/30 border-t-cyan-500 animate-spin" />
          Detecting location…
        </div>
      ) : online.error ? (
        <p className="text-xs text-slate-500 leading-relaxed">{online.error}</p>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {/* Local */}
          <div className="glass-card-elevated rounded-xl p-4 text-center">
            <div className="flex items-center justify-center gap-1 text-xs text-slate-500 mb-2">
              <MapPin size={10} /> Local Sensor
            </div>
            <p className={`text-3xl font-black font-display ${getAqiMeta(localAqi).color}`}>{localAqi}</p>
            <p className={`text-xs font-semibold mt-1 ${getAqiMeta(localAqi).color}`}>{getAqiMeta(localAqi).label}</p>
          </div>

          {/* Diff */}
          <div className="glass-card-elevated rounded-xl p-4 flex flex-col items-center justify-center gap-1 text-center">
            <p className="text-xs text-slate-500 mb-1">Difference</p>
            <DiffBadge />
            <p className="text-xs text-slate-600 mt-1">{diff !== null ? (diff > 0 ? 'Your air is worse' : diff < 0 ? 'Your air is better' : 'Same level') : '—'}</p>
          </div>

          {/* Online */}
          <div className="glass-card-elevated rounded-xl p-4 text-center">
            <div className="flex items-center justify-center gap-1 text-xs text-slate-500 mb-2">
              <Globe size={10} /> {online.city}
            </div>
            <p className={`text-3xl font-black font-display ${getAqiMeta(online.aqi!).color}`}>{online.aqi}</p>
            <p className={`text-xs font-semibold mt-1 ${getAqiMeta(online.aqi!).color}`}>{getAqiMeta(online.aqi!).label}</p>
          </div>
        </div>
      )}
    </div>
  );
}
