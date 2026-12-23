import '@testing-library/jest-dom/vitest';

// jsdom has no matchMedia; the design's scripts ask it about hover, pointer and motion preferences.
if (!window.matchMedia) {
  window.matchMedia = (query: string) => ({
    matches: query.includes('reduce'), media: query, onchange: null,
    addListener: () => {}, removeListener: () => {}, addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => false,
  }) as MediaQueryList;
}
HTMLCanvasElement.prototype.getContext = (() => null) as unknown as HTMLCanvasElement['getContext'];
document.elementFromPoint ??= () => null;
