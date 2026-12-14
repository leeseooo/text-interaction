import { describe, expect, it } from 'vitest';
import { segmentGraphemes, segmentWords, splitParagraphs } from '../segmentation';

describe('segmentGraphemes', () => {
  it('일반 한글/영문 글자는 하나씩 쪼갠다', () => {
    expect(segmentGraphemes('안녕').map((t) => t.text)).toEqual(['안', '녕']);
    expect(segmentGraphemes('hi').map((t) => t.text)).toEqual(['h', 'i']);
  });

  it('ZWJ로 합쳐진 이모지 시퀀스를 하나의 글자로 취급한다', () => {
    const family = '👨‍👩‍👧'; // 남자+ZWJ+여자+ZWJ+여아
    const tokens = segmentGraphemes(family);
    expect(tokens).toHaveLength(1);
    expect(tokens[0].text).toBe(family);
  });

  it('국기 이모지(서로게이트 쌍 2개)를 하나의 글자로 취급한다', () => {
    const flag = '🇰🇷';
    const tokens = segmentGraphemes(flag);
    expect(tokens).toHaveLength(1);
    expect(tokens[0].text).toBe(flag);
  });

  it('공백 토큰에는 isWhitespace가 true로 표시된다', () => {
    const tokens = segmentGraphemes('a b');
    expect(tokens.map((t) => t.isWhitespace)).toEqual([false, true, false]);
  });
});

describe('segmentWords', () => {
  it('단어 사이 공백이 사라지지 않고 토큰으로 유지된다', () => {
    const tokens = segmentWords('hello world');
    const joined = tokens.map((t) => t.text).join('');
    expect(joined).toBe('hello world');
    expect(tokens.some((t) => t.isWhitespace && t.text === ' ')).toBe(true);
  });

  it('한글 문장도 단어 단위로 쪼갠다', () => {
    const tokens = segmentWords('오늘은 날씨가 좋다');
    const words = tokens.filter((t) => !t.isWhitespace).map((t) => t.text);
    expect(words).toEqual(['오늘은', '날씨가', '좋다']);
  });

  it('이모지가 포함된 단어도 깨지지 않는다', () => {
    const tokens = segmentWords('안녕 👨‍👩‍👧 반가워');
    const words = tokens.filter((t) => !t.isWhitespace).map((t) => t.text);
    expect(words).toContain('👨‍👩‍👧');
  });
});

describe('splitParagraphs', () => {
  it('명시적 개행(\\n)으로 문단을 나눈다', () => {
    expect(splitParagraphs('첫줄\n둘째줄\n셋째줄')).toEqual(['첫줄', '둘째줄', '셋째줄']);
  });

  it('개행이 없으면 하나의 문단으로 취급한다', () => {
    expect(splitParagraphs('한줄짜리')).toEqual(['한줄짜리']);
  });
});
