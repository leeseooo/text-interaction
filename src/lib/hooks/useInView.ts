import { useEffect, useState, type RefObject } from 'react';

interface UseInViewOptions {
  enabled: boolean;
  once?: boolean;
  rootMargin?: string;
  threshold?: number;
}

/**
 * IntersectionObserver로 요소가 화면에 들어왔는지 감지한다.
 * `once`가 true(기본값)면 한 번 들어온 뒤에는 더 지켜보지 않는다.
 * IntersectionObserver가 없는 환경에서는 바로 "보임" 처리한다.
 */
export const useInView = <T extends Element>(
  ref: RefObject<T | null>,
  { enabled, once = true, rootMargin = '0px', threshold = 0.1 }: UseInViewOptions,
): boolean => {
  const [inView, setInView] = useState(!enabled);

  useEffect(() => {
    if (!enabled) {
      setInView(true);
      return;
    }

    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
            if (once) observer.disconnect();
          } else if (!once) {
            setInView(false);
          }
        }
      },
      { rootMargin, threshold },
    );

    observer.observe(node);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, once, rootMargin, threshold, ref.current]);

  return inView;
};
