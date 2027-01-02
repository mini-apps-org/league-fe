import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { LoaderCircle } from '@/components/icons';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ResponsiveDrawer } from '@/shared/components/ResponsiveDrawer';
import { ServerErrorAlert } from '@/shared/components/ServerErrorAlert';
import { useIsMobile } from '@/shared/hooks/useMobile';

import { useIssueText } from '../hooks/useIssueText';
import { usePublishSchedule } from '../services/schedule.hook';
import type { DivisionSchedule, SessionSchedule } from '../services/schedule.type';
import { formatPlayDate } from '../utils/league-time';
import { countBlockingIssues, sortIssues } from '../utils/schedule-issues';
import { getScheduleWeeks } from '../utils/season-grid';
import { DrawerButtonRow } from './DrawerButtonRow';

interface PublishScheduleProps {
  division: SessionSchedule;
  schedule: DivisionSchedule;
  version: number;
  onClose: () => void;
}

export const PublishSchedule = ({ division, schedule, version, onClose }: PublishScheduleProps) => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const publishSchedule = usePublishSchedule(division.division_id);
  const getIssueText = useIssueText(schedule);
  const weeks = getScheduleWeeks(schedule);
  const firstWeek = weeks[0];
  const lastWeek = weeks.at(-1);
  // A refetch after a failed publish can bring new blocking issues.
  const blockingCount = countBlockingIssues(schedule.issues);
  const warnings = sortIssues(schedule.issues).filter((issue) => issue.severity === 'WARNING');

  const handlePublish = async () => {
    try {
      const published = await publishSchedule.mutateAsync(version);
      toast.success(
        t('schedule.publish.success', {
          name: division.division_name,
          count: published.matches.length,
        }),
      );
      onClose();
    } catch {
      // Shown from the mutation's error below.
    }
  };

  const title = t('schedule.publish.title', { name: division.division_name });
  const summary = t('schedule.publish.summary', {
    weeks: weeks.length,
    matches: schedule.matches.length,
  });
  const buttons = (
    <>
      <Button variant="outline" disabled={publishSchedule.isPending} onClick={onClose}>
        {t('common.cancel')}
      </Button>
      <Button disabled={publishSchedule.isPending || blockingCount > 0} onClick={handlePublish}>
        {publishSchedule.isPending && <LoaderCircle className="animate-spin" aria-hidden />}
        {t(isMobile ? 'schedule.actions.publishShort' : 'schedule.actions.publish')}
      </Button>
    </>
  );
  const body = (
    <div className="flex flex-col gap-4">
      {publishSchedule.isError && (
        <ServerErrorAlert title={t('schedule.publish.failed')} error={publishSchedule.error} />
      )}
      {blockingCount > 0 && (
        <p className="text-body-sm text-destructive-text">
          {t('schedule.summary.publishBlocked', { count: blockingCount })}
        </p>
      )}
      {firstWeek && lastWeek && (
        <p className="font-medium">
          {t('schedule.publish.dates', {
            first: formatPlayDate(firstWeek.playDate, 'full'),
            last: formatPlayDate(lastWeek.playDate, 'full'),
          })}
        </p>
      )}
      {warnings.length > 0 && (
        <section className="flex flex-col gap-1.5 rounded-lg border border-warning-border bg-warning-soft p-3 text-body-sm text-warning-soft-foreground">
          <h3 className="font-semibold">
            {t('schedule.publish.warnings', { count: warnings.length })}
          </h3>
          <ul className="flex flex-col gap-1">
            {warnings.map((issue, index) => (
              <li key={`${issue.code}-${issue.week_no}-${index}`}>{getIssueText(issue)}</li>
            ))}
          </ul>
        </section>
      )}
      <p className="text-body-sm text-muted-foreground">{t('schedule.publish.body')}</p>
    </div>
  );

  if (isMobile) {
    return (
      <ResponsiveDrawer
        title={title}
        description={summary}
        isBusy={publishSchedule.isPending}
        footer={<DrawerButtonRow>{buttons}</DrawerButtonRow>}
        onClose={onClose}
      >
        {body}
      </ResponsiveDrawer>
    );
  }

  return (
    <Dialog
      open
      onOpenChange={(isOpen) => {
        if (!isOpen && !publishSchedule.isPending) {
          onClose();
        }
      }}
    >
      <DialogContent
        role="alertdialog"
        showCloseButton={false}
        className="max-h-[calc(100dvh-4rem)] overflow-y-auto sm:max-w-120"
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{summary}</DialogDescription>
        </DialogHeader>
        {body}
        <div className="flex justify-end gap-2">{buttons}</div>
      </DialogContent>
    </Dialog>
  );
};
