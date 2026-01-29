'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { MAX_RESTAURANT_NAME_LENGTH } from '@/lib/constants';

interface AddRestaurantResult {
  success: boolean;
  error?: string;
}

export async function addRestaurant(
  roomId: string,
  roomCode: string,
  participantId: string,
  name: string,
  category: string
): Promise<AddRestaurantResult> {
  // 驗證餐廳名稱
  if (!name || name.trim() === '') {
    return { success: false, error: '請輸入餐廳名稱' };
  }

  const trimmedName = name.trim();

  if (trimmedName.length > MAX_RESTAURANT_NAME_LENGTH) {
    return { success: false, error: `餐廳名稱不能超過 ${MAX_RESTAURANT_NAME_LENGTH} 個字` };
  }

  const supabase = await createClient();

  // 檢查餐廳名稱是否已存在
  const { data: existing } = await supabase
    .from('restaurants')
    .select('id')
    .eq('room_id', roomId)
    .eq('name', trimmedName)
    .single();

  if (existing) {
    return { success: false, error: '這間餐廳已在列表中' };
  }

  // 新增餐廳
  const { error } = await supabase.from('restaurants').insert({
    room_id: roomId,
    name: trimmedName,
    category,
    added_by: participantId,
  });

  if (error) {
    console.error('Add restaurant error:', error);
    return { success: false, error: '新增餐廳失敗，請稍後再試' };
  }

  revalidatePath(`/room/${roomCode}`);
  return { success: true };
}
