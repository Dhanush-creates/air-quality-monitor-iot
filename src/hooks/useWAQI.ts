import { useEffect, useState } from 'react';

const WAQI_TOKEN = import.meta.env.VITE_WAQI_TOKEN || 'demo';

export interface WAQIData {
  aqi: number;
  city: { name: string; url: string };
  dominentpol: string;
  time: { s: string; v: number };
  iaqi: {
    pm25?: { v: number };
    pm10?: { v: number };
    no2?: { v: number };
    o3?: { v: number };
    co?: { v: number };
    so2?: { v: number };
    t?: { v: number };
    h?: { v: number };
    w?: { v: number };
  };
  attributions: { url: string; name: string }[];
}

/** Fetches city-level AQI from WAQI public API */
export function useWAQI(city: string) {
  const [data, setData] = useState<WAQIData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!city) return;
    setLoading(true);
    setError(null);

    const controller = new AbortController();
    fetch(
      `https://api.waqi.info/feed/${encodeURIComponent(city)}/?token=${WAQI_TOKEN}`,
      { signal: controller.signal }
    )
      .then((r) => r.json())
      .then((json) => {
        if (json.status === 'ok') {
          setData(json.data as WAQIData);
        } else {
          setError('City AQI data unavailable');
        }
        setLoading(false);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError('Unable to fetch city AQI');
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [city]);

  return { data, loading, error };
}
