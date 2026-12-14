import { useEffect, useRef, useState } from 'react';
import { AnimatedText, getPreset, listPresetNames, type AnimatedTextHandle, type SplitType, type TriggerType } from '../lib';
import styles from './demo.module.scss';

const DEFAULT_TEXT = '흩뿌려지는 글자를 직접 가지고 논다';

const SPLIT_OPTIONS: { value: SplitType; label: string }[] = [
  { value: 'character', label: '글자' },
  { value: 'word', label: '단어' },
  { value: 'line', label: '줄' },
];

const TRIGGER_OPTIONS: { value: TriggerType; label: string }[] = [
  { value: 'manual', label: '수동' },
  { value: 'mount', label: '마운트 시' },
  { value: 'inView', label: '화면에 보일 때' },
];

const generateSnippet = ({
  text,
  preset,
  split,
  trigger,
  stagger,
  duration,
}: {
  text: string;
  preset: string;
  split: SplitType;
  trigger: TriggerType;
  stagger: number;
  duration: number;
}): string =>
  `<AnimatedText\n  text={${JSON.stringify(text)}}\n  preset="${preset}"\n  split="${split}"\n  trigger="${trigger}"\n  stagger={${stagger}}\n  duration={${duration}}\n/>`;

export const Playground = () => {
  const [text, setText] = useState(DEFAULT_TEXT);
  const [preset, setPreset] = useState('fade');
  const [split, setSplit] = useState<SplitType>('character');
  const [trigger, setTrigger] = useState<TriggerType>('manual');
  const [stagger, setStagger] = useState(() => getPreset('fade').stagger);
  const [duration, setDuration] = useState(() => getPreset('fade').duration);
  const [copied, setCopied] = useState(false);
  const ref = useRef<AnimatedTextHandle>(null);

  useEffect(() => {
    const current = getPreset(preset);
    setStagger(current.stagger);
    setDuration(current.duration);
  }, [preset]);

  // 설정이 바뀌면 그 자리에서 바로 다시 재생해서 결과를 즉시 보여준다.
  useEffect(() => {
    ref.current?.replay();
  }, [text, preset, split, trigger, stagger, duration]);

  const snippet = generateSnippet({ text, preset, split, trigger, stagger, duration });

  const copySnippet = () => {
    navigator.clipboard
      ?.writeText(snippet)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      })
      .catch(() => undefined);
  };

  return (
    <div className={styles.playground}>
      <div className={styles.playgroundStageWrap}>
        <div className={styles.playgroundStage}>
          <AnimatedText
            ref={ref}
            as="p"
            text={text}
            preset={preset}
            split={split}
            trigger={trigger}
            duration={duration}
            stagger={stagger}
          />
        </div>

        <div className={styles.snippetBlock}>
          <div className={styles.snippetHead}>
            <span>지금 설정과 똑같은 코드</span>
            <button type="button" className={styles.snippetCopy} onClick={copySnippet}>
              {copied ? '복사됨' : '복사하기'}
            </button>
          </div>
          <pre className={styles.codeBlock}>
            <code>{snippet}</code>
          </pre>
        </div>
      </div>

      <div className={styles.playgroundPanel}>
        <label className={styles.field}>
          <span className={styles.label}>문구</span>
          <textarea
            className={styles.textarea}
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={2}
            maxLength={120}
          />
        </label>

        <div className={styles.fieldRow}>
          <label className={styles.field}>
            <span className={styles.label}>프리셋</span>
            <select className={styles.select} value={preset} onChange={(e) => setPreset(e.target.value)}>
              {listPresetNames().map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>

          <label className={styles.field}>
            <span className={styles.label}>분리 단위</span>
            <select
              className={styles.select}
              value={split}
              onChange={(e) => setSplit(e.target.value as SplitType)}
            >
              {SPLIT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className={styles.field}>
          <span className={styles.label}>재생 시점</span>
          <select
            className={styles.select}
            value={trigger}
            onChange={(e) => setTrigger(e.target.value as TriggerType)}
          >
            {TRIGGER_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className={styles.field}>
          <span className={styles.label}>
            <span>유닛 간 지연</span>
            <span>{stagger}ms</span>
          </span>
          <input
            className={styles.range}
            type="range"
            min={0}
            max={150}
            step={5}
            value={stagger}
            onChange={(e) => setStagger(Number(e.target.value))}
          />
        </label>

        <label className={styles.field}>
          <span className={styles.label}>
            <span>애니메이션 길이</span>
            <span>{duration}ms</span>
          </span>
          <input
            className={styles.range}
            type="range"
            min={100}
            max={1500}
            step={50}
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
          />
        </label>

        <button type="button" className={styles.buttonPrimary} onClick={() => ref.current?.replay()}>
          다시 재생
        </button>
      </div>
    </div>
  );
};

export default Playground;
