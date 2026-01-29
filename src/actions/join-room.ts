'use server';

import { createClient } from '@/lib/supabase/server';
import { MAX_NICKNAME_LENGTH } from '@/lib/constants';
import type { Participant } from '@/types/room';

interface JoinRoomResult {
  success: boolean;
  error?: string;
  participant?: Participant;
}

export async function joinRoom(
  roomId: string,
  nickname: string,
  sessionId: string,
  existingNicknames: string[]
): Promise<JoinRoomResult> {
  // 驗證暱稱
  if (!nickname || nickname.trim() === '') {
    return { success: false, error: '請輸入暱稱' };
  }

  const trimmedNickname = nickname.trim();

  if (trimmedNickname.length > MAX_NICKNAME_LENGTH) {
    return { success: false, error: `暱稱不能超過 ${MAX_NICKNAME_LENGTH} 個字` };
  }

  // 檢查暱稱是否已被使用
  if (existingNicknames.includes(trimmedNickname)) {
    return { success: false, error: '這個暱稱已經被使用了' };
  }

  const supabase = await createClient();

  // 建立參與者
  const { data: participant, error } = await supabase
    .from('participants')
    .insert({
      room_id: roomId,
      nickname: trimmedNickname,
      session_id: sessionId,
      is_host: false,
    })
    .select()
    .single();

  if (error) {
    console.error('Join room error:', error);
    return { success: false, error: '加入房間失敗，請稍後再試' };
  }

  return { success: true, participant };
}
