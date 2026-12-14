import { useRef, useState } from 'react';
import { AnimatedText, type AnimatedTextHandle } from '../lib';
import styles from './demo.module.scss';

export const ReducedMotionDemo = () => {
  const [ignore, setIgnore] = useState(false);
  const ref = useRef<AnimatedTextHandle>(null);

  return (
    <div className={styles.card}>
      <p className={styles.note}>
        OS나 브라우저에서 동작 줄이기(prefers-reduced-motion)를 켜 두면 애니메이션 없이 바로 최종
        상태를 보여준다. 아래 체크박스로 그 설정을 무시하도록 강제할 수도 있다.
      </p>

      <label className={styles.checkboxRow}>
        <input type="checkbox" checked={ignore} onChange={(e) => setIgnore(e.target.checked)} />
        <span className={styles.label}>reducedMotion=&quot;ignore&quot; (항상 애니메이션 재생)</span>
      </label>

      <div className={styles.previewStage}>
        <AnimatedText
          ref={ref}
          text="동작 줄이기 설정을 존중한다"
          preset="slide"
          split="word"
          trigger="manual"
          reducedMotion={ignore ? 'ignore' : 'respect'}
        />
      </div>

      <div className={styles.actionsRow}>
        <button type="button" className={styles.button} onClick={() => ref.current?.replay()}>
          다시 재생
        </button>
      </div>
    </div>
  );
};

export default ReducedMotionDemo;
