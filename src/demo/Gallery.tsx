import { useRef } from 'react';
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
    <div className={styles.galleryList}>
      {listPresetNames().map((presetName) => (
        <div key={presetName} className={styles.galleryRow}>
          <span className={styles.galleryName}>{presetName}</span>
          <div className={styles.galleryStages}>
            {SPLITS.map((split) => {
              const key = `${presetName}-${split.value}`;
              return (
                <button
                  key={key}
                  type="button"
                  className={styles.galleryStageButton}
                  onMouseEnter={() => handles.current[key]?.replay()}
                  onFocus={() => handles.current[key]?.replay()}
                >
                  <span className={styles.galleryStageLabel}>{split.label}</span>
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
          </div>
        </div>
      ))}
    </div>
  );
};

export default Gallery;
