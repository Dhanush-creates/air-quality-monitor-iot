import { useEffect, useState } from 'react';
import { ref, onValue, off, query, orderByChild, limitToLast } from 'firebase/database';
import { db } from '@/firebase';
import { SensorReading } from './useFirebaseSensor';
import { calculatePM25AQI } from '@/lib/aqi';

/** Fetches last N historical readings from /sensors/history */
export function useSensorHistory(limit = 48) {
  const [history, setHistory] = useState<SensorReading[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const histRef = query(
      ref(db, 'sensors/history'),
      limitToLast(limit)
    );

    const unsub = onValue(histRef, (snap) => {
      setLoading(false);
      if (snap.exists()) {
        const raw = snap.val() as Record<string, Partial<SensorReading>>;
        const arr = Object.values(raw).map((r) => ({
          pm25: 0, pm10: 0, temperature: 0, humidity: 0, co: 0, aqi: 0, timestamp: 0,
          ...r,
          aqi: r.aqi ?? calculatePM25AQI(r.pm25 ?? 0),
        })) as SensorReading[];
        arr.sort((a, b) => a.timestamp - b.timestamp);
        setHistory(arr);
      } else {
        setHistory([]);
      }
    });

    return () => off(histRef);
  }, [limit]);

  return { history, loading };
}
