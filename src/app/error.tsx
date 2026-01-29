'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error('App Error:', error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-4 text-center">
      <h1 className="text-4xl font-bold">發生錯誤</h1>
      <p className="max-w-md text-muted-foreground">抱歉，發生了一些問題。請重試或回到首頁。</p>
      <div className="flex gap-3">
        <Button variant="outline" onClick={reset}>
          重試
        </Button>
        <Button asChild>
          <Link href="/">回到首頁</Link>
        </Button>
      </div>
    </div>
  );
}
