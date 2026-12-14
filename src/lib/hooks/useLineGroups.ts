import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { groupWordsIntoLines } from '../lineGrouping';

/**
 * 단어 span들을 실제로 측정해서 "이 단어는 몇 번째 줄인지"를 계산한다.
 * 리사이즈될 때마다(디바운스해서) 다시 측정해 줄 구성이 바뀌어도 따라간다.
 *
 * @param containerRef 전체를 감싸는 컨테이너
 * @param wordElsRef 측정 대상 단어 span들(순서대로, 문단 경계 포함 전체 플랫 배열)
 * @param paragraphWordCounts 문단별 단어 개수(`\n`은 항상 줄바꿈이라 문단끼리는 절대 안 섞임)
 */
export const useLineGroups = (
  containerRef: RefObject<HTMLElement | null>,
  wordElsRef: RefObject<Array<HTMLElement | null>>,
  paragraphWordCounts: number[],
  deps: ReadonlyArray<unknown>,
  enabled = true,
): number[] => {
  const [lineIndices, setLineIndices] = useState<number[]>([]);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useLayoutEffect(() => {
    if (!enabled) return;
    const container = containerRef.current;
    if (!container) return;

    const measure = () => {
      const els = wordElsRef.current;
      const containerTop = container.getBoundingClientRect().top;
      const result: number[] = [];
      let cursor = 0;
      let lineOffset = 0;

      for (const count of paragraphWordCounts) {
        const words = els.slice(cursor, cursor + count).map((el, i) => ({
          value: cursor + i,
          top: el ? Math.round(el.getBoundingClientRect().top - containerTop) : 0,
        }));
        const lines = groupWordsIntoLines(words);
        lines.forEach((line, lineIdx) => {
          line.forEach((wordIndex) => {
            result[wordIndex] = lineOffset + lineIdx;
          });
        });
        lineOffset += Math.max(lines.length, 1);
        cursor += count;
      }

      setLineIndices(result);
    };

    measure();

    if (typeof ResizeObserver === 'undefined') {
      return;
    }

    const debouncedMeasure = () => {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(measure, 120);
    };

    const observer = new ResizeObserver(debouncedMeasure);
    observer.observe(container);

    return () => {
      clearTimeout(timeoutRef.current);
      observer.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return lineIndices;
};
