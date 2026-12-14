import {
  forwardRef,
  Fragment,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  type ComponentPropsWithoutRef,
  type ElementType,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import styles from './AnimatedText.module.scss';
import { segmentGraphemes, segmentWords, splitParagraphs, type SegmentToken } from './segmentation';
import { getPreset, type PresetInput } from './presets';
import { toPlainText } from './toPlainText';
import { usePrefersReducedMotion } from './hooks/useReducedMotion';
import { useInView } from './hooks/useInView';
import { useLineGroups } from './hooks/useLineGroups';

export type SplitType = 'character' | 'word' | 'line';
export type TriggerType = 'mount' | 'inView' | 'manual';

export interface AnimatedTextHandle {
  /** 애니메이션을 재생한다(이미 끝난 상태면 그 자리에서 다시 시작). */
  play: () => void;
  /** 처음부터 다시 재생한다. */
  replay: () => void;
  /** 애니메이션을 멈추고 시작 상태로 되돌린다. */
  reset: () => void;
}

interface AnimatedTextOwnProps {
  /** 애니메이션할 텍스트. children으로 문자열을 넘겨도 된다. */
  text?: string;
  children?: ReactNode;
  /** 등록된 프리셋 이름 또는 즉석 프리셋 객체 */
  preset?: PresetInput;
  split?: SplitType;
  trigger?: TriggerType;
  /** trigger="inView" 일 때, 화면을 벗어났다 다시 들어오면 또 재생할지 */
  repeatInView?: boolean;
  /** 'respect'(기본) = OS의 모션 줄이기 설정을 따름 / 'ignore' = 항상 애니메이션 재생 */
  reducedMotion?: 'respect' | 'ignore';
  /** 프리셋의 기본 stagger(ms)를 덮어쓴다 */
  stagger?: number;
  /** 프리셋의 기본 duration(ms)을 덮어쓴다 */
  duration?: number;
  /** 프리셋의 기본 easing을 덮어쓴다 */
  easing?: string;
  onAnimationComplete?: () => void;
  className?: string;
}

export type AnimatedTextProps<T extends ElementType = 'span'> = AnimatedTextOwnProps & {
  as?: T;
} & Omit<ComponentPropsWithoutRef<T>, keyof AnimatedTextOwnProps | 'as'>;

const joinClassNames = (...names: Array<string | undefined | false>): string =>
  names.filter(Boolean).join(' ');

function AnimatedTextInner<T extends ElementType = 'span'>(
  {
    as,
    text,
    children,
    preset = 'fade',
    split = 'character',
    trigger = 'mount',
    repeatInView = false,
    reducedMotion = 'respect',
    stagger,
    duration,
    easing,
    onAnimationComplete,
    className,
    ...rest
  }: AnimatedTextProps<T>,
  ref: Ref<AnimatedTextHandle>,
) {
  const Tag = (as ?? 'span') as ElementType;
  const content = text ?? toPlainText(children);

  const containerRef = useRef<HTMLElement | null>(null);
  const setContainerRef = useCallback((node: HTMLElement | null) => {
    containerRef.current = node;
  }, []);

  const unitRefs = useRef<Array<HTMLSpanElement | null>>([]);
  unitRefs.current = [];

  const prefersReducedMotion = usePrefersReducedMotion();
  const reduceMotion = reducedMotion === 'ignore' ? false : prefersReducedMotion;

  const presetValue = useMemo(() => getPreset(preset), [preset]);

  const paragraphs = useMemo<SegmentToken[][]>(
    () =>
      splitParagraphs(content).map((paragraph) =>
        split === 'character' ? segmentGraphemes(paragraph) : segmentWords(paragraph),
      ),
    [content, split],
  );

  const paragraphWordCounts = useMemo(
    () => paragraphs.map((tokens) => tokens.filter((t) => !t.isWhitespace).length),
    [paragraphs],
  );

  const lineIndices = useLineGroups(
    containerRef,
    unitRefs,
    paragraphWordCounts,
    [content, split],
    split === 'line',
  );

  const play = useCallback(() => {
    const animations: Animation[] = [];

    unitRefs.current.forEach((el, i) => {
      if (!el) return;
      el.getAnimations().forEach((animation) => animation.cancel());
      if (reduceMotion) return;

      const delayIndex = split === 'line' ? (lineIndices[i] ?? 0) : i;
      const animation = el.animate([presetValue.from, presetValue.to], {
        duration: duration ?? presetValue.duration,
        easing: easing ?? presetValue.easing,
        delay: delayIndex * (stagger ?? presetValue.stagger),
        fill: 'both',
      });
      animations.push(animation);
    });

    if (onAnimationComplete) {
      if (animations.length === 0) {
        onAnimationComplete();
      } else {
        Promise.all(animations.map((a) => a.finished.catch(() => undefined))).then(() => {
          onAnimationComplete();
        });
      }
    }
  }, [reduceMotion, split, lineIndices, presetValue, duration, easing, stagger, onAnimationComplete]);

  const reset = useCallback(() => {
    unitRefs.current.forEach((el) => {
      el?.getAnimations().forEach((animation) => animation.cancel());
    });
  }, []);

  const replay = useCallback(() => {
    reset();
    play();
  }, [reset, play]);

  useImperativeHandle(ref, () => ({ play, replay, reset }), [play, replay, reset]);

  const inView = useInView(containerRef, {
    enabled: trigger === 'inView',
    once: !repeatInView,
  });

  useEffect(() => {
    if (trigger === 'manual') return;
    if (trigger === 'mount' || (trigger === 'inView' && inView)) {
      play();
    }
    // play는 매 렌더 새로 만들어지므로 의도적으로 deps에서 제외한다.
    // (trigger/inView가 바뀔 때만 재생하고, 리사이즈 등으로는 재생하지 않기 위함)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trigger, inView]);

  let visibleIndex = 0;
  const initialStyle = (reduceMotion ? presetValue.to : presetValue.from) as React.CSSProperties;

  const renderUnit = (token: SegmentToken, key: number) => {
    const i = visibleIndex;
    visibleIndex += 1;
    return (
      <span
        key={key}
        ref={(el) => {
          unitRefs.current[i] = el;
        }}
        className={styles.unit}
        style={initialStyle}
      >
        {token.text}
      </span>
    );
  };

  // 글자 단위일 때는 공백 사이의 글자들을 단어 묶음으로 감싸서, 줄바꿈이 단어 경계에서만 일어나게 한다.
  const renderParagraph = (tokens: SegmentToken[]) => {
    if (split !== 'character') {
      return tokens.map((token, tokenIndex) =>
        token.isWhitespace ? (
          <Fragment key={tokenIndex}>{token.text}</Fragment>
        ) : (
          renderUnit(token, tokenIndex)
        ),
      );
    }

    const nodes: ReactNode[] = [];
    let word: ReactNode[] = [];
    const flushWord = (key: number) => {
      if (word.length === 0) return;
      nodes.push(
        <span key={`w${key}`} className={styles.word}>
          {word}
        </span>,
      );
      word = [];
    };

    tokens.forEach((token, tokenIndex) => {
      if (token.isWhitespace) {
        flushWord(tokenIndex);
        nodes.push(<Fragment key={tokenIndex}>{token.text}</Fragment>);
      } else {
        word.push(renderUnit(token, tokenIndex));
      }
    });
    flushWord(tokens.length);
    return nodes;
  };

  return (
    <Tag ref={setContainerRef} className={joinClassNames(styles.root, className)} {...rest}>
      <span className={styles.srOnly}>{content}</span>
      <span aria-hidden="true" className={styles.visual}>
        {paragraphs.map((tokens, paragraphIndex) => (
          <span key={paragraphIndex} className={styles.paragraph}>
            {renderParagraph(tokens)}
          </span>
        ))}
      </span>
    </Tag>
  );
}

export const AnimatedText = forwardRef(AnimatedTextInner) as <T extends ElementType = 'span'>(
  props: AnimatedTextProps<T> & { ref?: Ref<AnimatedTextHandle> },
) => ReactElement | null;

export default AnimatedText;
