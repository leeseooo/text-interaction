import { describe, expect, it } from 'vitest';
import { groupWordsIntoLines, type MeasuredWord } from '../lineGrouping';

describe('groupWordsIntoLines', () => {
  it('top이 같은 단어들을 한 줄로 묶는다', () => {
    const words: MeasuredWord<string>[] = [
      { value: 'hello', top: 0 },
      { value: 'world', top: 0 },
      { value: 'this', top: 24 },
      { value: 'wraps', top: 24 },
      { value: 'again', top: 48 },
    ];

    expect(groupWordsIntoLines(words)).toEqual([
      ['hello', 'world'],
      ['this', 'wraps'],
      ['again'],
    ]);
  });

  it('픽셀 측정 오차(tolerance 이내)는 같은 줄로 본다', () => {
    const words: MeasuredWord<number>[] = [
      { value: 0, top: 10.2 },
      { value: 1, top: 11.4 },
      { value: 2, top: 40 },
    ];

    expect(groupWordsIntoLines(words, 2)).toEqual([[0, 1], [2]]);
  });

  it('단어가 없으면 빈 배열을 돌려준다', () => {
    expect(groupWordsIntoLines([])).toEqual([]);
  });

  it('한 줄만 있으면 하나의 그룹만 생긴다', () => {
    const words: MeasuredWord<string>[] = [
      { value: 'a', top: 0 },
      { value: 'b', top: 0 },
      { value: 'c', top: 0 },
    ];
    expect(groupWordsIntoLines(words)).toEqual([['a', 'b', 'c']]);
  });
});
