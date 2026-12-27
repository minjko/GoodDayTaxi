import { Icon } from './Icon';
import styles from './Timeline.module.css';

export interface TimelineStep {
  title: string;
  /** 시각이나 지금 하고 있는 일 */
  detail?: string | undefined;
}

const STATE_LABEL = { done: '완료', current: '진행 중', todo: '예정' } as const;

/** 정해진 순서와 지금 위치. current보다 앞은 끝난 것으로 그린다. */
export function Timeline({ steps, current }: { steps: readonly TimelineStep[]; current: number }) {
  return (
    <ol className={styles.timeline}>
      {steps.map(({ title, detail }, index) => {
        const state = index < current ? 'done' : index === current ? 'current' : 'todo';
        return (
          <li
            key={title}
            className={styles[state]}
            aria-current={state === 'current' ? 'step' : undefined}
          >
            <span className={styles.mark}>
              {state === 'done' && <Icon name="check" size={16} />}
            </span>
            <span className={styles.title}>{title}</span>
            <span className={styles.hidden}>{STATE_LABEL[state]}</span>
            {detail && <span className={styles.detail}>{detail}</span>}
          </li>
        );
      })}
    </ol>
  );
}
