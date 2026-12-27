import { TaxiArt } from '@/shared/ui/TaxiArt';
import { formatPlate } from '../model/account';
import { useDriver } from '../model/useAccount';
import styles from './DriverSummary.module.css';

/** 타기 전에 확인할 차량과 기사. 불러오지 못해도 이용은 이어져야 하므로 안내만 한다. */
export function DriverSummary({ driverId }: { driverId: string }) {
  const { data: driver, isPending } = useDriver(driverId);
  if (!driver)
    return <p>{isPending ? '차량 정보를 불러오고 있어요.' : '차량 정보를 불러오지 못했어요.'}</p>;
  return (
    <div className={styles.row}>
      <div>
        <strong className={styles.plate}>{formatPlate(driver.vehicle.plate)}</strong>
        <p className={styles.vehicle}>
          {driver.vehicle.color} {driver.vehicle.model}
        </p>
        <p>{driver.name} 기사님</p>
      </div>
      <TaxiArt className={styles.taxi} />
    </div>
  );
}
