import { CenterMessage } from '@/shared/ui/CenterMessage';

/** 예상하지 못한 오류가 나도 빈 화면 대신 안내를 보여 준다. 오류 내용은 화면에 적지 않는다. */
export function CrashPage() {
  return (
    <CenterMessage title="화면을 보여 주지 못했어요">
      <p>새로고침해 주세요. 계속되면 잠시 후 다시 이용해 주세요.</p>
    </CenterMessage>
  );
}
