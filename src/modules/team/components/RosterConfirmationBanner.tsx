import { useTranslation } from 'react-i18next';

import { Check, TriangleAlert } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/shared/utils/format';

import { useRosterConfirmation } from '../services/roster.hook';

interface RosterConfirmationBannerProps {
  teamId: string;
  divisionId: string;
  // An empty roster can't pass the division's minimum, so Confirm stays off.
  isRosterEmpty: boolean;
  // Undefined when the user can't change this roster.
  onConfirm?: () => void;
}

// Confirmation is per division: league-be clears it on any roster change after it.
export const RosterConfirmationBanner = ({
  teamId,
  divisionId,
  isRosterEmpty,
  onConfirm,
}: RosterConfirmationBannerProps) => {
  const { t } = useTranslation();
  const confirmationQuery = useRosterConfirmation(teamId, divisionId);

  // A 404 means the team never entered the division; the roster section already says so.
  if (!confirmationQuery.isSuccess) {
    return null;
  }

  const confirmedAt = confirmationQuery.data.roster_confirmed_at;

  if (confirmedAt !== null) {
    return (
      <p className="flex items-start gap-2 rounded-card border border-border bg-card p-3 text-sm">
        <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
        {t('teams.confirmRoster.confirmed', { date: formatDate(confirmedAt) })}
      </p>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-card bg-warning-soft p-3 text-sm text-warning-soft-foreground">
      <p className="flex items-start gap-2">
        <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
        {isRosterEmpty ? t('teams.confirmRoster.emptyNote') : t('teams.confirmRoster.notConfirmed')}
      </p>
      {onConfirm !== undefined && (
        <Button size="sm" disabled={isRosterEmpty} onClick={onConfirm}>
          {t('teams.confirmRoster.open')}
        </Button>
      )}
    </div>
  );
};
