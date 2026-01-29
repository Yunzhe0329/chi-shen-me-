import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function RoomNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-4">
      <h1 className="text-2xl font-bold">找不到這個房間</h1>
      <p className="text-muted-foreground">房間可能已過期或不存在</p>
      <Button asChild>
        <Link href="/">回到首頁</Link>
      </Button>
    </div>
  );
}
