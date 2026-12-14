import { describe, expect, it } from 'vitest';
import { getPreset, listPresetNames, registerPreset } from '../presets';

describe('preset registry', () => {
  it('기본 프리셋(fade, slide 포함)이 등록되어 있다', () => {
    const names = listPresetNames();
    expect(names).toEqual(expect.arrayContaining(['fade', 'slide', 'blur', 'rise', 'pop']));
  });

  it('이름으로 프리셋을 가져오면 기본값(duration/easing/stagger)이 채워진다', () => {
    const fade = getPreset('fade');
    expect(fade.from).toEqual({ opacity: 0 });
    expect(fade.to).toEqual({ opacity: 1 });
    expect(typeof fade.duration).toBe('number');
    expect(typeof fade.easing).toBe('string');
    expect(typeof fade.stagger).toBe('number');
  });

  it('등록되지 않은 이름을 요청하면 에러를 던진다', () => {
    expect(() => getPreset('이런-프리셋은-없음')).toThrow();
  });

  it('registerPreset으로 커스텀 프리셋을 하나의 객체로 추가할 수 있다', () => {
    registerPreset('test-flip', {
      name: 'test-flip',
      from: { opacity: 0, transform: 'rotateX(90deg)' },
      to: { opacity: 1, transform: 'rotateX(0deg)' },
    });

    expect(listPresetNames()).toContain('test-flip');
    const flip = getPreset('test-flip');
    expect(flip.from.transform).toBe('rotateX(90deg)');
    // 등록하지 않아도 기본값은 채워진다
    expect(flip.duration).toBeGreaterThan(0);
  });

  it('이름 대신 즉석 프리셋 객체를 바로 넘길 수도 있다', () => {
    const inline = getPreset({ name: 'inline', from: { opacity: 0 }, to: { opacity: 1 }, duration: 123 });
    expect(inline.duration).toBe(123);
  });
});
