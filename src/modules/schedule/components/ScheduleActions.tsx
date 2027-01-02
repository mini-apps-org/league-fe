import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, Link } from 'react-router';

import { Plus } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { useHasPermission } from '@/modules/auth';
import { ROUTES } from '@/shared/constants';
import { useIsMobile } from '@/shared/hooks/useMobile';

import type { SessionSchedule } from '../services/schedule.type';
import { getSetupStep } from '../utils/schedule-setup';

export type ScheduleDrawerKind = 'generate' | 'discard' | 'publish' | 'add';

interface ScheduleActionsProps {
  division: SessionSchedule;
  onOpen: (drawer: ScheduleDrawerKind) => void;
}

// The step an unscheduled division needs: teams, a night, or generating the draft.
const ScheduleSetupAction = ({ division, onOpen }: ScheduleActionsProps) => {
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
    <Button
      className="max-md:h-12 max-md:flex-1"
      onClick={() => {
        onOpen('generate');
      }}
    >
      {t('schedule.actions.generate')}
    </Button>
  );
};

const PhoneBar = ({ children }: { children: ReactNode }) => {
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 flex gap-2.5 border-t bg-background px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
      {children}
    </div>
  );
};

// Beside the division's summary on desktop; a bar fixed to the bottom on a phone.
export const ScheduleActions = ({ division, onOpen }: ScheduleActionsProps) => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const canCreate = useHasPermission('schedule.create');
  const canUpdate = useHasPermission('schedule.update');
  const isDraft = division.state === 'DRAFT';

  const handleOpen = (drawer: ScheduleDrawerKind) => {
    return () => {
      onOpen(drawer);
    };
  };

  if (division.state === 'NONE') {
    const action = <ScheduleSetupAction division={division} onOpen={onOpen} />;

    return isMobile ? <PhoneBar>{action}</PhoneBar> : action;
  }

  const addButton = canCreate && (
    <Button variant="outline" className="max-md:h-12 max-md:flex-1" onClick={handleOpen('add')}>
      <Plus aria-hidden />
      {t(isMobile ? 'schedule.actions.addMatchShort' : 'schedule.actions.addMatch')}
    </Button>
  );
  const publishButton = isDraft && canUpdate && (
    <Button
      className="max-md:h-12 max-md:flex-1"
      disabled={division.blocking_count > 0}
      onClick={handleOpen('publish')}
    >
      {t(isMobile ? 'schedule.actions.publishShort' : 'schedule.actions.publish')}
    </Button>
  );

  if (isMobile) {
    return (
      <PhoneBar>
        {addButton}
        {publishButton}
      </PhoneBar>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {isDraft && canUpdate && (
        <Button variant="outline" onClick={handleOpen('generate')}>
          {t('schedule.actions.settings')}
        </Button>
      )}
      {addButton}
      {publishButton}
    </div>
  );
};
