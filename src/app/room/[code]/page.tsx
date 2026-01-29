import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { RoomClient } from '@/components/room/room-client';

interface RoomPageProps {
  params: Promise<{ code: string }>;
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

  return <RoomClient room={room} />;
}
