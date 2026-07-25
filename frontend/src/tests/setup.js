import "@testing-library/jest-dom";

// jsdom does not implement matchMedia; themeStore relies on it for
// system-theme detection, so provide a minimal polyfill for tests.
if (!window.matchMedia) {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  });
}
