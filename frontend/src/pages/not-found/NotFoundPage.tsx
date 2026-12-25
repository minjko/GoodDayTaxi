import { Link } from 'react-router';
import { CenterMessage } from '@/shared/ui/CenterMessage';

export function NotFoundPage() {
  return (
    <CenterMessage title="찾으시는 화면이 없어요">
      <Link to="/">처음으로 가기</Link>
    </CenterMessage>
  );
}
