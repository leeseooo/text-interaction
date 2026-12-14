# 흩뿌리기 (text-interaction)

문자, 단어, 줄 단위로 아무 텍스트나 흩뿌리듯 애니메이션하는 React 컴포넌트다.

## 데모

[라이브 플레이그라운드](https://leeseooo.github.io/text-interaction/)에서 직접 가지고 놀아볼 수 있다.

<!-- ![preview](./docs/preview.png) -->

로컬에서 보려면 `npm run dev`로 개발 서버를 켜면 된다. `npm run build:demo`를 돌리면 같은 플레이그라운드를 `docs/`에 정적 사이트로 빌드해서 GitHub Pages에 그대로 올릴 수 있다.

## 만든 이유

타이틀 문구나 소개 카피에 애니메이션을 줄 때마다 매번 비슷한 코드를 새로 짜고 있었다. 그래서 아예 제대로 된 컴포넌트 하나로 정리하기로 했다. 다시 만들면서 스스로 정한 기준은 이랬다.

1. TypeScript로 짜고, 어디서든 가져다 쓸 수 있게 재사용 가능한 구조로 만든다.
2. `div`, `span`, `p`, `h1` 뭐가 됐든 텍스트가 들어가는 엘리먼트라면 바로 붙일 수 있어야 한다.
3. fade와 slide는 기본으로 챙기되, 나중에 모션을 추가하고 싶을 때 SCSS를 뒤지는 일이 없어야 한다.
4. 문자, 단어, 줄 단위를 프리셋마다 전부 지원해야 한다.

이 네 가지를 지키면서, 기왕 다시 만드는 김에 전에는 대충 넘어갔던 부분들, 이모지가 깨지는 문제나 줄바꿈을 글자 수로 대충 어림잡던 부분, 접근성까지 같이 손봤다.

## 사용법

### 기본

```tsx
import { AnimatedText } from './lib';

<AnimatedText text="안녕하세요, 제로입니다" preset="fade" split="character" />
```

`text` 대신 `children`에 문자열을 바로 넣어도 된다.

```tsx
<AnimatedText preset="slide" split="word">
  오늘은 아침부터 크로스핏을 다녀왔다
</AnimatedText>
```

### 아무 엘리먼트에나 붙이기

```tsx
<AnimatedText as="h1" preset="rise" split="word" text="제목도 흩뿌려진다" />
```

`as`로 넘긴 태그의 속성(예: `h1`이면 `onClick` 같은 것들)은 그대로 통과된다.

### 재생 시점과 ref로 직접 제어하기

```tsx
import { useRef } from 'react';
import { AnimatedText, type AnimatedTextHandle } from './lib';

const ref = useRef<AnimatedTextHandle>(null);

<AnimatedText ref={ref} trigger="manual" text="버튼을 눌러야 재생된다" />
<button onClick={() => ref.current?.replay()}>다시 재생</button>
```

`trigger="inView"`를 쓰면 화면에 들어올 때 자동으로 재생된다. `repeatInView`를 같이 주면 나갔다 다시 들어올 때마다 재생된다.

### 줄 단위

```tsx
<AnimatedText split="line" preset="rise" text={longParagraph} />
```

글자 수로 임의로 끊지 않는다. 자세한 원리는 아래 설계 결정에 적었다.

## API

### `AnimatedText` props

| prop | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `as` | `ElementType` | `'span'` | 렌더링할 태그. 해당 태그의 나머지 props도 그대로 전달된다 |
| `text` | `string` | - | 애니메이션할 문자열. `children`과 둘 중 하나만 쓰면 된다 |
| `children` | `ReactNode` | - | 문자열 children. 중첩 엘리먼트는 한계 항목 참고 |
| `preset` | `PresetInput` | `'fade'` | 등록된 프리셋 이름 또는 즉석 프리셋 객체 |
| `split` | `'character' \| 'word' \| 'line'` | `'character'` | 분리 단위 |
| `trigger` | `'mount' \| 'inView' \| 'manual'` | `'mount'` | 재생 시점 |
| `repeatInView` | `boolean` | `false` | `trigger="inView"`일 때 재진입마다 다시 재생할지 |
| `reducedMotion` | `'respect' \| 'ignore'` | `'respect'` | `respect`면 OS의 동작 줄이기 설정을 따른다 |
| `stagger` | `number` | 프리셋 값 | 유닛 간 지연(ms) 오버라이드 |
| `duration` | `number` | 프리셋 값 | 애니메이션 길이(ms) 오버라이드 |
| `easing` | `string` | 프리셋 값 | easing 오버라이드 |
| `onAnimationComplete` | `() => void` | - | 모든 유닛의 애니메이션이 끝나면 호출 |
| `className` | `string` | - | 컨테이너에 붙는 클래스 |

### ref (`AnimatedTextHandle`)

| 메서드 | 설명 |
| --- | --- |
| `play()` | 재생한다 |
| `replay()` | 처음부터 다시 재생한다 |
| `reset()` | 멈추고 시작 상태로 되돌린다 |

### 프리셋 유틸

| 함수 | 설명 |
| --- | --- |
| `registerPreset(name, preset)` | 전역 레지스트리에 프리셋을 등록한다 |
| `getPreset(input)` | 이름 또는 객체를 받아 기본값이 채워진 프리셋을 돌려준다 |
| `listPresetNames()` | 등록된 프리셋 이름 목록 |

## 프리셋 추가하기

프리셋은 그냥 객체다. `from`, `to`는 Web Animations API에 그대로 들어가는 키프레임이다.

```ts
import { registerPreset } from './lib';

registerPreset('wiggle', {
  name: 'wiggle',
  from: { opacity: 0, transform: 'translateY(0.4em) rotate(8deg)' },
  to: { opacity: 1, transform: 'translateY(0) rotate(0deg)' },
  duration: 550,
  easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  stagger: 35,
});
```

등록하고 나면 `preset="wiggle"`로 바로 쓸 수 있다. SCSS 파일을 뒤질 필요가 없다. 이름 자동완성까지 받고 싶으면 `PresetRegistry` 인터페이스를 모듈 증강으로 넓히면 된다.

```ts
declare module './lib/presets' {
  interface PresetRegistry {
    wiggle: Preset;
  }
}
```

데모 페이지의 6번 섹션(내 프리셋 추가하기)이 이 과정을 실제로 보여준다. 페이지가 열리자마자 `registerPreset`이 호출되고, 그 프리셋으로 미리보기가 재생된다.

## 설계 결정

**프리셋을 데이터로 만들었다.** 전에는 프리셋 하나 늘릴 때마다 SCSS에 클래스를 추가하고, 컴포넌트에서 분기를 하나 더 타야 했다. 지금은 `from`/`to` 키프레임 객체 하나 등록하면 끝이다. 실제 재생은 `element.animate()`(Web Animations API)로 한다.

**`Intl.Segmenter`로 글자를 센다.** `[...text]`나 `split('')`은 코드 포인트 단위라서, 👨‍👩‍👧 같은 ZWJ 이모지 조합을 중간에서 잘라 버린다. grapheme 단위 세그먼터를 쓰면 사람이 보기에 "한 글자"인 단위로 정확히 나뉜다. 단어 분리도 마찬가지로 word 단위 세그먼터를 쓰는데, 공백을 별도 토큰으로 유지해 주기 때문에 띄어쓰기가 사라지지 않는다. `Intl.Segmenter`가 없는 환경에서는 예전 방식으로 대체되지만, 완벽하진 않다.

**줄 분리는 실제로 측정해서 묶는다.** 브라우저가 어디서 줄바꿈할지는 레이아웃이 끝나야 안다. 그래서 단어 span을 먼저 렌더링하고, 각 span의 세로 위치(top)를 재서 같은 줄에 있는 단어끼리 묶는다. 이 묶는 로직(`groupWordsIntoLines`)은 순수 함수라서 가짜 좌표만 넣어도 테스트가 가능하다. 너비가 바뀌면 `ResizeObserver`가 다시 측정하는데, 매 프레임 재는 건 낭비라 디바운스를 걸었다. `\n`은 항상 강제로 줄을 끊는다.

**접근성은 "한 번만 들리게"가 핵심이다.** 글자를 하나씩 span으로 쪼개면 스크린 리더가 "ㅎ, ㅏ, ㄴ..." 식으로 글자를 하나하나 읽어버릴 수 있다. 그래서 원문은 시각적으로 숨긴 텍스트로 한 번만 넣어 두고, 쪼개진 span들은 `aria-hidden`으로 감싸서 보조기기가 건너뛰게 했다. `prefers-reduced-motion`을 기본으로 존중해서, 동작을 줄이고 싶은 사람에게는 애니메이션 없이 바로 최종 상태를 보여준다.

## 알려진 한계

- `children`에 `<b>`처럼 중첩된 인라인 엘리먼트를 넣으면 텍스트만 뽑아내고 태그 자체는 사라진다. 글 중간에 강조가 있는 문장을 통째로 애니메이션하고 싶다면, 평문을 넣고 강조는 CSS로 따로 처리하는 걸 권한다.
- 커스텀 프리셋 이름의 자동완성은 런타임에 자동으로 생기지 않는다. 타입까지 챙기려면 `PresetRegistry`를 모듈 증강으로 직접 넓혀야 한다.
- 줄 측정은 첫 렌더 직후 한 프레임 정도 지연이 있을 수 있다. 대부분 눈에 띄지 않지만, 아주 느린 기기에서는 처음 그려질 때 줄 구성이 한 번 더 바뀌는 게 보일 수도 있다.
- 글자 단위로 쪼개도 한 단어는 한 덩어리로 묶어서 줄바꿈한다. 그래서 한글이 단어 중간에서 끊기지 않는 대신, URL처럼 공백 없이 아주 긴 문자열은 컨테이너 밖으로 넘칠 수 있다.
- `Intl.Segmenter`가 없는 아주 오래된 브라우저에서는 이모지 분리가 예전 방식(`split`)으로 대체되어 완벽하지 않다.

## 스크립트

```bash
npm run dev         # 개발 서버
npm run build       # 타입체크 후 빌드 (dist/)
npm run build:demo  # 타입체크 후 빌드, docs/에 정적 사이트로 떨어뜨림 (GitHub Pages용)
npm run lint        # eslint
npm test            # vitest
npm run preview     # 빌드 결과 미리보기
```
