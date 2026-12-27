export interface Profile {
  name: string;
  email: string;
  phone: string;
}

export interface Vehicle {
  plate: string;
  model: string;
  color: string;
}

export interface Driver {
  name: string;
  vehicle: Vehicle;
  /** 콜을 받겠다고 했는지. 쉬는 동안에는 false다. */
  isOnline: boolean;
}

/** 번호판처럼 띄어 읽기 쉽게 한다. 예: 12가3456 → 12가 3456 */
export const formatPlate = (plate: string) => plate.replace(/([가-힣])\s*(\d{4})$/, '$1 $2');
