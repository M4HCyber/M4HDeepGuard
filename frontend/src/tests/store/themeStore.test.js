import { describe, it, expect, beforeEach, vi } from "vitest";
import { useThemeStore } from "../../store/themeStore";

describe("themeStore", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("light", "dark");
  });

  it("defaults to light theme when no preference is stored", async () => {
    vi.resetModules();
    localStorage.clear();
    const { useThemeStore: freshStore } = await import("../../store/themeStore");
    expect(freshStore.getState().theme).toBe("light");
    expect(freshStore.getState().resolvedTheme).toBe("light");
    expect(document.documentElement.classList.contains("light")).toBe(true);
  });

  it("setTheme('dark') resolves to dark and applies the class", () => {
    useThemeStore.getState().setTheme("dark");
    expect(useThemeStore.getState().resolvedTheme).toBe("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("setTheme('light') resolves to light and applies the class", () => {
    useThemeStore.getState().setTheme("light");
    expect(useThemeStore.getState().resolvedTheme).toBe("light");
    expect(document.documentElement.classList.contains("light")).toBe(true);
  });

  it("persists the choice to localStorage", () => {
    useThemeStore.getState().setTheme("dark");
    expect(localStorage.getItem("m4hdeepguard-theme")).toBe("dark");
  });
});
