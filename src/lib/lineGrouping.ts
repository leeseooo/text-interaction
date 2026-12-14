/**
 * 실제로 화면에 그려진 줄바꿈을 기준으로 단어들을 줄 단위로 묶는 순수 함수.
 *
 * 브라우저가 폭에 맞춰 단어를 어디서 줄바꿈할지는 레이아웃이 끝나야 알 수 있다.
 * 그래서 먼저 단어 단위 span을 실제로 렌더링하고, 각 span의 top 좌표를
 * 측정한 다음(이 top들이 "fake offsets"), top이 같은(=같은 줄) 단어들을
 * 이 함수로 묶는다. 측정 로직과 분리되어 있어서 실제 DOM 없이도 테스트할 수 있다.
 */

export type MeasuredWord<T = string> = {
  /** 줄 묶음에 포함될 값(보통 단어 문자열이나 토큰 인덱스) */
  value: T;
  /** 컨테이너 기준 세로 위치(px). 같은 줄이면 거의 같은 값이 나온다. */
  top: number;
};

/**
 * top 좌표가 비슷한(tolerance 이내) 단어들을 같은 줄로 묶는다.
 * 입력은 원문 순서(위에서 아래, 왼쪽에서 오른쪽)를 유지한다고 가정한다.
 */
export const groupWordsIntoLines = <T,>(
  words: MeasuredWord<T>[],
  tolerance = 2,
): T[][] => {
  const lines: T[][] = [];
  let currentTop: number | null = null;
  let current: T[] = [];

  for (const word of words) {
    if (currentTop === null || Math.abs(word.top - currentTop) > tolerance) {
      if (current.length > 0) lines.push(current);
      current = [word.value];
      currentTop = word.top;
    } else {
      current.push(word.value);
    }
  }

  if (current.length > 0) lines.push(current);

  return lines;
};
