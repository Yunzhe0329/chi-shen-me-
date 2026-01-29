'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ParticipantList } from './participant-list';
import { ShareLink } from './share-link';
import { NicknameDialog } from './nickname-dialog';
import { RestaurantForm } from './restaurant-form';
import { RestaurantList } from './restaurant-list';
import { CategoryFilter } from './category-filter';
import { SpinButton } from './spin-button';
import { RouletteWheel } from '@/components/wheel/roulette-wheel';
import { SpinResult } from '@/components/wheel/spin-result';
import { getOrCreateSessionId } from '@/lib/session';
import { useCategoryFilter } from '@/hooks/use-category-filter';
import { useRoomChannel } from '@/hooks/use-room-channel';
import { calculateSpinTarget } from '@/lib/wheel-math';
import { WHEEL_SPIN_DURATION } from '@/lib/constants';
import type { RoomWithRelations, Participant, Restaurant } from '@/types/room';
import type { SpinStartEvent } from '@/types/realtime';

interface RoomClientProps {
  room: RoomWithRelations;
}

export function RoomClient({ room }: RoomClientProps) {
  const [sessionId, setSessionId] = useState<string>('');
  const [currentParticipant, setCurrentParticipant] = useState<Participant | null>(null);
  const [showNicknameDialog, setShowNicknameDialog] = useState(false);

  // 餐廳列表 (本地狀態，透過 realtime 同步)
  const [restaurants, setRestaurants] = useState<Restaurant[]>(room.restaurants);

  // 轉盤狀態
  const [isSpinning, setIsSpinning] = useState(false);
  const [targetAngle, setTargetAngle] = useState(0);
  const [winner, setWinner] = useState<Restaurant | null>(null);
  const [showResult, setShowResult] = useState(false);

  // 用於避免重複處理自己發出的 spin 事件
  const isLocalSpinRef = useRef(false);

  // 分類篩選 (使用本地 restaurants 狀態)
  const {
    selectedCategories,
    availableCategories,
    filteredRestaurants,
    toggleCategory,
    toggleAll,
  } = useCategoryFilter(restaurants);

  // 處理收到的轉盤開始事件
  const handleSpinStartEvent = useCallback(
    (payload: SpinStartEvent['payload']) => {
      // 如果是自己發起的，跳過 (已在本地處理)
      if (isLocalSpinRef.current) {
        isLocalSpinRef.current = false;
        return;
      }

      // 找到獲勝者
      const winnerRestaurant = restaurants.find((r) => r.id === payload.winnerId);
      if (!winnerRestaurant) return;

      setWinner(winnerRestaurant);
      setTargetAngle((prev) => prev + payload.targetAngle);
      setIsSpinning(true);
      setShowResult(false);
    },
    [restaurants]
  );

  // 處理餐廳新增
  const handleRestaurantInsert = useCallback((restaurant: Restaurant) => {
    setRestaurants((prev) => {
      // 避免重複
      if (prev.some((r) => r.id === restaurant.id)) return prev;
      return [...prev, restaurant];
    });
  }, []);

  // 處理餐廳刪除
  const handleRestaurantDelete = useCallback((restaurantId: string) => {
    setRestaurants((prev) => prev.filter((r) => r.id !== restaurantId));
  }, []);

  // 使用 Realtime Channel
  const { broadcastSpinStart } = useRoomChannel({
    roomId: room.id,
    roomCode: room.code,
    onRestaurantInsert: handleRestaurantInsert,
    onRestaurantDelete: handleRestaurantDelete,
    onSpinStart: handleSpinStartEvent,
  });

  // 開始轉盤 (主持人操作)
  const handleSpin = useCallback(() => {
    if (filteredRestaurants.length < 2 || isSpinning) return;

    // 隨機選擇獲勝者
    const winnerIndex = Math.floor(Math.random() * filteredRestaurants.length);
    const selectedWinner = filteredRestaurants[winnerIndex];

    // 計算目標角度
    const { targetAngle: angle } = calculateSpinTarget(winnerIndex, filteredRestaurants.length);

    // 標記為本地發起
    isLocalSpinRef.current = true;

    // 廣播給其他參與者
    broadcastSpinStart({
      winnerId: selectedWinner.id,
      winnerName: selectedWinner.name,
      winnerCategory: selectedWinner.category,
      targetAngle: angle,
      duration: WHEEL_SPIN_DURATION,
      timestamp: Date.now(),
    });

    // 本地更新
    setWinner(selectedWinner);
    setTargetAngle((prev) => prev + angle);
    setIsSpinning(true);
    setShowResult(false);
  }, [filteredRestaurants, isSpinning, broadcastSpinStart]);

  // 轉盤完成
  const handleSpinComplete = useCallback(() => {
    setIsSpinning(false);
    setShowResult(true);
  }, []);

  // 再轉一次
  const handleSpinAgain = useCallback(() => {
    setShowResult(false);
    setTimeout(() => {
      handleSpin();
    }, 300);
  }, [handleSpin]);

  // 確定選擇
  const handleDecide = useCallback(() => {
    console.log('Final decision:', winner?.name);
  }, [winner]);

  useEffect(() => {
    const sid = getOrCreateSessionId();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSessionId(sid);

    // 檢查當前 session 是否已在房間中
    const participant = room.participants.find((p) => p.session_id === sid);
    if (participant) {
      setCurrentParticipant(participant);
    } else {
      setShowNicknameDialog(true);
    }
  }, [room.participants]);

  // 當 room.restaurants 從伺服器更新時同步
  useEffect(() => {
    // 需要從 props 同步到本地狀態
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRestaurants(room.restaurants);
  }, [room.restaurants]);

  // 加入成功後的回呼
  const handleJoinSuccess = (participant: Participant) => {
    setCurrentParticipant(participant);
    setShowNicknameDialog(false);
  };

  // 尚未加入房間，顯示暱稱輸入對話框
  if (!currentParticipant) {
    return (
      <NicknameDialog
        open={showNicknameDialog}
        roomId={room.id}
        roomCode={room.code}
        sessionId={sessionId}
        existingNicknames={room.participants.map((p) => p.nickname)}
        onSuccess={handleJoinSuccess}
      />
    );
  }

  return (
    <div
      data-testid="room-content"
      className="min-h-screen bg-gradient-to-b from-background to-muted p-4"
    >
      <div className="mx-auto max-w-4xl space-y-6">
        {/* 房間資訊 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>房間</span>
              <span data-testid="room-code" className="font-mono text-2xl tracking-wider">
                {room.code}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <ShareLink code={room.code} />
            <ParticipantList participants={room.participants} currentSessionId={sessionId} />
          </CardContent>
        </Card>

        {/* 轉盤區域 */}
        <Card>
          <CardHeader>
            <CardTitle>轉盤</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <CategoryFilter
              selectedCategories={selectedCategories}
              availableCategories={availableCategories}
              onToggleCategory={toggleCategory}
              onToggleAll={toggleAll}
            />

            {/* 轉盤 */}
            {filteredRestaurants.length >= 2 ? (
              <div className="flex justify-center">
                <RouletteWheel
                  restaurants={filteredRestaurants}
                  isSpinning={isSpinning}
                  targetAngle={targetAngle}
                  onSpinComplete={handleSpinComplete}
                />
              </div>
            ) : (
              <div
                data-testid="wheel"
                className="flex aspect-square max-h-80 items-center justify-center rounded-full border-4 border-primary/20 bg-muted"
              >
                <p className="text-muted-foreground">至少需要 2 家餐廳</p>
              </div>
            )}

            <SpinButton
              filteredCount={filteredRestaurants.length}
              isHost={currentParticipant.is_host}
              isSpinning={isSpinning}
              onSpin={handleSpin}
            />
          </CardContent>
        </Card>

        {/* 餐廳管理區域 */}
        <Card>
          <CardHeader>
            <CardTitle>餐廳列表</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <RestaurantForm
              roomId={room.id}
              roomCode={room.code}
              participantId={currentParticipant.id}
            />
            <RestaurantList
              restaurants={restaurants}
              roomCode={room.code}
              currentParticipantId={currentParticipant.id}
            />
          </CardContent>
        </Card>
      </div>

      {/* 轉盤結果對話框 */}
      <SpinResult
        open={showResult}
        winner={winner}
        onSpinAgain={handleSpinAgain}
        onDecide={handleDecide}
      />
    </div>
  );
}
