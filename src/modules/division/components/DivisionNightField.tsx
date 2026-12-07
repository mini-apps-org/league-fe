import { useId } from 'react';
import { Controller, useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Field, FieldDescription, FieldTitle } from '@/components/ui/field';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useIsMobile } from '@/shared/hooks/useMobile';

import { PLAY_DAYS } from '../utils/division-filters';
import type { NightCounts } from '../utils/division-nights';
import type { DivisionFormValues } from '../utils/division-schema';
import { DivisionFieldError } from './DivisionFieldError';

interface DivisionNightFieldProps {
  // The session's other divisions on each night.
  nightCounts: NightCounts;
}

interface SelectedNightNoteProps {
  nightCounts: NightCounts;
}

// On a phone the counts don't fit under seven buttons, so one line speaks for the chosen night.
const SelectedNightNote = ({ nightCounts }: SelectedNightNoteProps) => {
  const { t } = useTranslation();
  const playDayValue = useWatch<DivisionFormValues, 'play_day'>({ name: 'play_day' });
  const playDay = PLAY_DAYS.find((day) => String(day) === playDayValue);

  if (playDay === undefined) {
    return null;
  }

  const day = t(`common.weekday.${playDay}`);
  const count = nightCounts[playDay];

  return (
    <FieldDescription>
      {count === 0
        ? t('divisions.form.nightOpen', { day })
        : t('divisions.form.nightTaken', { day, count })}
    </FieldDescription>
  );
};

export const DivisionNightField = ({ nightCounts }: DivisionNightFieldProps) => {
  const { t } = useTranslation();
  const titleId = useId();
  const isMobile = useIsMobile();
  const form = useFormContext<DivisionFormValues>();

  return (
    <Controller
      control={form.control}
      name="play_day"
      render={({ field, fieldState }) => {
        return (
          <Field data-invalid={fieldState.invalid}>
            <FieldTitle id={titleId}>
              {t('divisions.form.night')} <span aria-hidden>{'*'}</span>
            </FieldTitle>
            <ToggleGroup
              type="single"
              variant="outline"
              size="lg"
              spacing={1}
              className="grid w-full grid-cols-7"
              aria-labelledby={titleId}
              value={field.value}
              onValueChange={(value) => {
                // A night is required, so clicking the chosen one again keeps it.
                if (value !== '') {
                  field.onChange(value);
                }
              }}
            >
              {PLAY_DAYS.map((playDay) => (
                <ToggleGroupItem
                  key={playDay}
                  value={String(playDay)}
                  aria-label={t(`common.weekday.${playDay}`)}
                  aria-invalid={fieldState.invalid && field.value === String(playDay)}
                  className="w-full data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
                >
                  {t(`common.weekdayShort.${playDay}`)}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            {!isMobile && (
              <div aria-hidden className="grid grid-cols-7 gap-1 text-center text-xs">
                {PLAY_DAYS.map((playDay) => (
                  <span key={playDay} className="tabular text-muted-foreground">
                    {nightCounts[playDay] === 0
                      ? t('divisions.form.nightFree')
                      : t('divisions.form.nightCount', { count: nightCounts[playDay] })}
                  </span>
                ))}
              </div>
            )}
            {isMobile && <SelectedNightNote nightCounts={nightCounts} />}
            <FieldDescription>{t('divisions.form.nightHint')}</FieldDescription>
            <DivisionFieldError error={fieldState.error} teamCount={0} />
          </Field>
        );
      }}
    />
  );
};
