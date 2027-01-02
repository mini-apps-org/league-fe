import type { Session } from '@/modules/session';

import { useOpenWeek } from '../hooks/useOpenWeek';
import type { DivisionSchedule, SessionSchedule } from '../services/schedule.type';
import { AddMatchDrawer } from './AddMatchDrawer';
import { DeleteMatchDrawer } from './DeleteMatchDrawer';
import { DiscardDraftDrawer } from './DiscardDraftDrawer';
import { EditMatchDrawer } from './EditMatchDrawer';
import { GenerateScheduleDrawer } from './GenerateScheduleDrawer';
import { PublishScheduleDrawer } from './PublishScheduleDrawer';
import type { ScheduleDrawerKind } from './ScheduleActions';

export type ScheduleDrawerTarget =
  { kind: ScheduleDrawerKind } | { kind: 'edit' | 'delete'; matchId: string };

interface ScheduleDrawersProps {
  session: Session;
  division: SessionSchedule;
  schedule: DivisionSchedule;
  target: ScheduleDrawerTarget;
  // The week in the URL, if any.
  weekNo: number | null;
  onOpen: (target: ScheduleDrawerTarget) => void;
  onClose: () => void;
}

export const ScheduleDrawers = ({
  session,
  division,
  schedule,
  target,
  weekNo,
  onOpen,
  onClose,
}: ScheduleDrawersProps) => {
  const { weeks, week: openWeek } = useOpenWeek(schedule, weekNo);

  if (target.kind === 'generate') {
    return division.play_day === null ? null : (
      <GenerateScheduleDrawer
        session={session}
        division={division}
        playDay={division.play_day}
        schedule={schedule}
        onDiscard={() => {
          onOpen({ kind: 'discard' });
        }}
        onClose={onClose}
      />
    );
  }

  const { version } = schedule;

  if (version === null) {
    return null;
  }

  if (target.kind === 'discard') {
    return <DiscardDraftDrawer division={division} version={version} onClose={onClose} />;
  }

  if (target.kind === 'publish') {
    return (
      <PublishScheduleDrawer
        division={division}
        schedule={schedule}
        version={version}
        onClose={onClose}
      />
    );
  }

  if (!('matchId' in target)) {
    return openWeek ? (
      <AddMatchDrawer
        division={division}
        schedule={schedule}
        version={version}
        week={openWeek}
        onClose={onClose}
      />
    ) : null;
  }

  const match = schedule.matches.find((candidate) => candidate.id === target.matchId);
  const week = weeks.find((candidate) => candidate.weekNo === match?.week_no);

  if (!match || !week) {
    return null;
  }

  if (target.kind === 'delete') {
    return (
      <DeleteMatchDrawer schedule={schedule} version={version} match={match} onClose={onClose} />
    );
  }

  return (
    <EditMatchDrawer
      division={division}
      schedule={schedule}
      version={version}
      week={week}
      match={match}
      onDelete={() => {
        onOpen({ kind: 'delete', matchId: match.id });
      }}
      onClose={onClose}
    />
  );
};
