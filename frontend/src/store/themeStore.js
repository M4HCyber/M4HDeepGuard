import { create } from "zustand";

const STORAGE_KEY = "m4hdeepguard-theme";

function systemPrefersDark() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function applyThemeClass(resolvedTheme) {
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(resolvedTheme);
}

function resolveTheme(theme) {
  if (theme === "system") {
    return systemPrefersDark() ? "dark" : "light";
  }
  return theme;
}

const initialTheme = localStorage.getItem(STORAGE_KEY) || "light";
const initialResolved = resolveTheme(initialTheme);
applyThemeClass(initialResolved);

export const useThemeStore = create((set, get) => ({
  theme: initialTheme, // "light" | "dark" | "system"
  resolvedTheme: initialResolved, // "light" | "dark"

  setTheme: (theme) => {
    localStorage.setItem(STORAGE_KEY, theme);
    const resolved = resolveTheme(theme);
    applyThemeClass(resolved);
    set({ theme, resolvedTheme: resolved });
  },

  toggleTheme: () => {
    const next = get().resolvedTheme === "dark" ? "light" : "dark";
    get().setTheme(next);
  },
}));

// React to OS-level theme changes when in "system" mode
window
  .matchMedia("(prefers-color-scheme: dark)")
  .addEventListener("change", () => {
    const { theme, setTheme } = useThemeStore.getState();
    if (theme === "system") {
      // Re-apply to recompute resolvedTheme against the new system preference
      setTheme("system");
    }
  });
