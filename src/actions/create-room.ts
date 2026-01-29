'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { generateRoomCode } from '@/lib/room-code';
import { MAX_NICKNAME_LENGTH } from '@/lib/constants';

interface CreateRoomState {
  error?: string;
}

export async function createRoom(
  _prevState: CreateRoomState,
  formData: FormData
): Promise<CreateRoomState> {
  const nickname = formData.get('nickname') as string;
  const sessionId = formData.get('sessionId') as string;

  // 驗證暱稱
  if (!nickname || nickname.trim() === '') {
    return { error: '請輸入暱稱' };
  }

  if (nickname.length > MAX_NICKNAME_LENGTH) {
    return { error: `暱稱不能超過 ${MAX_NICKNAME_LENGTH} 個字` };
  }

  const supabase = await createClient();

  // 產生唯一房間代碼
  let code = generateRoomCode();
  let attempts = 0;
  const maxAttempts = 10;

  while (attempts < maxAttempts) {
    const { data: existing } = await supabase.from('rooms').select('id').eq('code', code).single();

    if (!existing) break;
    code = generateRoomCode();
    attempts++;
  }

  if (attempts >= maxAttempts) {
    return { error: '無法產生房間代碼，請稍後再試' };
  }

  // 建立房間
  const { data: room, error: roomError } = await supabase
    .from('rooms')
    .insert({ code })
    .select()
    .single();

  if (roomError || !room) {
    console.error('Create room error:', roomError);
    return { error: '建立房間失敗，請稍後再試' };
  }

  // 建立主持人參與者
  const { error: participantError } = await supabase.from('participants').insert({
    room_id: room.id,
    nickname: nickname.trim(),
    session_id: sessionId,
    is_host: true,
  });

  if (participantError) {
    console.error('Create participant error:', participantError);
    // 刪除已建立的房間
    await supabase.from('rooms').delete().eq('id', room.id);
    return { error: '建立房間失敗，請稍後再試' };
  }

  redirect(`/room/${code}`);
}
