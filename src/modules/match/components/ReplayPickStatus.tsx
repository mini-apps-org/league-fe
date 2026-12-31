import { cn } from 'cn';
import { useTranslation } from 'react-i18next';

import { Check, X } from '@/components/icons';

import type { ReplayRequest } from '../services/match.type';

interface ReplayPickStatusProps {
  // The answers for the match being put up, one per player asked.
  replayRequests: ReplayRequest[];
}

// Each player asked to replay this match and their answer, agreed or declined. Answering for
// another player keeps the earlier answers.
export const ReplayPickStatus = ({ replayRequests }: ReplayPickStatusProps) => {
  const { t } = useTranslation();

  if (replayRequests.length === 0) {
    return null;
  }

  return (
    <ul role="status" className="flex flex-col gap-1.5 text-sm">
      {replayRequests.map((request) => {
        const isAgreed = request.status === 'AGREED';

        return (
          <li
            key={request.id}
            className={cn(
              'flex items-center gap-2',
              isAgreed ? 'text-success-text' : 'text-destructive-text',
            )}
          >
            {isAgreed ? (
              <Check className="size-4 shrink-0" aria-hidden />
            ) : (
              <X className="size-4 shrink-0" aria-hidden />
            )}
            {isAgreed
              ? t('putUp.replay.agreed', { name: request.player_name })
              : t('putUp.replay.declined', { name: request.player_name })}
          </li>
        );
      })}
    </ul>
  );
};
