import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';
import { useState } from 'react';
import { getAqiMeta } from '../lib/aqiUtils';

interface Props { aqi: number; }

export default function HazardBanner({ aqi }: Props) {
  const [dismissed, setDismissed] = useState(false);
  const show = aqi > 150 && !dismissed;
  const meta = getAqiMeta(aqi);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="hazard"
          initial={{ opacity: 0, y: -16, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -16, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 120, damping: 16 }}
          className={`relative flex items-start gap-4 rounded-2xl p-4 border ${meta.bg} ${meta.border} glow-red overflow-hidden`}
        >
          {/* Animated scan line */}
          <motion.div
            className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-red-400/60 to-transparent"
            animate={{ x: ['-100%', '100%'] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'linear' }}
          />

          <div className={`shrink-0 p-2.5 rounded-xl ${meta.bg} border ${meta.border}`}>
            <AlertTriangle className={`${meta.color} animate-pulse`} size={22} />
          </div>

          <div className="flex-1 min-w-0">
            <p className={`font-display font-bold text-base ${meta.color}`}>
              ⚠ {meta.label} Air Quality Detected — AQI {aqi}
            </p>
            <p className="text-sm text-slate-400 mt-0.5">{meta.advice}</p>
          </div>

          <button
            onClick={() => setDismissed(true)}
            className="shrink-0 p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-slate-700/50 transition-colors"
            aria-label="Dismiss alert"
          >
            <X size={16} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
