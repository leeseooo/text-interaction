import { registerPreset, type Preset } from '../lib';

/**
 * 이 파일이 import되는 순간 'wiggle' 프리셋이 라이브러리 레지스트리에 등록된다.
 * 데모 페이지 어디서든 preset="wiggle" 로 바로 쓸 수 있다.
 */
export const wigglePreset: Preset = {
  name: 'wiggle',
  from: { opacity: 0, transform: 'translateY(0.4em) rotate(8deg)' },
  to: { opacity: 1, transform: 'translateY(0) rotate(0deg)' },
  duration: 550,
  easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  stagger: 35,
};

registerPreset('wiggle', wigglePreset);

export const customPresetCode = `import { registerPreset } from 'text-interaction/lib';

// 객체 하나 = 프리셋 하나. 등록하는 순간 preset="wiggle" 로 쓸 수 있다.
registerPreset('wiggle', {
  name: 'wiggle',
  from: { opacity: 0, transform: 'translateY(0.4em) rotate(8deg)' },
  to: { opacity: 1, transform: 'translateY(0) rotate(0deg)' },
  duration: 550,
  easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  stagger: 35,
});

<AnimatedText preset="wiggle" split="word" text="방금 등록한 프리셋이 바로 여기서 돌아가요" />`;
