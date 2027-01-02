import { useTranslation } from 'react-i18next';

import { formatPlayDate } from '../utils/league-time';
import { getSeasonPreview } from '../utils/season-plan';

interface SeasonPreviewProps {
  teamCount: number;
  nightCount: number;
  fittingDates: string[];
}

export const SeasonPreview = ({ teamCount, nightCount, fittingDates }: SeasonPreviewProps) => {
  const { t } = useTranslation();
  const preview = getSeasonPreview(teamCount, nightCount, fittingDates.length);
  const { matchesPerNight, minMeetings, maxMeetings, evenNightCount } = preview;
  const lastNight = fittingDates[nightCount - 1];
  const isUneven = minMeetings !== maxMeetings;

  const rows = [
    { label: t('schedule.generate.matches'), value: String(preview.matchCount) },
    {
      label: t('schedule.generate.perNight'),
      value: preview.hasByes
        ? t('schedule.generate.perNightBye', { count: matchesPerNight })
        : t('schedule.generate.perNightValue', { count: matchesPerNight }),
    },
    {
      label: t('schedule.generate.meets'),
      value: isUneven
        ? t('schedule.generate.meetsRange', { min: minMeetings, max: maxMeetings })
        : t('schedule.generate.meetsValue', { count: minMeetings }),
    },
    {
      label: t('schedule.generate.lastNight'),
      value: lastNight === undefined ? '' : formatPlayDate(lastNight, 'full'),
    },
  ];

  return (
    <section className="flex flex-col gap-2 rounded-lg border border-primary-border bg-primary-soft p-3.5">
      <h3 className="text-body-sm font-semibold text-primary-text">
        {t('schedule.generate.preview')}
      </h3>
      <dl className="grid grid-cols-2 gap-x-3 gap-y-2">
        {rows.map((row) => (
          <div key={row.label} className="flex flex-col">
            <dt className="text-xs text-muted-foreground">{row.label}</dt>
            <dd className="tabular font-semibold">{row.value}</dd>
          </div>
        ))}
      </dl>
      {isUneven && evenNightCount !== null && (
        <p className="text-xs text-muted-foreground">
          {t('schedule.generate.evenHint', { count: evenNightCount })}
        </p>
      )}
    </section>
  );
};
