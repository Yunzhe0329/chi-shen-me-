import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { RoomClient } from '@/components/room/room-client';
import { Button } from '@/components/ui/button';

interface RoomPageProps {
  params: Promise<{ code: string }>;
}

export async function generateMetadata({ params }: RoomPageProps): Promise<Metadata> {
  const { code } = await params;
  return {
    title: `房間 ${code.toUpperCase()} - 吃什麼`,
    description: `加入房間 ${code.toUpperCase()}，一起決定今天吃什麼！`,
    openGraph: {
      title: `加入房間 ${code.toUpperCase()} - 吃什麼`,
      description: '快來一起轉盤決定今天吃什麼！',
    },
  };
}

export default async function RoomPage({ params }: RoomPageProps) {
  const { code } = await params;
  const supabase = await createClient();

  // 取得房間資料
  const { data: room } = await supabase
    .from('rooms')
    .select(
      `
      *,
      participants (*),
      restaurants (*)
    `
    )
    .eq('code', code.toUpperCase())
    .single();

  if (!room) {
    notFound();
  }

  // 檢查房間是否過期
  const isExpired = new Date(room.expires_at) < new Date();
  if (isExpired) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-4">
        <h1 className="text-2xl font-bold">房間已過期</h1>
        <p className="text-muted-foreground">這個房間已經過期，請建立新的房間</p>
        <Button asChild>
          <Link href="/">回到首頁</Link>
        </Button>
      </div>
    );
  }

  return <RoomClient room={room} />;
}
