import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatedText, type AnimatedTextHandle, type Preset, type SplitType } from '../lib';
import { customPresetCode } from './customPreset';
import { SegmentedControl } from './SegmentedControl';
import styles from './demo.module.scss';

const SPLIT_OPTIONS: { value: SplitType; label: string }[] = [
  { value: 'character', label: '글자' },
  { value: 'word', label: '단어' },
];

const DEFAULT_TEXT = '방금 만든 프리셋이 바로 여기서 돌아간다';

export const CustomPresetDemo = () => {
  const [text, setText] = useState(DEFAULT_TEXT);
  const [split, setSplit] = useState<SplitType>('word');
  const [fromOpacity, setFromOpacity] = useState(0);
  const [toOpacity, setToOpacity] = useState(1);
  const [fromY, setFromY] = useState(0.4);
  const [toY, setToY] = useState(0);
  const [fromRotate, setFromRotate] = useState(8);
  const [toRotate, setToRotate] = useState(0);
  const [duration, setDuration] = useState(550);
  const [stagger, setStagger] = useState(35);
  const ref = useRef<AnimatedTextHandle>(null);

  const preset: Preset = useMemo(
    () => ({
      name: 'custom',
      from: { opacity: fromOpacity, transform: `translateY(${fromY}em) rotate(${fromRotate}deg)` },
      to: { opacity: toOpacity, transform: `translateY(${toY}em) rotate(${toRotate}deg)` },
      duration,
      easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      stagger,
    }),
    [fromOpacity, toOpacity, fromY, toY, fromRotate, toRotate, duration, stagger],
  );

  useEffect(() => {
    ref.current?.replay();
  }, [preset, text, split]);

  const snippet = `registerPreset('myPreset', {\n  name: 'myPreset',\n  from: { opacity: ${fromOpacity}, transform: 'translateY(${fromY}em) rotate(${fromRotate}deg)' },\n  to: { opacity: ${toOpacity}, transform: 'translateY(${toY}em) rotate(${toRotate}deg)' },\n  duration: ${duration},\n  stagger: ${stagger},\n});`;

  return (
    <div className={styles.customPresetLayout}>
      <div className={styles.customPresetBlock}>
        <p className={styles.note}>
          프리셋은 그냥 객체다. registerPreset으로 이름을 붙여 전역에 등록할 수도 있고, 이름 없이
          preset 자리에 객체를 바로 넘겨도 똑같이 동작한다.
        </p>
        <pre className={styles.codeBlock}>
          <code>{customPresetCode}</code>
        </pre>
        <div className={styles.previewStage}>
          <AnimatedText preset="wiggle" split="word" trigger="inView" repeatInView text="이 프리셋도 등록된 프리셋이다" />
        </div>
      </div>

      <div className={styles.customPresetBlock}>
        <div className={styles.previewStage}>
          <AnimatedText ref={ref} as="p" text={text} preset={preset} split={split} trigger="manual" />
        </div>

        <div className={styles.controlsGrid}>
          <label className={styles.field} style={{ gridColumn: '1 / -1' }}>
            <span className={styles.label}>문구</span>
            <input className={styles.input} value={text} onChange={(e) => setText(e.target.value)} maxLength={60} />
          </label>

          <label className={styles.field} style={{ gridColumn: '1 / -1' }}>
            <span className={styles.label}>분리 단위</span>
            <SegmentedControl ariaLabel="분리 단위" value={split} onChange={setSplit} options={SPLIT_OPTIONS} />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>
              <span>시작 투명도</span>
              <span>{fromOpacity}</span>
            </span>
            <input className={styles.range} type="range" min={0} max={1} step={0.05} value={fromOpacity} onChange={(e) => setFromOpacity(Number(e.target.value))} />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>
              <span>끝 투명도</span>
              <span>{toOpacity}</span>
            </span>
            <input className={styles.range} type="range" min={0} max={1} step={0.05} value={toOpacity} onChange={(e) => setToOpacity(Number(e.target.value))} />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>
              <span>시작 세로 위치</span>
              <span>{fromY}em</span>
            </span>
            <input className={styles.range} type="range" min={-2} max={2} step={0.1} value={fromY} onChange={(e) => setFromY(Number(e.target.value))} />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>
              <span>끝 세로 위치</span>
              <span>{toY}em</span>
            </span>
            <input className={styles.range} type="range" min={-2} max={2} step={0.1} value={toY} onChange={(e) => setToY(Number(e.target.value))} />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>
              <span>시작 회전</span>
              <span>{fromRotate}deg</span>
            </span>
            <input className={styles.range} type="range" min={-180} max={180} step={1} value={fromRotate} onChange={(e) => setFromRotate(Number(e.target.value))} />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>
              <span>끝 회전</span>
              <span>{toRotate}deg</span>
            </span>
            <input className={styles.range} type="range" min={-180} max={180} step={1} value={toRotate} onChange={(e) => setToRotate(Number(e.target.value))} />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>
              <span>길이</span>
              <span>{duration}ms</span>
            </span>
            <input className={styles.range} type="range" min={100} max={1500} step={50} value={duration} onChange={(e) => setDuration(Number(e.target.value))} />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>
              <span>유닛 간 지연</span>
              <span>{stagger}ms</span>
            </span>
            <input className={styles.range} type="range" min={0} max={150} step={5} value={stagger} onChange={(e) => setStagger(Number(e.target.value))} />
          </label>
        </div>

        <pre className={styles.codeBlock} style={{ marginTop: '1rem' }}>
          <code>{snippet}</code>
        </pre>

        <div className={styles.actionsRow}>
          <button type="button" className={styles.buttonPrimary} onClick={() => ref.current?.replay()}>
            다시 재생
          </button>
        </div>
      </div>
    </div>
  );
};

export default CustomPresetDemo;
