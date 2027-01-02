import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Plus } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { FieldTitle } from '@/components/ui/field';
import { Switch } from '@/components/ui/switch';
import type { PlayDay } from '@/modules/division';

import type { NoPlayDateDraft } from '../hooks/useNoPlayDateDraft';
import type { DivisionNoPlayDate } from '../services/schedule.type';
import { formatPlayDate } from '../utils/league-time';
import type { SeasonPeriod } from '../utils/season-plan';
import { NoPlayDateFields } from './NoPlayDateFields';
import { NoPlayDateRow } from './NoPlayDateRow';

interface DivisionNoPlayFieldProps {
  dates: DivisionNoPlayDate[];
  dateDraft: NoPlayDateDraft;
  period: SeasonPeriod;
  playDay: PlayDay;
  isDisabled: boolean;
  onChange: (dates: DivisionNoPlayDate[]) => void;
  onAdd: () => void;
}

export const DivisionNoPlayField = ({
  dates,
  dateDraft,
  period,
  playDay,
  isDisabled,
  onChange,
  onAdd,
}: DivisionNoPlayFieldProps) => {
  const { t } = useTranslation();
  const [isAdding, setIsAdding] = useState(false);

  const getRow = (date: DivisionNoPlayDate) => {
    const isOwn = date.source === 'DIVISION';
    const source = t(isOwn ? 'schedule.generate.fromDivision' : 'schedule.generate.fromSession');

    if (isOwn) {
      return (
        <NoPlayDateRow
          key={date.play_date}
          playDate={date.play_date}
          detail={[date.reason ?? '', source].filter((part) => part !== '').join(' · ')}
          isDisabled={isDisabled}
          onRemove={() => {
            onChange(dates.filter((other) => other.play_date !== date.play_date));
          }}
        />
      );
    }

    return (
      <NoPlayDateRow
        key={date.play_date}
        playDate={date.play_date}
        detail={[date.reason ?? '', source].filter((part) => part !== '').join(' · ')}
        isDisabled={isDisabled}
        control={
          <span className="flex shrink-0 items-center gap-2 text-xs">
            <span aria-hidden>{t('schedule.generate.playAnyway')}</span>
            <Switch
              checked={date.is_play_allowed}
              disabled={isDisabled}
              aria-label={t('schedule.generate.playAnywayLabel', {
                date: formatPlayDate(date.play_date, 'weekday'),
              })}
              onCheckedChange={(isPlayAllowed) => {
                onChange(
                  dates.map((other) => {
                    return other.play_date === date.play_date
                      ? { ...other, is_play_allowed: isPlayAllowed }
                      : other;
                  }),
                );
              }}
            />
          </span>
        }
      />
    );
  };

  return (
    <div className="flex flex-col gap-2">
      <FieldTitle>{t('schedule.generate.noPlay')}</FieldTitle>
      {dates.length === 0 ? (
        <p className="text-body-sm text-muted-foreground">{t('schedule.generate.noPlayEmpty')}</p>
      ) : (
        <ul className="divide-y rounded-lg border">{dates.map(getRow)}</ul>
      )}
      {isAdding ? (
        <NoPlayDateFields
          dateDraft={dateDraft}
          period={period}
          playDay={playDay}
          isDisabled={isDisabled}
          onAdd={onAdd}
        />
      ) : (
        <Button
          type="button"
          variant="outline"
          className="self-start"
          disabled={isDisabled}
          onClick={() => {
            setIsAdding(true);
          }}
        >
          <Plus aria-hidden />
          {t('schedule.generate.addNoPlay')}
        </Button>
      )}
    </div>
  );
};
