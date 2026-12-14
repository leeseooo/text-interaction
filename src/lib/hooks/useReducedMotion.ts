import { useEffect, useState } from 'react';

/**
 * 사용자가 OS/브라우저에서 "모션 줄이기"를 켜 뒀는지 구독한다.
 * 테스트 환경(jsdom)처럼 matchMedia가 없는 곳에서는 false를 반환한다.
 */
export const usePrefersReducedMotion = (): boolean => {
  const [prefers, setPrefers] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (event: MediaQueryListEvent) => setPrefers(event.matches);

    query.addEventListener?.('change', handler);
    return () => query.removeEventListener?.('change', handler);
  }, []);

  return prefers;
};
