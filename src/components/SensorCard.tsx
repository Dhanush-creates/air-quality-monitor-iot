import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

interface Props {
  title: string;
  value: number | string;
  unit: string;
  icon: ReactNode;
  iconBg: string;       // Tailwind bg/text class pair like 'bg-orange-500/10 text-orange-400'
  delay?: number;
  sub?: string;         // optional sub-label below value
}

export default function SensorCard({ title, value, unit, icon, iconBg, delay = 0, sub }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, type: 'spring', stiffness: 90, damping: 14 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="glass-card p-5 flex flex-col gap-4 group relative overflow-hidden"
    >
      {/* Subtle top-glow line */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-cyan-400/20 to-transparent" />

      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{title}</span>
        <div className={`p-2.5 rounded-xl ${iconBg} transition-all duration-300 group-hover:scale-110`}>
          {icon}
        </div>
      </div>

      <div className="flex items-end gap-1">
        <span className="text-4xl font-black font-display text-white tracking-tight">
          {value}
        </span>
        <span className="text-slate-500 mb-1 font-mono text-sm">{unit}</span>
      </div>

      {sub && (
        <span className="text-xs text-slate-500">{sub}</span>
      )}

      {/* Background icon watermark */}
      <div className="absolute -bottom-4 -right-4 opacity-5 group-hover:opacity-10 transition-opacity duration-500 scale-150">
        {icon}
      </div>
    </motion.div>
  );
}
