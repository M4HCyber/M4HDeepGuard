import { lazy, Suspense, useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import Button from "../../components/ui/Button";
import { useMotionStore } from "../../store/motionStore";
import blumenthalVideo from "../../assets/blumenthal-deepfake.mp4";

// Three.js is a meaningful chunk of JS — only the landing page pays for it,
// and only when motion is actually going to render (see check below).
const HeroAccentOrFallback = lazy(() =>
  import("../../three/HeroScene").then((m) => ({ default: m.HeroAccentOrFallback }))
);

export function LandingHero() {
  const shouldRender3D = useMotionStore((s) => !s.reduceMotion && s.supportsWebGL);
  const videoRef = useRef(null);

  const seekToAnalysisMoment = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = 20;
    }
  };

  return (
    <section className="relative overflow-hidden bg-mesh-gradient">
      <div className="relative max-w-6xl mx-auto px-6 pt-24 pb-20 grid lg:grid-cols-2 gap-16 items-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="inline-flex items-center gap-1.5 rounded-full border border-brand-600/30 bg-brand-600/10 px-3 py-1 text-xs font-medium text-brand-300 mb-6">
            <Sparkles className="h-3 w-3" /> AI-Powered Social Engineering Defense
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-ink leading-[1.1] tracking-tight">
            Know what's real before you act on it.
          </h1>
          <p className="text-lg text-ink-muted mt-5 max-w-lg leading-relaxed">
            M4HDeepGuard analyzes voice and video for AI-generated manipulation — so a cloned
            voice or a synthetic face doesn't cost you a wire transfer, a credential, or your
            trust.
          </p>
          <div className="flex flex-wrap gap-3 mt-8">
            <Button as={Link} to="/register" size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Start detecting free
            </Button>
            <Button as="a" href="#workflow" variant="secondary" size="lg">
              See how it works
            </Button>
          </div>
          <div className="flex items-center gap-6 mt-10 text-sm text-ink-faint">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-safe" /> No credit card required
            </div>
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-safe" /> Results in seconds
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="relative"
        >
          {/* A single, quiet 3D focal point confined to this card's footprint —
              not a full-viewport animated background. */}
          {shouldRender3D && (
            <Suspense fallback={null}>
              <div className="absolute -inset-10 opacity-40 pointer-events-none">
                <HeroAccentOrFallback fallback={null} />
              </div>
            </Suspense>
          )}

          <div className="relative rounded-3xl border border-veil/10 glass shadow-glow p-6 overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs text-ink-faint font-mono truncate">blumenthal_deepfake.mp4</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-danger/15 text-danger font-medium">
                DEEPFAKE DETECTED
              </span>
            </div>
            <div className="relative aspect-video rounded-xl bg-black border border-veil/10 overflow-hidden shadow-2xl">
              <video
                ref={videoRef}
                className="h-full w-full object-cover"
                src={blumenthalVideo}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                onLoadedMetadata={seekToAnalysisMoment}
                aria-label="Deepfake video analysis sample"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/10" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 flex items-end justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-white/60">Live scan</p>
                  <p className="text-sm font-semibold text-white">Synthetic motion signature found</p>
                </div>
                <div className="h-2 w-2 rounded-full bg-danger shadow-[0_0_14px_rgba(248,113,113,0.9)]" />
              </div>
              <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-brand-300/70 shadow-[0_0_16px_rgba(101,220,213,0.9)] animate-pulse" />
            </div>
            <div className="grid grid-cols-3 gap-3 mt-4">
              {[
                ["Probability", "94.2%"],
                ["Confidence", "88.7%"],
                ["Risk Score", "91.5"],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-base-surface border border-veil/5 p-3">
                  <p className="text-[11px] text-ink-faint">{label}</p>
                  <p className="font-mono font-semibold text-ink mt-0.5">{value}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
