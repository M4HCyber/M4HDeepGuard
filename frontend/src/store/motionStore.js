import { create } from "zustand";

const STORAGE_KEY = "m4hdeepguard-reduce-motion";

function systemPrefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function detectWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

const storedPreference = localStorage.getItem(STORAGE_KEY);
const initialReduceMotion =
  storedPreference !== null ? storedPreference === "true" : systemPrefersReducedMotion();

export const useMotionStore = create((set, get) => ({
  // Explicit user/system preference: reduce or allow motion.
  reduceMotion: initialReduceMotion,
  // Hardware capability: can we even render WebGL here.
  supportsWebGL: detectWebGL(),

  setReduceMotion: (value) => {
    localStorage.setItem(STORAGE_KEY, String(value));
    set({ reduceMotion: value });
  },

  toggleReduceMotion: () => get().setReduceMotion(!get().reduceMotion),

  // The single source of truth other components should check:
  // only render the heavy 3D scene if motion is allowed AND WebGL works.
  shouldRender3D: () => !get().reduceMotion && get().supportsWebGL,
}));

window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", (e) => {
  // Only auto-follow the OS setting if the user hasn't made an explicit choice.
  if (localStorage.getItem(STORAGE_KEY) === null) {
    useMotionStore.setState({ reduceMotion: e.matches });
  }
});
