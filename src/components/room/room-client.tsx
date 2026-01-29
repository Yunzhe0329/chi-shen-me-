'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ParticipantList } from './participant-list';
import { ShareLink } from './share-link';
import { NicknameDialog } from './nickname-dialog';
import { RestaurantForm } from './restaurant-form';
import { RestaurantList } from './restaurant-list';
import { getOrCreateSessionId } from '@/lib/session';
import type { RoomWithRelations, Participant } from '@/types/room';

interface RoomClientProps {
  room: RoomWithRelations;
}

export function RoomClient({ room }: RoomClientProps) {
  const [sessionId, setSessionId] = useState<string>('');
  const [currentParticipant, setCurrentParticipant] = useState<Participant | null>(null);
  const [showNicknameDialog, setShowNicknameDialog] = useState(false);

  useEffect(() => {
    const sid = getOrCreateSessionId();
    // 需要在客戶端取得 sessionStorage 中的 session ID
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
              restaurants={room.restaurants}
              roomCode={room.code}
              currentParticipantId={currentParticipant.id}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
