'use client';

import { Badge } from '@/components/ui/badge';
import type { Participant } from '@/types/room';

interface ParticipantListProps {
  participants: Participant[];
  currentSessionId: string;
}

export function ParticipantList({ participants, currentSessionId }: ParticipantListProps) {
  return (
    <div data-testid="participant-list" className="space-y-2">
      <h3 className="text-sm font-medium text-muted-foreground">參與者</h3>
      <div className="flex flex-wrap gap-2">
        {participants.map((participant) => {
          const isCurrentUser = participant.session_id === currentSessionId;

          return (
            <div
              key={participant.id}
              data-testid={isCurrentUser ? 'current-user' : undefined}
              className={`flex items-center gap-2 rounded-full px-3 py-1 ${
                isCurrentUser ? 'bg-primary/10' : 'bg-muted'
              }`}
            >
              <span className={isCurrentUser ? 'font-medium' : ''}>{participant.nickname}</span>
              {participant.is_host && (
                <Badge data-testid="host-badge" variant="secondary" className="text-xs">
                  主持人
                </Badge>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
