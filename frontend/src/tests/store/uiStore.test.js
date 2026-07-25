import { describe, it, expect, beforeEach } from "vitest";
import { useUIStore } from "../../store/uiStore";

describe("uiStore mobile sidebar", () => {
  beforeEach(() => {
    useUIStore.setState({ isMobileSidebarOpen: false, isSidebarOpen: true });
  });

  it("starts closed", () => {
    expect(useUIStore.getState().isMobileSidebarOpen).toBe(false);
  });

  it("opens via openMobileSidebar", () => {
    useUIStore.getState().openMobileSidebar();
    expect(useUIStore.getState().isMobileSidebarOpen).toBe(true);
  });

  it("closes via closeMobileSidebar", () => {
    useUIStore.getState().openMobileSidebar();
    useUIStore.getState().closeMobileSidebar();
    expect(useUIStore.getState().isMobileSidebarOpen).toBe(false);
  });

  it("toggles via toggleMobileSidebar", () => {
    useUIStore.getState().toggleMobileSidebar();
    expect(useUIStore.getState().isMobileSidebarOpen).toBe(true);
    useUIStore.getState().toggleMobileSidebar();
    expect(useUIStore.getState().isMobileSidebarOpen).toBe(false);
  });
});
