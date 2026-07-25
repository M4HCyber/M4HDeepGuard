import { lazy, Suspense, useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import { useMotionStore } from "../store/motionStore";

const MiniAICore = lazy(() =>
  import("../three/MiniAICoreScene").then((m) => ({ default: m.MiniAICoreScene }))
);

const MESSAGES = [
  "Initializing AI core…",
  "Warming up detection models…",
  "Establishing secure session…",
  "Almost there…",
];

/**
 * AICoreLoader — full-viewport loading experience shown during session
 * bootstrap / route-level auth checks. Uses the lightweight 3D core when
 * motion is allowed, otherwise a pure-CSS pulsing shield (no motion
 * penalty, no WebGL dependency).
 */
export function AICoreLoader() {
  const shouldRender3D = useMotionStore((s) => !s.reduceMotion && s.supportsWebGL);
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((i) => (i + 1) % MESSAGES.length);
    }, 1400);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-base bg-mesh-gradient">
      <div className="relative h-40 w-40 flex items-center justify-center">
        {shouldRender3D ? (
          <Suspense fallback={<StaticPulse />}>
            <div className="absolute inset-0">
              <MiniAICore />
            </div>
          </Suspense>
        ) : (
          <StaticPulse />
        )}
      </div>

      <motion.p
        key={messageIndex}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="text-sm text-ink-muted font-mono mt-6"
      >
        {MESSAGES[messageIndex]}
      </motion.p>
    </div>
  );
}

function StaticPulse() {
  return (
    <div className="h-16 w-16 rounded-2xl bg-brand-600/15 flex items-center justify-center animate-pulse">
      <ShieldCheck className="h-8 w-8 text-brand-400" />
    </div>
  );
}
