/**
 * 프리셋 = 데이터.
 *
 * 새 모션을 추가하고 싶을 때 SCSS에 클래스를 새로 만들 필요 없이,
 * `from`/`to` 키프레임 객체 하나를 등록하면 끝나도록 만들었다.
 * 실제 애니메이션은 Web Animations API(`element.animate`)로 재생한다.
 */

export type Keyframe = Record<string, string | number>;

export interface Preset {
  /** 프리셋 식별용 이름(디버깅/표시용) */
  name: string;
  /** 시작 상태 */
  from: Keyframe;
  /** 끝 상태(최종적으로 보여야 하는 모습) */
  to: Keyframe;
  /** 한 유닛(글자/단어/줄)의 애니메이션 길이(ms) */
  duration?: number;
  /** easing 함수 */
  easing?: string;
  /** 유닛 사이 지연 간격(ms). index * stagger 로 적용된다. */
  stagger?: number;
}

/**
 * 라이브러리가 기본 제공하는 프리셋 이름들.
 * 사용자가 자기 패키지에서 이 인터페이스를 module augmentation 으로 넓히면
 * (`declare module` 로 키를 추가하면) 커스텀 프리셋 이름도 자동완성된다.
 *
 * ```ts
 * declare module 'orca-text-interaction/lib/presets' {
 *   interface PresetRegistry {
 *     myPreset: Preset;
 *   }
 * }
 * ```
 */
export interface PresetRegistry {
  fade: Preset;
  slide: Preset;
  blur: Preset;
  rise: Preset;
  pop: Preset;
}

export type RegisteredPresetName = keyof PresetRegistry;

/** preset prop 에 넣을 수 있는 값: 등록된 이름, 혹은 즉석에서 만든 프리셋 객체 */
export type PresetInput = RegisteredPresetName | (string & {}) | Preset;

const DEFAULT_DURATION = 600;
const DEFAULT_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';
const DEFAULT_STAGGER = 40;

const withDefaults = (preset: Preset): Required<Preset> => ({
  duration: DEFAULT_DURATION,
  easing: DEFAULT_EASING,
  stagger: DEFAULT_STAGGER,
  ...preset,
});

const builtins: Record<RegisteredPresetName, Preset> = {
  fade: {
    name: 'fade',
    from: { opacity: 0 },
    to: { opacity: 1 },
  },
  slide: {
    name: 'slide',
    from: { opacity: 0, transform: 'translateX(-0.6em)' },
    to: { opacity: 1, transform: 'translateX(0)' },
  },
  blur: {
    name: 'blur',
    from: { opacity: 0, filter: 'blur(8px)' },
    to: { opacity: 1, filter: 'blur(0px)' },
    duration: 700,
  },
  rise: {
    name: 'rise',
    from: { opacity: 0, transform: 'translateY(0.9em)' },
    to: { opacity: 1, transform: 'translateY(0)' },
    easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
  },
  pop: {
    name: 'pop',
    from: { opacity: 0, transform: 'scale(0.4) rotate(-6deg)' },
    to: { opacity: 1, transform: 'scale(1) rotate(0deg)' },
    duration: 500,
    easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    stagger: 30,
  },
};

const registry = new Map<string, Preset>(Object.entries(builtins));

/**
 * 새 프리셋을 전역 레지스트리에 등록한다.
 * 등록 후에는 `preset="내이름"` 처럼 이름으로만 참조할 수 있다.
 * 한 곳(이 객체)만 수정하면 되도록 만든 게 핵심이다.
 */
export const registerPreset = (name: string, preset: Preset): void => {
  registry.set(name, preset);
};

export const getPreset = (input: PresetInput): Required<Preset> => {
  if (typeof input === 'string') {
    const found = registry.get(input);
    if (!found) {
      throw new Error(
        `[AnimatedText] "${input}" 프리셋을 찾을 수 없어요. registerPreset으로 등록했는지 확인해 주세요.`,
      );
    }
    return withDefaults(found);
  }
  return withDefaults(input);
};

export const listPresetNames = (): string[] => Array.from(registry.keys());
