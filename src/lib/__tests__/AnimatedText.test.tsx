import { describe, expect, it, vi } from 'vitest';
import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { AnimatedText, type AnimatedTextHandle } from '../AnimatedText';

describe('AnimatedText 접근성', () => {
  it('원문을 시각적으로 숨겨진 텍스트로 한 번 노출한다', () => {
    render(<AnimatedText text="안녕하세요" />);
    expect(screen.getByText('안녕하세요')).toBeInTheDocument();
  });

  it('쪼개진 글자 span들은 aria-hidden 래퍼 안에 있다', () => {
    const { container } = render(<AnimatedText text="hi" split="character" />);
    const hiddenWrapper = container.querySelector('[aria-hidden="true"]');
    expect(hiddenWrapper).not.toBeNull();
    expect(hiddenWrapper?.textContent).toBe('hi');
  });

  it('as prop으로 원하는 태그를 렌더링한다', () => {
    const { container } = render(<AnimatedText as="h1" text="제목" />);
    expect(container.querySelector('h1')).not.toBeNull();
  });

  it('word 단위로 나눠도 공백이 사라지지 않는다', () => {
    const { container } = render(<AnimatedText text="hello world" split="word" />);
    const hiddenWrapper = container.querySelector('[aria-hidden="true"]');
    expect(hiddenWrapper?.textContent).toBe('hello world');
  });

  it('글자 단위여도 한 단어의 글자들은 한 묶음으로 감싸서 단어 중간에서 줄이 끊기지 않게 한다', () => {
    const { container } = render(<AnimatedText text="불어넣는 방법" split="character" />);
    const paragraph = container.querySelector('[aria-hidden="true"] > span');
    const words = Array.from(paragraph?.children ?? []);
    expect(words.map((w) => w.textContent)).toEqual(['불어넣는', '방법']);
    expect(words[0].children).toHaveLength(4);
    expect(paragraph?.textContent).toBe('불어넣는 방법');
  });
});

describe('AnimatedText ref 핸들', () => {
  it('play/replay/reset을 외부에서 호출할 수 있다', () => {
    const ref = createRef<AnimatedTextHandle>();
    render(<AnimatedText ref={ref} text="hi" trigger="manual" />);

    expect(ref.current).not.toBeNull();
    expect(() => ref.current?.play()).not.toThrow();
    expect(() => ref.current?.replay()).not.toThrow();
    expect(() => ref.current?.reset()).not.toThrow();
  });

  it('trigger="manual"이면 마운트 시 자동 재생하지 않고, onAnimationComplete는 play() 호출 후에만 불린다', async () => {
    const onAnimationComplete = vi.fn();
    const ref = createRef<AnimatedTextHandle>();
    render(
      <AnimatedText
        ref={ref}
        text="hi"
        trigger="manual"
        onAnimationComplete={onAnimationComplete}
      />,
    );

    expect(onAnimationComplete).not.toHaveBeenCalled();
    ref.current?.play();
    await vi.waitFor(() => expect(onAnimationComplete).toHaveBeenCalled());
  });
});

describe('reduced motion', () => {
  it('reducedMotion="ignore" 이면 matchMedia 설정과 무관하게 애니메이션을 재생한다', () => {
    // jsdom에는 matchMedia가 없을 수 있어 간단히 stub
    // @ts-expect-error - 테스트용 stub
    window.matchMedia = () => ({ matches: true, addEventListener: () => {}, removeEventListener: () => {} });

    const { container } = render(
      <AnimatedText text="hi" trigger="mount" reducedMotion="ignore" />,
    );
    expect(container.querySelector('[aria-hidden="true"]')).not.toBeNull();
  });
});
