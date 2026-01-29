'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

interface ShareLinkProps {
  code: string;
}

export function ShareLink({ code }: ShareLinkProps) {
  const [copied, setCopied] = useState(false);

  const shareUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/room/${code}` : `/room/${code}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success('已複製連結！');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('複製失敗，請手動複製');
    }
  };

  return (
    <div data-testid="share-link" className="space-y-2">
      <h3 className="text-sm font-medium text-muted-foreground">分享連結</h3>
      <div className="flex gap-2">
        <Input value={shareUrl} readOnly className="font-mono text-sm" />
        <Button variant="secondary" onClick={handleCopy} className="shrink-0">
          {copied ? '已複製' : '複製'}
        </Button>
      </div>
    </div>
  );
}
