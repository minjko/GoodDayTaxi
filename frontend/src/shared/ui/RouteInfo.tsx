import styles from './RouteInfo.module.css';

/** 출발지와 도착지. 순서를 색이 아니라 글자로도 알 수 있게 한다. */
export function RouteInfo({ pickup, destination }: { pickup: string; destination: string }) {
  return (
    <dl className={styles.route}>
      <div>
        <dt>출발</dt>
        <dd>{pickup}</dd>
      </div>
      <div>
        <dt>도착</dt>
        <dd>{destination}</dd>
      </div>
    </dl>
  );
}
