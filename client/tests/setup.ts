import '@testing-library/jest-dom';

// Polyfill ResizeObserver for jsdom (used by Recharts' ResponsiveContainer)
class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
(globalThis as unknown as Record<string, unknown>).ResizeObserver = ResizeObserver;

// Polyfill scrollIntoView for jsdom
window.HTMLElement.prototype.scrollIntoView = function () {};
