import { Suspense, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { AICore, useScrollProgress } from "./AICore";
import { ParticleNetwork } from "./ParticleNetwork";
import { useMotionStore } from "../store/motionStore";
import { useThemeStore } from "../store/themeStore";

/**
 * HeroScene — the full 3D hero: AI Core + particle network + soft bloom.
 * Falls back to a static CSS gradient (rendered by the caller) when the
 * user prefers reduced motion or the device lacks WebGL, so this
 * component should only be mounted after checking shouldRender3D().
 */
export function HeroScene() {
  const containerRef = useRef();
  const scrollProgress = useScrollProgress(containerRef, 900);
  const { resolvedTheme } = useThemeStore();

  const accentColor = "#65DCD5";
  const secondaryColor = resolvedTheme === "light" ? "#43637E" : "#43637E";

  return (
    <div ref={containerRef} className="absolute inset-0" aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]} // cap device pixel ratio for perf on high-DPI screens
        gl={{ antialias: true, powerPreference: "high-performance" }}
        camera={{ position: [0, 0, 6], fov: 45 }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.4} />
          <directionalLight position={[4, 4, 4]} intensity={0.6} color="#D9FFF4" />
          <AICore scrollProgress={scrollProgress} accentColor={accentColor} secondaryColor={secondaryColor} />
          <ParticleNetwork nodeCount={36} radius={5.5} color={accentColor} lineColor={secondaryColor} />
          <EffectComposer multisampling={0}>
            <Bloom
              intensity={0.6}
              luminanceThreshold={0.2}
              luminanceSmoothing={0.9}
              mipmapBlur
            />
          </EffectComposer>
        </Suspense>
      </Canvas>
    </div>
  );
}

/**
 * HeroAccent — a deliberately calmer, confined variant for the landing
 * hero: just the AI Core (no particle network, no bloom post-processing),
 * lower motion intensity, and no mouse-follow. Meant to sit quietly
 * behind a single UI element rather than animate the whole viewport.
 */
export function HeroAccent() {
  return (
    <Canvas
      dpr={[1, 1.5]}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0, 6], fov: 45 }}
    >
      <Suspense fallback={null}>
        <ambientLight intensity={0.4} />
        <directionalLight position={[4, 4, 4]} intensity={0.5} color="#D9FFF4" />
        <AICore accentColor="#65DCD5" secondaryColor="#43637E" interactive={false} intensity={0.5} />
      </Suspense>
    </Canvas>
  );
}

/**
 * Convenience wrapper: renders HeroScene only when motion + WebGL allow it,
 * otherwise renders the provided static fallback (e.g. the CSS mesh gradient).
 */
export function HeroSceneOrFallback({ fallback }) {
  const supportsWebGL = useMotionStore((s) => s.supportsWebGL);
  const reduceMotion = useMotionStore((s) => s.reduceMotion);

  if (reduceMotion || !supportsWebGL) {
    return fallback || null;
  }
  return <HeroScene />;
}

export function HeroAccentOrFallback({ fallback }) {
  const supportsWebGL = useMotionStore((s) => s.supportsWebGL);
  const reduceMotion = useMotionStore((s) => s.reduceMotion);

  if (reduceMotion || !supportsWebGL) {
    return fallback || null;
  }
  return <HeroAccent />;
}
