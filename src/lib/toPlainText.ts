import { Children, isValidElement, type ReactNode } from 'react';

/**
 * children을 순수 텍스트로 변환한다.
 *
 * 한계: `<b>굵게</b>` 같은 중첩 인라인 엘리먼트가 섞여 있으면 그 안의
 * 글자는 뽑아내지만 태그 자체(굵기 등 스타일)는 사라진다. 즉 이 라이브러리는
 * "문자열 전체를 흩뿌리는" 용도로는 완벽하지만, 흩뿌려진 글자 하나하나에
 * 원래 인라인 스타일을 그대로 유지시켜주지는 않는다. 줄글 중간에 강조가
 * 있는 텍스트를 애니메이션하고 싶다면 `text`/`children`에는 평문을 넣고,
 * 강조는 CSS(색상 등)로 별도 처리하는 걸 권장한다.
 */
export const toPlainText = (node: ReactNode): string => {
  if (node === null || node === undefined || typeof node === 'boolean') return '';
  if (typeof node === 'string') return node;
  if (typeof node === 'number') return String(node);

  if (Array.isArray(node)) {
    return node.map(toPlainText).join('');
  }

  if (isValidElement(node)) {
    const props = node.props as { children?: ReactNode };
    return Children.toArray(props.children).map(toPlainText).join('');
  }

  return '';
};
