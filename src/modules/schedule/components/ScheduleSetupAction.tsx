import { useTranslation } from 'react-i18next';
import { generatePath, Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { useHasPermission } from '@/modules/auth';
import { ROUTES } from '@/shared/constants';

import type { SessionSchedule } from '../services/schedule.type';
import { getSetupStep } from '../utils/schedule-setup';

interface ScheduleSetupActionProps {
  division: SessionSchedule;
  onGenerate: () => void;
}

// The step an unscheduled division needs: teams, a night, or generating the draft.
export const ScheduleSetupAction = ({ division, onGenerate }: ScheduleSetupActionProps) => {
  const { t } = useTranslation();
  const canGenerate = useHasPermission('schedule.update');
  const step = getSetupStep(division);

  if (step !== 'generate') {
    return (
      <Button asChild className="max-md:h-12 max-md:flex-1">
        <Link to={generatePath(ROUTES.ADMIN_DIVISION, { id: division.division_id })}>
          {t(step === 'teams' ? 'schedule.actions.addTeams' : 'schedule.actions.setNight')}
        </Link>
      </Button>
    );
  }

  if (!canGenerate) {
    return null;
  }

  return (
    <Button className="max-md:h-12 max-md:flex-1" onClick={onGenerate}>
      {t('schedule.actions.generate')}
    </Button>
  );
};
