'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { joinRoom } from '@/actions/join-room';
import { MAX_NICKNAME_LENGTH } from '@/lib/constants';
import type { Participant } from '@/types/room';

interface NicknameDialogProps {
  open: boolean;
  roomId: string;
  roomCode: string;
  sessionId: string;
  existingNicknames: string[];
  onSuccess: (participant: Participant) => void;
}

export function NicknameDialog({
  open,
  roomId,
  roomCode,
  sessionId,
  existingNicknames,
  onSuccess,
}: NicknameDialogProps) {
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const result = await joinRoom(roomId, nickname, sessionId, existingNicknames);

    if (result.success && result.participant) {
      onSuccess(result.participant);
    } else {
      setError(result.error || '發生未知錯誤');
    }

    setIsSubmitting(false);
  };

  return (
    <Dialog open={open}>
      <DialogContent
        data-testid="nickname-dialog"
        className="sm:max-w-md"
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>加入房間 {roomCode}</DialogTitle>
          <DialogDescription>輸入你的暱稱以加入房間</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Input
              data-testid="nickname-dialog-input"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="輸入你的暱稱"
              maxLength={MAX_NICKNAME_LENGTH}
              disabled={isSubmitting}
              autoFocus
            />
            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
          </div>
          <Button
            data-testid="join-btn"
            type="submit"
            className="w-full"
            disabled={isSubmitting || !sessionId}
          >
            {isSubmitting ? '加入中...' : '加入房間'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
