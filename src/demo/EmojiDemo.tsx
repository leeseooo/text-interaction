import { AnimatedText, segmentGraphemes } from '../lib';
import styles from './demo.module.scss';

const SAMPLE = '안녕👨‍👩‍👧가족🇰🇷여행';

export const EmojiDemo = () => {
  const naive = [...SAMPLE];
  const correct = segmentGraphemes(SAMPLE).map((t) => t.text);

  return (
    <div className={styles.card}>
      <div className={styles.emojiRow}>
        <div className={styles.previewStage}>
          <AnimatedText
            className={styles.emojiSample}
            text={SAMPLE}
            preset="pop"
            split="character"
            trigger="inView"
            repeatInView
          />
        </div>

        <div className={styles.compareGrid}>
          <div className={styles.compareBox}>
            <div className={styles.compareBoxLabel}>[...text], {naive.length}글자로 쪼개짐 (깨짐)</div>
            <div>
              {naive.map((char, i) => (
                <span key={i} className={styles.charBox}>
                  {char}
                </span>
              ))}
            </div>
          </div>
          <div className={styles.compareBox}>
            <div className={styles.compareBoxLabel}>
              Intl.Segmenter, {correct.length}글자로 쪼개짐 (정상)
            </div>
            <div>
              {correct.map((char, i) => (
                <span key={i} className={styles.charBox}>
                  {char}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmojiDemo;
