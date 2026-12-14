import { useEffect, useState } from 'react';

/**
 * 데모 페이지 자체의 장식용 모션(헤드라인 프리셋 자동 순환 등)을 위한 훅.
 * 라이브러리 내부의 `usePrefersReducedMotion`과 동일한 로직이지만,
 * 라이브러리 공개 API에는 포함하지 않고 데모 페이지 전용으로 둔다.
 */
export const usePageMotionEnabled = (): boolean => {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener?.('change', handler);
    return () => query.removeEventListener?.('change', handler);
  }, []);

  return !reduced;
};

export default usePageMotionEnabled;
