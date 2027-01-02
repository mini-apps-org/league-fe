import { useId } from 'react';
import { useTranslation } from 'react-i18next';

import { Plus } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import type { PlayDay } from '@/modules/division';

import type { NoPlayDateDraft } from '../hooks/useNoPlayDateDraft';
import { MAX_NO_PLAY_REASON_LENGTH } from '../utils/no-play-dates';
import type { SeasonPeriod } from '../utils/season-plan';

interface NoPlayDateFieldsProps {
  dateDraft: NoPlayDateDraft;
  period: SeasonPeriod;
  playDay: PlayDay | null;
  isDisabled: boolean;
  onAdd: () => void;
}

export const NoPlayDateFields = ({
  dateDraft,
  period,
  playDay,
  isDisabled,
  onAdd,
}: NoPlayDateFieldsProps) => {
  const { t } = useTranslation();
  const id = useId();
  const { draft, error, setDraft } = dateDraft;
  const isDateError = error !== null && error !== 'reason';

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-2">
        <Field data-invalid={isDateError}>
          <FieldLabel htmlFor={`${id}-date`}>{t('schedule.noPlay.date')}</FieldLabel>
          <Input
            id={`${id}-date`}
            type="date"
            className="tabular"
            min={period.startsOn}
            max={period.endsOn}
            value={draft.play_date}
            disabled={isDisabled}
            aria-invalid={isDateError}
            onChange={(event) => {
              setDraft({ ...draft, play_date: event.target.value });
            }}
          />
        </Field>
        <Field data-invalid={error === 'reason'}>
          <FieldLabel htmlFor={`${id}-reason`}>{t('schedule.noPlay.reason')}</FieldLabel>
          <Input
            id={`${id}-reason`}
            value={draft.reason}
            maxLength={MAX_NO_PLAY_REASON_LENGTH}
            placeholder={t('schedule.noPlay.reasonPlaceholder')}
            disabled={isDisabled}
            aria-invalid={error === 'reason'}
            onChange={(event) => {
              setDraft({ ...draft, reason: event.target.value });
            }}
          />
        </Field>
      </div>
      {error !== null && (
        <FieldError>
          {t(`schedule.noPlay.errors.${error}`, {
            day: playDay === null ? '' : t(`common.weekday.${playDay}`),
          })}
        </FieldError>
      )}
      <Button
        type="button"
        variant="outline"
        className="self-start"
        disabled={isDisabled}
        onClick={onAdd}
      >
        <Plus aria-hidden />
        {t('schedule.noPlay.add')}
      </Button>
    </div>
  );
};
