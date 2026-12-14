import '@testing-library/jest-dom/vitest';

// jsdom에는 ResizeObserver/IntersectionObserver/Web Animations API가 없어서
// 테스트가 돌아갈 수 있도록 최소한의 스텁을 심어 둔다.

class MockResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

class MockIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}

if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = MockResizeObserver;
}

if (typeof globalThis.IntersectionObserver === 'undefined') {
  // @ts-expect-error - jsdom 테스트 환경 전용 스텁
  globalThis.IntersectionObserver = MockIntersectionObserver;
}

if (typeof Element.prototype.animate === 'undefined') {
  // @ts-expect-error - jsdom 테스트 환경 전용 스텁
  Element.prototype.animate = function animate() {
    return {
      cancel: () => {},
      finished: Promise.resolve(),
      finish: () => {},
      play: () => {},
      pause: () => {},
    };
  };
}

if (typeof Element.prototype.getAnimations === 'undefined') {
  Element.prototype.getAnimations = function getAnimations() {
    return [];
  };
}
