import { Fragment, useRef } from 'react';
import { AnimatedText, listPresetNames, type AnimatedTextHandle, type SplitType } from '../lib';
import styles from './demo.module.scss';

const SPLITS: { value: SplitType; label: string }[] = [
  { value: 'character', label: '글자' },
  { value: 'word', label: '단어' },
  { value: 'line', label: '줄' },
];

const SAMPLE: Record<SplitType, string> = {
  character: '모든 프리셋이',
  word: '모든 분리 단위에서',
  line: '똑같이 작동한다\n줄도 마찬가지다',
};

export const Gallery = () => {
  const handles = useRef<Record<string, AnimatedTextHandle | null>>({});

  return (
    <div className={styles.matrix}>
      <span className={styles.matrixCorner} />
      {SPLITS.map((split) => (
        <span key={split.value} className={styles.matrixHeadCell}>
          {split.label}
        </span>
      ))}

      {listPresetNames().map((presetName) => (
        <Fragment key={presetName}>
          <span className={styles.matrixRowName}>{presetName}</span>
          {SPLITS.map((split) => {
            const key = `${presetName}-${split.value}`;
            return (
              <button
                key={key}
                type="button"
                className={styles.matrixCell}
                onMouseEnter={() => handles.current[key]?.replay()}
                onFocus={() => handles.current[key]?.replay()}
              >
                <span className={styles.matrixCellLabel}>{split.label}</span>
                <AnimatedText
                  ref={(el) => {
                    handles.current[key] = el;
                  }}
                  text={SAMPLE[split.value]}
                  preset={presetName}
                  split={split.value}
                  trigger="inView"
                />
              </button>
            );
          })}
        </Fragment>
      ))}
    </div>
  );
};

export default Gallery;
