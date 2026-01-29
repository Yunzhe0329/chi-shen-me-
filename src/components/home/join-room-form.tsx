'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ROOM_CODE_LENGTH } from '@/lib/constants';

export function JoinRoomForm() {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedCode = code.trim().toUpperCase();

    // 驗證房間代碼格式
    if (trimmedCode.length !== ROOM_CODE_LENGTH) {
      setError(`請輸入 ${ROOM_CODE_LENGTH} 位房間代碼`);
      return;
    }

    setIsSubmitting(true);

    // 導向房間頁面，讓房間頁面處理後續邏輯
    router.push(`/room/${trimmedCode}`);
  };

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // 自動轉換為大寫並移除非法字元
    const value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    setCode(value);
    setError(null);
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">加入房間</CardTitle>
        <CardDescription>輸入房間代碼加入朋友的房間</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Input
              data-testid="room-code-input"
              value={code}
              onChange={handleCodeChange}
              placeholder="輸入 6 位房間代碼"
              maxLength={ROOM_CODE_LENGTH}
              className="text-center font-mono text-lg tracking-widest"
              disabled={isSubmitting}
            />
            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
          </div>
          <Button
            data-testid="join-room-btn"
            type="submit"
            variant="outline"
            className="w-full"
            disabled={isSubmitting}
          >
            {isSubmitting ? '加入中...' : '加入房間'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
