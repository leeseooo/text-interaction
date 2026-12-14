/**
 * 텍스트를 글자/단어 단위로 쪼개는 로직.
 *
 * 단순히 `[...text]`나 `text.split(' ')`를 쓰면 이모지 ZWJ 시퀀스(👨‍👩‍👧),
 * 국기 이모지, 한글 조합 문자 등이 중간에서 잘릴 수 있다.
 * `Intl.Segmenter`를 쓰면 유니코드가 정의한 "사람이 보는 글자 단위"로
 * 정확하게 나눌 수 있어서 이 문제가 사라진다.
 */

export type SegmentToken = {
  /** 토큰의 실제 문자열 */
  text: string;
  /** 공백/개행으로만 이루어진 토큰인지 여부 */
  isWhitespace: boolean;
};

const WHITESPACE_RE = /^\s+$/;

const canUseSegmenter = (): boolean =>
  typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function';

/**
 * 문자(grapheme) 단위 분리.
 * 이모지 ZWJ 시퀀스, 플래그, 한글 등을 깨뜨리지 않는다.
 * `Intl.Segmenter`가 없는 환경에서는 `[...text]` 로 대체한다(완벽하지 않음).
 */
export const segmentGraphemes = (text: string): SegmentToken[] => {
  if (canUseSegmenter()) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    return Array.from(segmenter.segment(text), (s) => ({
      text: s.segment,
      isWhitespace: WHITESPACE_RE.test(s.segment),
    }));
  }

  return [...text].map((char) => ({
    text: char,
    isWhitespace: WHITESPACE_RE.test(char),
  }));
};

/**
 * 단어 단위 분리. 공백도 하나의 토큰으로 유지해서(= 사라지지 않아서)
 * 렌더링할 때 원문의 띄어쓰기가 그대로 보존된다.
 * `Intl.Segmenter`가 없으면 `split(/(\s+)/)` 로 대체한다.
 */
export const segmentWords = (text: string): SegmentToken[] => {
  if (canUseSegmenter()) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'word' });
    return Array.from(segmenter.segment(text), (s) => ({
      text: s.segment,
      isWhitespace: !s.isWordLike && WHITESPACE_RE.test(s.segment),
    }));
  }

  return text
    .split(/(\s+)/)
    .filter((token) => token.length > 0)
    .map((token) => ({
      text: token,
      isWhitespace: WHITESPACE_RE.test(token),
    }));
};

/**
 * `\n` 으로 문단(줄 강제 분리 지점)을 나눈다.
 * 명시적 개행은 언제나 줄을 강제로 끊는다.
 */
export const splitParagraphs = (text: string): string[] => text.split(/\n/);
