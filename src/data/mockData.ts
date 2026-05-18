/**
 * mockData.ts — LEGACY FILE
 *
 * All mock data has been removed. Real data is now fetched from:
 *  - Firebase Realtime Database (ESP32 sensor readings)
 *  - WAQI API (city-level AQI)
 *
 * AQI utility functions have moved to: src/lib/aqi.ts
 * Re-exported here for backward compatibility with any remaining imports.
 */
export {
  getAQIColor,
  getAQILevel,
  calculatePM25AQI as getAQIColorClass,
  formatTimestamp,
} from '@/lib/aqi';

export type { AQILevel } from '@/lib/aqi';
