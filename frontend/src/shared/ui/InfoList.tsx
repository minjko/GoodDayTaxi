import type { ReactNode } from 'react';
import styles from './InfoList.module.css';

/** 이름과 값을 한 줄씩 보여 준다. 값이 없는 줄은 그리지 않는다. */
export function InfoList({ items }: { items: Record<string, ReactNode> }) {
  return (
    <dl className={styles.list}>
      {Object.entries(items).map(
        ([name, value]) =>
          value != null && (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ),
      )}
    </dl>
  );
}
