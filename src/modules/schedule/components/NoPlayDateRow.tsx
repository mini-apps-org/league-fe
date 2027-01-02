import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { X } from '@/components/icons';
import { Button } from '@/components/ui/button';

import { formatPlayDate } from '../utils/league-time';

interface NoPlayDateRowProps {
  playDate: string;
  detail: string;
  isDisabled: boolean;
  // Shown instead of the remove button, such as a switch for a session's holiday.
  control?: ReactNode;
  onRemove?: () => void;
}

export const NoPlayDateRow = ({
  playDate,
  detail,
  isDisabled,
  control,
  onRemove,
}: NoPlayDateRowProps) => {
  const { t } = useTranslation();
  const date = formatPlayDate(playDate, 'weekday');

  return (
    <li className="flex min-h-11 items-center gap-2 px-3 py-1.5">
      <span className="min-w-0 grow">
        <span className="tabular block text-body-sm font-medium">{date}</span>
        <span className="block text-xs wrap-anywhere text-muted-foreground">{detail}</span>
      </span>
      {control}
      {onRemove !== undefined && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          disabled={isDisabled}
          aria-label={t('schedule.noPlay.remove', { date })}
          onClick={onRemove}
        >
          <X aria-hidden />
        </Button>
      )}
    </li>
  );
};
