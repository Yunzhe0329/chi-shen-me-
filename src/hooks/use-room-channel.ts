'use client';

import { useEffect, useRef, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { RealtimeChannel, RealtimePostgresChangesPayload } from '@supabase/supabase-js';
import type { Restaurant } from '@/types/room';
import type { SpinStartEvent } from '@/types/realtime';

interface UseRoomChannelOptions {
  roomId: string;
  roomCode: string;
  onRestaurantInsert?: (restaurant: Restaurant) => void;
  onRestaurantDelete?: (restaurantId: string) => void;
  onSpinStart?: (event: SpinStartEvent['payload']) => void;
}

// 訂閱房間即時更新
export function useRoomChannel({
  roomId,
  roomCode,
  onRestaurantInsert,
  onRestaurantDelete,
  onSpinStart,
}: UseRoomChannelOptions) {
  const channelRef = useRef<RealtimeChannel | null>(null);
  const supabaseRef = useRef(createClient());

  // 廣播轉盤開始事件
  const broadcastSpinStart = useCallback((payload: SpinStartEvent['payload']) => {
    if (!channelRef.current) return;

    channelRef.current.send({
      type: 'broadcast',
      event: 'spin_start',
      payload,
    });
  }, []);

  useEffect(() => {
    const supabase = supabaseRef.current;

    // 建立 channel
    const channel = supabase.channel(`room:${roomCode}`, {
      config: {
        broadcast: { self: true },
      },
    });

    // 訂閱餐廳表變更
    channel.on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'restaurants',
        filter: `room_id=eq.${roomId}`,
      },
      (payload: RealtimePostgresChangesPayload<Restaurant>) => {
        if (payload.new && onRestaurantInsert) {
          onRestaurantInsert(payload.new as Restaurant);
        }
      }
    );

    channel.on(
      'postgres_changes',
      {
        event: 'DELETE',
        schema: 'public',
        table: 'restaurants',
        filter: `room_id=eq.${roomId}`,
      },
      (payload: RealtimePostgresChangesPayload<Restaurant>) => {
        if (payload.old && onRestaurantDelete) {
          onRestaurantDelete((payload.old as Restaurant).id);
        }
      }
    );

    // 訂閱轉盤開始廣播
    channel.on('broadcast', { event: 'spin_start' }, ({ payload }) => {
      if (onSpinStart) {
        onSpinStart(payload as SpinStartEvent['payload']);
      }
    });

    // 訂閱 channel
    channel.subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        console.log(`已連接房間 ${roomCode} 的即時頻道`);
      }
    });

    channelRef.current = channel;

    return () => {
      channel.unsubscribe();
      channelRef.current = null;
    };
  }, [roomId, roomCode, onRestaurantInsert, onRestaurantDelete, onSpinStart]);

  return { broadcastSpinStart };
}
