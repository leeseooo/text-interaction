import styles from './demo.module.scss';

interface SegmentedControlProps<T extends string> {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
}

/**
 * select를 대체하는 세그먼트 버튼 그룹.
 * 각 버튼은 평범한 button이라 탭으로 하나씩 접근할 수 있고,
 * aria-pressed로 현재 선택 상태를 알린다.
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: SegmentedControlProps<T>) {
  return (
    <div className={styles.segmented} role="group" aria-label={ariaLabel}>
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          aria-pressed={opt.value === value}
          data-active={opt.value === value ? '' : undefined}
          className={styles.segmentedButton}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export default SegmentedControl;
