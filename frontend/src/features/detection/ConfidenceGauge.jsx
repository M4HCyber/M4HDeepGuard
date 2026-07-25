import { motion } from "framer-motion";

/**
 * ConfidenceGauge — an animated radial gauge (SVG arc) that fills from 0
 * to the given value on mount. Deliberately built with SVG + Framer
 * Motion rather than Three.js: this is a precise data readout, not an
 * ambient visual, and SVG keeps it crisp, accessible, and cheap.
 */
export function ConfidenceGauge({ value, max = 100, label, colorClass = "stroke-brand-400", size = 96 }) {
  const radius = (size - 12) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.min(Math.max(value / max, 0), 1);

  return (
    <div
      className="flex flex-col items-center"
      role="img"
      aria-label={`${label}: ${value.toFixed(1)} out of ${max}`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth="8"
          className="stroke-veil/5"
          fill="none"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
          className={colorClass}
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference * (1 - pct) }}
          transition={{ duration: 1.1, ease: "easeOut", delay: 0.15 }}
        />
      </svg>
      <div className="-mt-16 flex flex-col items-center">
        <motion.span
          className="text-xl font-bold text-ink font-mono"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.4 }}
        >
          {value.toFixed(1)}
        </motion.span>
        <span className="text-[11px] text-ink-faint mt-1">{label}</span>
      </div>
    </div>
  );
}
