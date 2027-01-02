import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { LoaderCircle } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { Session } from '@/modules/session';
import { ResponsiveDrawer } from '@/shared/components/ResponsiveDrawer';
import { ServerErrorAlert } from '@/shared/components/ServerErrorAlert';

import { useNoPlayDateDraft } from '../hooks/useNoPlayDateDraft';
import { useReplaceSessionNoPlayDates, useSessionNoPlayDates } from '../services/schedule.hook';
import type { AffectedDivision, SessionNoPlayDate } from '../services/schedule.type';
import { sortByPlayDate } from '../utils/no-play-dates';
import { AffectedDivisions } from './AffectedDivisions';
import { DrawerButtonRow } from './DrawerButtonRow';
import { NoPlayDateFields } from './NoPlayDateFields';
import { NoPlayDateRow } from './NoPlayDateRow';
import { ScheduleLoadError } from './ScheduleLoadError';

interface SessionNoPlayDrawerProps {
  session: Session;
  onClose: () => void;
}

export const SessionNoPlayDrawer = ({ session, onClose }: SessionNoPlayDrawerProps) => {
  const { t } = useTranslation();
  const datesQuery = useSessionNoPlayDates(session.id);
  const replaceDates = useReplaceSessionNoPlayDates(session.id);
  // Null until something changes, so the drawer shows what is stored.
  const [editedDates, setEditedDates] = useState<SessionNoPlayDate[] | null>(null);
  const [affected, setAffected] = useState<AffectedDivision[]>([]);
  const dates = editedDates ?? datesQuery.data ?? [];
  const period = { startsOn: session.starts_on, endsOn: session.ends_on };
  const dateDraft = useNoPlayDateDraft({
    takenDates: dates.map((date) => date.play_date),
    period,
    playDay: null,
  });

  const takeTypedDate = (): SessionNoPlayDate[] | null => {
    const date = dateDraft.takeDate();

    if (!date) {
      return null;
    }

    const nextDates = sortByPlayDate([...dates, date]);
    setEditedDates(nextDates);

    return nextDates;
  };

  const handleSave = async () => {
    const nextDates = dateDraft.isEmpty ? dates : takeTypedDate();

    if (!nextDates) {
      return;
    }

    try {
      const result = await replaceDates.mutateAsync(nextDates);
      toast.success(t('schedule.noPlay.saved'));

      if (result.affected_divisions.length === 0) {
        onClose();

        return;
      }

      setAffected(result.affected_divisions);
    } catch {
      // Shown from the mutation's error below.
    }
  };

  if (affected.length > 0) {
    return (
      <ResponsiveDrawer
        title={t('schedule.noPlay.title')}
        footer={<Button onClick={onClose}>{t('schedule.noPlay.done')}</Button>}
        onClose={onClose}
      >
        <AffectedDivisions divisions={affected} />
      </ResponsiveDrawer>
    );
  }

  const renderBody = () => {
    if (datesQuery.isPending) {
      return <Skeleton className="h-40" aria-busy />;
    }

    if (datesQuery.isError) {
      return <ScheduleLoadError bordered={false} onRetry={datesQuery.refetch} />;
    }

    return (
      <div className="flex flex-col gap-4">
        {replaceDates.isError && (
          <ServerErrorAlert title={t('schedule.noPlay.failed')} error={replaceDates.error} />
        )}
        {dates.length === 0 ? (
          <p className="text-body-sm text-muted-foreground">{t('schedule.noPlay.empty')}</p>
        ) : (
          <ul className="divide-y rounded-lg border">
            {dates.map((date) => (
              <NoPlayDateRow
                key={date.play_date}
                playDate={date.play_date}
                detail={date.reason}
                isDisabled={replaceDates.isPending}
                onRemove={() => {
                  setEditedDates(dates.filter((other) => other.play_date !== date.play_date));
                }}
              />
            ))}
          </ul>
        )}
        <NoPlayDateFields
          dateDraft={dateDraft}
          period={period}
          playDay={null}
          isDisabled={replaceDates.isPending}
          onAdd={takeTypedDate}
        />
      </div>
    );
  };

  return (
    <ResponsiveDrawer
      title={t('schedule.noPlay.title')}
      description={t('schedule.noPlay.description', { session: session.name })}
      isBusy={replaceDates.isPending}
      footer={
        <>
          <DrawerButtonRow>
            <Button variant="outline" disabled={replaceDates.isPending} onClick={onClose}>
              {t('common.cancel')}
            </Button>
            <Button
              disabled={
                replaceDates.isPending ||
                !datesQuery.isSuccess ||
                (!editedDates && dateDraft.isEmpty)
              }
              onClick={handleSave}
            >
              {replaceDates.isPending && <LoaderCircle className="animate-spin" aria-hidden />}
              {t('schedule.noPlay.save')}
            </Button>
          </DrawerButtonRow>
        </>
      }
      onClose={onClose}
    >
      {renderBody()}
    </ResponsiveDrawer>
  );
};
