import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { TriangleAlert } from '@/components/icons';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

import { useIssueText } from '../hooks/useIssueText';
import type { DivisionSchedule } from '../services/schedule.type';
import { sortIssues } from '../utils/schedule-issues';

const COLLAPSED_COUNT = 5;

interface ScheduleIssuesProps {
  schedule: DivisionSchedule;
  onOpenWeek: (weekNo: number) => void;
}

export const ScheduleIssues = ({ schedule, onOpenWeek }: ScheduleIssuesProps) => {
  const { t } = useTranslation();
  const getIssueText = useIssueText(schedule);
  const [isExpanded, setIsExpanded] = useState(false);
  const issues = sortIssues(schedule.issues);
  const count = issues.length;

  if (count === 0) {
    return null;
  }

  return (
    <Alert className="border-warning-border bg-warning-soft text-warning-soft-foreground">
      <TriangleAlert aria-hidden />
      <AlertTitle>
        {schedule.state === 'DRAFT'
          ? t('schedule.issues.draftTitle', { count })
          : t('schedule.issues.publishedTitle', { count })}
      </AlertTitle>
      <AlertDescription className="text-warning-soft-foreground">
        <ul className="flex flex-col gap-0.5">
          {issues.slice(0, isExpanded ? count : COLLAPSED_COUNT).map((issue, index) => {
            const { week_no: weekNo } = issue;
            const text = (
              <>
                <span className="font-medium">
                  {t(
                    issue.severity === 'BLOCKING'
                      ? 'schedule.issues.blocking'
                      : 'schedule.issues.warning',
                  )}
                </span>
                {' · '}
                {getIssueText(issue)}
              </>
            );

            return (
              <li
                key={`${issue.code}-${weekNo}-${issue.match_id}-${issue.team_ids.join()}-${index}`}
              >
                {weekNo === null ? (
                  text
                ) : (
                  <button
                    type="button"
                    className="rounded-sm text-left outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                    onClick={() => {
                      onOpenWeek(weekNo);
                    }}
                  >
                    {text}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        {count > COLLAPSED_COUNT && (
          <Button
            variant="outline"
            size="sm"
            className="mt-2 text-foreground"
            aria-expanded={isExpanded}
            onClick={() => {
              setIsExpanded(!isExpanded);
            }}
          >
            {isExpanded ? t('schedule.issues.showLess') : t('schedule.issues.showAll', { count })}
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
};
