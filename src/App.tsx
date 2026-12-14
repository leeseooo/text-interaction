import './demo/customPreset';
import styles from './demo/demo.module.scss';
import { Hero } from './demo/Hero';
import { Playground } from './demo/Playground';
import { Gallery } from './demo/Gallery';
import { LineSplitDemo } from './demo/LineSplitDemo';
import { EmojiDemo } from './demo/EmojiDemo';
import { ReducedMotionDemo } from './demo/ReducedMotionDemo';
import { CustomPresetDemo } from './demo/CustomPresetDemo';

const GITHUB_URL = 'https://github.com/leeseooo/text-interaction';

const Band = ({
  tone,
  title,
  description,
  children,
}: {
  tone: 'a' | 'b';
  title: string;
  description: string;
  children: React.ReactNode;
}) => (
  <section className={tone === 'a' ? styles.bandA : styles.bandB}>
    <div className={styles.bandInner}>
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>{title}</h2>
        <p className={styles.sectionDesc}>{description}</p>
      </div>
      {children}
    </div>
  </section>
);

function App() {
  return (
    <div className={styles.page}>
      <header className={styles.siteHeader}>
        <span className={styles.wordmark}>text-interaction</span>
        <a href={GITHUB_URL} className={styles.githubLink} target="_blank" rel="noreferrer">
          GitHub
        </a>
      </header>

      <main>
        <Hero />

        <Band
          tone="a"
          title="플레이그라운드"
          description="문구, 프리셋, 분리 단위, 재생 시점을 직접 바꾸면 미리보기가 그 자리에서 바로 다시 재생된다. 지금 설정 그대로 복사해서 쓸 수 있는 코드도 같이 나온다."
        >
          <Playground />
        </Band>

        <Band
          tone="b"
          title="프리셋 갤러리"
          description="기본 프리셋이 글자, 단어, 줄 단위 모두에서 어떻게 보이는지 모아뒀다. 마우스를 올리면 다시 재생된다."
        >
          <Gallery />
        </Band>

        <Band
          tone="a"
          title="진짜 줄바꿈을 보는 줄 분리"
          description="글자 수로 대충 끊지 않는다. 단어 span을 실제로 렌더링한 뒤 각자의 위치를 측정해서 같은 줄에 있는 단어끼리 묶는다. 핸들을 끌어서 너비를 바꿔보면 줄 구성이 다시 계산된다."
        >
          <LineSplitDemo />
        </Band>

        <Band
          tone="b"
          title="이모지와 한글이 안 깨지는 이유"
          description="[...text]로 쪼개면 사람 모양 이모지 조합이 중간에서 잘린다. Intl.Segmenter로 사람이 보는 글자 단위를 기준으로 나누면 이모지와 한글이 항상 온전하게 유지된다."
        >
          <EmojiDemo />
        </Band>

        <Band
          tone="a"
          title="동작을 줄이고 싶은 사람을 위한 배려"
          description="누군가에게는 이런 모션이 불편할 수 있다. prefers-reduced-motion을 존중하는 게 기본값이다."
        >
          <ReducedMotionDemo />
        </Band>

        <Band
          tone="b"
          title="내 프리셋 만들기"
          description="프리셋은 그냥 객체다. 아래 슬라이더로 시작과 끝 상태를 직접 바꿔보면서 느낌을 맞춰볼 수 있다."
        >
          <CustomPresetDemo />
        </Band>
      </main>

      <footer className={styles.siteFooter}>
        <span>React 19, TypeScript, Vite로 만든 텍스트 애니메이션 라이브러리다.</span>
        <a href={GITHUB_URL} target="_blank" rel="noreferrer">
          GitHub에서 코드 보기
        </a>
      </footer>
    </div>
  );
}

export default App;
