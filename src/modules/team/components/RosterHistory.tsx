import { useTranslation } from 'react-i18next';

import {
  ArrowRightLeft,
  Check,
  type LucideIcon,
  ScrollText,
  UserMinus,
  UserPlus,
} from '@/components/icons';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorBanner } from '@/shared/components/ErrorBanner';
import { ScrollableTable } from '@/shared/components/ScrollableTable';
import { formatDateTime } from '@/shared/utils/format';

import { useRosterHistory } from '../services/roster.hook';
import { useTeam } from '../services/team.hook';
import type { RosterEvent, RosterEventType } from '../services/team.type';

interface RosterHistoryProps {
  teamId: string;
  divisionId: string;
}

const EVENT_ICON: Record<RosterEventType, LucideIcon> = {
  ADDED: UserPlus,
  REMOVED: UserMinus,
  TRANSFERRED_IN: ArrowRightLeft,
  TRANSFERRED_OUT: ArrowRightLeft,
  CONFIRMED: Check,
};

const SKELETON_ROWS = [1, 2, 3, 4];

type TransferEventType = Extract<RosterEventType, 'TRANSFERRED_IN' | 'TRANSFERRED_OUT'>;

interface TransferTitleProps {
  eventType: TransferEventType;
  playerName: string;
  relatedTeamId: string;
}

// league-be sends only the other team's id, so its name comes from the team cache; a team
// deleted since reads as "another team".
const TransferTitle = ({ eventType, playerName, relatedTeamId }: TransferTitleProps) => {
  const { t } = useTranslation();
  const relatedTeamQuery = useTeam(relatedTeamId);
  const teamName = relatedTeamQuery.data?.name ?? t('teams.history.otherTeam');

  return <>{t(`teams.history.events.${eventType}`, { name: playerName, team: teamName })}</>;
};

interface RosterEventItemProps {
  event: RosterEvent;
}

const RosterEventItem = ({ event }: RosterEventItemProps) => {
  const { t } = useTranslation();
  const Icon = EVENT_ICON[event.event_type];
  const playerName = event.player_name ?? t('teams.history.unknownPlayer');
  const getTitle = () => {
    const eventType = event.event_type;
    const isTransfer = eventType === 'TRANSFERRED_IN' || eventType === 'TRANSFERRED_OUT';

    if (isTransfer && event.related_team_id !== null) {
      return (
        <TransferTitle
          eventType={eventType}
          playerName={playerName}
          relatedTeamId={event.related_team_id}
        />
      );
    }

    return t(`teams.history.events.${event.event_type}`, {
      name: playerName,
      team: t('teams.history.otherTeam'),
    });
  };

  return (
    <li className="flex items-start gap-3 border-b border-border py-3 last:border-b-0">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
        <Icon className="size-4" aria-hidden />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-medium">{getTitle()}</span>
        <span className="text-xs text-muted-foreground">
          <time dateTime={event.created_at}>{formatDateTime(event.created_at)}</time>
        </span>
        <span className="text-sm text-muted-foreground">
          {event.changed_by_name === null
            ? t('teams.history.byDeletedAccount')
            : t('teams.history.by', { name: event.changed_by_name })}
        </span>
      </div>
    </li>
  );
};

export const RosterHistory = ({ teamId, divisionId }: RosterHistoryProps) => {
  const { t } = useTranslation();
  const historyQuery = useRosterHistory(teamId, divisionId);
  const events = historyQuery.data?.pages.flatMap((page) => page.data) ?? [];
  const total = historyQuery.data?.pages[0]?.metadata.total ?? events.length;

  if (historyQuery.isPending) {
    return (
      <div className="flex flex-col gap-3" aria-busy>
        {SKELETON_ROWS.map((row) => (
          <Skeleton key={row} className="h-14" />
        ))}
      </div>
    );
  }

  if (historyQuery.isError && historyQuery.data === undefined) {
    return (
      <ErrorBanner
        error={historyQuery.error}
        onRetry={async () => {
          await historyQuery.refetch();
        }}
      />
    );
  }

  if (events.length === 0) {
    return (
      <EmptyState
        icon={ScrollText}
        title={t('teams.history.emptyTitle')}
        body={t('teams.history.emptyBody')}
      />
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <ScrollableTable
        hasMore={historyQuery.hasNextPage && !historyQuery.isFetchNextPageError}
        isLoadingMore={historyQuery.isFetchingNextPage}
        onLoadMore={async () => {
          await historyQuery.fetchNextPage();
        }}
      >
        <ol className="rounded-card border border-border bg-card px-4">
          {events.map((event) => (
            <RosterEventItem key={event.id} event={event} />
          ))}
        </ol>
      </ScrollableTable>
      {historyQuery.isFetchNextPageError && (
        <ErrorBanner
          error={historyQuery.error}
          onRetry={async () => {
            await historyQuery.fetchNextPage();
          }}
        />
      )}
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {t('teams.history.showing', { shown: events.length, total })}
      </p>
    </div>
  );
};
