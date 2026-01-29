import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function RoomNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-4 text-center">
      <h1 className="text-4xl font-bold">找不到房間</h1>
      <p className="max-w-md text-muted-foreground">
        這個房間代碼不存在或已過期，請確認代碼是否正確
      </p>
      <Button asChild>
        <Link href="/">回到首頁</Link>
      </Button>
    </div>
  );
}
