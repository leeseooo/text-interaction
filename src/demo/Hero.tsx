import { useEffect, useRef, useState } from 'react';
import { AnimatedText, type AnimatedTextHandle } from '../lib';
import { usePageMotionEnabled } from './usePageMotion';
import styles from './demo.module.scss';

const HERO_DEFAULT_TEXT = '문장에 숨을 불어넣는 방법';
const HERO_PRESETS = ['rise', 'pop', 'blur', 'slide'] as const;

export const Hero = () => {
  const [draft, setDraft] = useState(HERO_DEFAULT_TEXT);
  const [text, setText] = useState(HERO_DEFAULT_TEXT);
  const [presetIndex, setPresetIndex] = useState(0);
  const ref = useRef<AnimatedTextHandle>(null);
  const motionEnabled = usePageMotionEnabled();

  // 입력을 멈추면 잠시 뒤 헤드라인에 그대로 반영한다.
  useEffect(() => {
    const id = setTimeout(() => {
      setText(draft.trim() === '' ? HERO_DEFAULT_TEXT : draft);
    }, 500);
    return () => clearTimeout(id);
  }, [draft]);

  // 문구나 프리셋이 바뀌면 바로 다시 재생한다.
  useEffect(() => {
    ref.current?.replay();
  }, [text, presetIndex]);

  // 가만히 둬도 프리셋이 한 번씩 바뀌면서 계속 움직인다. 모션을 줄이고 싶은 사람에게는 끈다.
  useEffect(() => {
    if (!motionEnabled) return;
    const id = setInterval(() => {
      setPresetIndex((i) => (i + 1) % HERO_PRESETS.length);
    }, 3400);
    return () => clearInterval(id);
  }, [motionEnabled]);

  return (
    <section className={styles.hero}>
      <div className={styles.heroInner}>
        <div className={styles.heroTop}>
          <span className={styles.heroEyebrow}>text-interaction</span>
          <span className={styles.heroPresetTag}>{HERO_PRESETS[presetIndex]}</span>
        </div>

        <AnimatedText
          ref={ref}
          as="h1"
          className={styles.heroHeadline}
          text={text}
          preset={HERO_PRESETS[presetIndex]}
          split="character"
          trigger="manual"
          onMouseEnter={() => ref.current?.replay()}
          onClick={() => setPresetIndex((i) => (i + 1) % HERO_PRESETS.length)}
          title="클릭하면 다른 느낌으로, 마우스를 올리면 다시 재생돼요"
        />

        <p className={styles.heroSub}>
          글자 하나, 단어 하나, 줄 하나를 원하는 모양으로 움직이는 React 컴포넌트다.
          마우스를 올리거나 클릭해서 직접 느껴볼 수 있다.
        </p>

        <form
          className={styles.heroForm}
          onSubmit={(e) => {
            e.preventDefault();
            setText(draft.trim() === '' ? HERO_DEFAULT_TEXT : draft);
            ref.current?.replay();
          }}
        >
          <input
            className={styles.heroInput}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="여기에 원하는 문장을 적어보기"
            aria-label="헤드라인에 넣어볼 문장"
            maxLength={40}
          />
          <button type="submit" className={styles.heroButton}>
            이 문장으로 보기
          </button>
        </form>
      </div>
    </section>
  );
};

export default Hero;
