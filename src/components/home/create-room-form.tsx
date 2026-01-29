'use client';

import { useActionState, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { createRoom } from '@/actions/create-room';
import { getOrCreateSessionId } from '@/lib/session';
import { MAX_NICKNAME_LENGTH } from '@/lib/constants';

export function CreateRoomForm() {
  const [state, formAction, isPending] = useActionState(createRoom, {});
  const [sessionId, setSessionId] = useState<string>('');

  useEffect(() => {
    // 需要在客戶端取得 sessionStorage 中的 session ID
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSessionId(getOrCreateSessionId());
  }, []);

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">建立房間</CardTitle>
        <CardDescription>輸入暱稱開始決定今天吃什麼</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="sessionId" value={sessionId} />
          <div className="space-y-2">
            <Input
              data-testid="nickname-input"
              name="nickname"
              placeholder="輸入你的暱稱"
              maxLength={MAX_NICKNAME_LENGTH}
              disabled={isPending}
            />
            {state.error && (
              <p className="text-sm text-destructive" role="alert">
                {state.error}
              </p>
            )}
          </div>
          <Button
            data-testid="create-room-btn"
            type="submit"
            className="w-full"
            disabled={isPending || !sessionId}
          >
            {isPending ? '建立中...' : '建立房間'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
