import styles from './RouteInfo.module.css';

interface RouteInfoProps {
  pickup: string;
  destination: string;
  /** 넓은 화면에서 출발지와 도착지를 큰 칸 두 개로 나눈다. 운전석에서 멀리 보는 기사 화면에 쓴다. */
  large?: boolean;
}

/** 출발지와 도착지. 순서를 색이나 모양이 아니라 글자로도 알 수 있게 한다. */
export function RouteInfo({ pickup, destination, large = false }: RouteInfoProps) {
  return (
    <dl className={large ? `${styles.route} ${styles.large}` : styles.route}>
      <div className={styles.pickup}>
        <dt>출발</dt>
        <dd>{pickup}</dd>
      </div>
      <div className={styles.destination}>
        <dt>도착</dt>
        <dd>{destination}</dd>
      </div>
    </dl>
  );
}
