import { useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { AnimatedText, type AnimatedTextHandle } from '../lib';
import styles from './demo.module.scss';

const SAMPLE =
  '핸들을 끌어서 너비를 바꿔보자. ResizeObserver가 실제로 렌더링된 줄 위치를 다시 재서 묶기 때문에, 폭이 달라져도 항상 보이는 그대로 줄 단위 애니메이션이 적용된다.';

const MIN_WIDTH = 200;
const MAX_WIDTH = 640;
const clampWidth = (value: number) => Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, value));

export const LineSplitDemo = () => {
  const [width, setWidth] = useState(420);
  const stageRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const ref = useRef<AnimatedTextHandle>(null);

  const applyFromPointer = (clientX: number) => {
    const stageLeft = stageRef.current?.getBoundingClientRect().left ?? 0;
    setWidth(clampWidth(clientX - stageLeft));
  };

  const onHandlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onHandlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    applyFromPointer(e.clientX);
  };

  const onHandlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const onHandleKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') setWidth((w) => clampWidth(w - 16));
    if (e.key === 'ArrowRight') setWidth((w) => clampWidth(w + 16));
  };

  return (
    <div className={styles.card}>
      <div className={styles.lineSplitStage} ref={stageRef}>
        <div className={styles.resizableBox} style={{ width, maxWidth: '100%' }}>
          <AnimatedText
            ref={ref}
            as="p"
            text={SAMPLE}
            preset="rise"
            split="line"
            trigger="inView"
            repeatInView
          />
          <div
            className={styles.dragHandle}
            role="slider"
            tabIndex={0}
            aria-label="박스 너비"
            aria-valuemin={MIN_WIDTH}
            aria-valuemax={MAX_WIDTH}
            aria-valuenow={width}
            onPointerDown={onHandlePointerDown}
            onPointerMove={onHandlePointerMove}
            onPointerUp={onHandlePointerUp}
            onKeyDown={onHandleKeyDown}
          >
            <span className={styles.dragHandleGrip} />
          </div>
        </div>
      </div>

      <div className={styles.widthReadout}>박스 너비 {width}px, 핸들을 끌거나 화살표 키로 조절</div>

      <div className={styles.actionsRow}>
        <button type="button" className={styles.button} onClick={() => ref.current?.replay()}>
          다시 재생
        </button>
      </div>
    </div>
  );
};

export default LineSplitDemo;
