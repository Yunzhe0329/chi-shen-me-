'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

interface RemoveRestaurantResult {
  success: boolean;
  error?: string;
}

export async function removeRestaurant(
  restaurantId: string,
  roomCode: string,
  participantId: string
): Promise<RemoveRestaurantResult> {
  const supabase = await createClient();

  // 檢查餐廳是否存在且為該參與者新增
  const { data: restaurant } = await supabase
    .from('restaurants')
    .select('id, added_by')
    .eq('id', restaurantId)
    .single();

  if (!restaurant) {
    return { success: false, error: '找不到這間餐廳' };
  }

  // 只能刪除自己新增的餐廳
  if (restaurant.added_by !== participantId) {
    return { success: false, error: '只能刪除自己新增的餐廳' };
  }

  // 刪除餐廳
  const { error } = await supabase.from('restaurants').delete().eq('id', restaurantId);

  if (error) {
    console.error('Remove restaurant error:', error);
    return { success: false, error: '刪除餐廳失敗，請稍後再試' };
  }

  revalidatePath(`/room/${roomCode}`);
  return { success: true };
}
