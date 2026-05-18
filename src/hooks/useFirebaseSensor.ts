import { useEffect, useState } from 'react';
import { ref, onValue, off, query, orderByKey, limitToLast } from 'firebase/database';
import { db } from '@/firebase';
import { calculatePM25AQI } from '@/lib/aqi';

export interface SensorReading {
  pm25: number;
  pm10: number;
  temperature: number;
  humidity: number;
  co: number;
  no2?: number;
  so2?: number;
  aqi: number;
  timestamp: number;
  location?: string;
}

export interface DeviceStatus {
  online: boolean;
  last_seen: number;
}

/** Real-time hook: listens to /sensors/current in Firebase */
export function useFirebaseSensor() {
  const [data, setData] = useState<SensorReading | null>(null);
  const [status, setStatus] = useState<DeviceStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const currentRef = ref(db, 'sensors/current');
    const statusRef = ref(db, 'sensors/status');

    const unsubCurrent = onValue(
      currentRef,
      (snap) => {
        setLoading(false);
        if (snap.exists()) {
          const raw = snap.val() as Partial<SensorReading>;
          const aqi = raw.aqi ?? calculatePM25AQI(raw.pm25 ?? 0);
          setData({ pm25: 0, pm10: 0, temperature: 0, humidity: 0, co: 0, aqi, timestamp: 0, ...raw });
          setError(null);
        } else {
          setData(null);
          setError('No sensor data found. Check that your ESP32 is sending data to Firebase at path: sensors/current');
        }
      },
      (err) => {
        setLoading(false);
        setError(`Firebase error: ${err.message}. Check your Firebase credentials in .env`);
      }
    );

    const unsubStatus = onValue(statusRef, (snap) => {
      if (snap.exists()) setStatus(snap.val() as DeviceStatus);
      else {
        // Infer online from current data timestamp
        setStatus(null);
      }
    });

    return () => {
      off(currentRef);
      off(statusRef);
    };
  }, []);

  // Derive online status from last timestamp if no explicit status node
  const isOnline =
    status?.online ??
    (data?.timestamp ? Date.now() / 1000 - data.timestamp < 120 : false);

  return { data, status, isOnline, loading, error };
}
