import { AnimatedText, segmentGraphemes } from '../lib';
import styles from './demo.module.scss';

const SAMPLE = '안녕👨‍👩‍👧가족🇰🇷여행';

export const EmojiDemo = () => {
  const naive = [...SAMPLE];
  const correct = segmentGraphemes(SAMPLE);

  // 올바른 grapheme 하나가 코드포인트 여러 개로 이루어져 있다면,
  // 그 코드포인트들은 [...text]가 쪼갠 "깨진 조각"이다.
  const brokenFlags: boolean[] = [];
  correct.forEach((segment) => {
    const codepoints = [...segment.text];
    codepoints.forEach(() => brokenFlags.push(codepoints.length > 1));
  });

  return (
    <div>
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

      <div className={styles.compareStack}>
        <div className={styles.compareRow}>
          <span className={styles.compareRowLabel}>[...text], {naive.length}글자로 쪼개짐 (깨짐)</span>
          <div className={styles.compareTiles}>
            {naive.map((char, i) => (
              <span
                key={i}
                className={brokenFlags[i] ? `${styles.charBox} ${styles.charBoxBroken}` : styles.charBox}
              >
                {char}
              </span>
            ))}
          </div>
        </div>

        <div className={styles.compareRow}>
          <span className={styles.compareRowLabel}>Intl.Segmenter, {correct.length}글자로 쪼개짐 (정상)</span>
          <div className={styles.compareTiles}>
            {correct.map((token, i) => (
              <span key={i} className={styles.charBox}>
                {token.text}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmojiDemo;
