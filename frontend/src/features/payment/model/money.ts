const won = new Intl.NumberFormat('ko-KR');

export const formatWon = (amount: number) => `${won.format(amount)}원`;
