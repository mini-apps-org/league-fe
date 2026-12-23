import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { SkillLevelSquare } from '@/shared/components/SkillLevelSquare';
import { StatusDotBadge } from '@/shared/components/StatusDotBadge';
import type { StatusTone } from '@/shared/utils/status-colors';

import type { MatchSide, PlayerMatch, TeamMatch } from '../services/match.type';
import { getForfeitingSide } from '../utils/forfeit';
import { getLivePath, getPutUpPath } from '../utils/match-paths';
import type { MatchLoopState } from '../utils/team-match';
import {
  getMatchLoopState,
  getNextPutUpOrder,
  getPlayerMatch,
  getPlayerNameBySide,
  getRaceBySide,
  getSkillLevelBySide,
  getTeamNameBySide,
  isSubmittedBySide,
  MATCH_ORDERS,
} from '../utils/team-match';

const LOOP_STATE_TONE: Record<MatchLoopState, StatusTone> = {
  NOT_PUT_UP: 'neutral',
  PUTTING_UP: 'progress',
  SCORING: 'primary',
  RESULTS_IN: 'done',
};

const LOOP_STATE_KEY = {
  NOT_PUT_UP: 'match.night.state.notPutUp',
  PUTTING_UP: 'match.night.state.puttingUp',
  SCORING: 'match.night.state.scoring',
  RESULTS_IN: 'match.night.state.resultsIn',
} as const;

interface PlaydayMatchListProps {
  teamMatch: TeamMatch;
}

interface MatchRow {
  order: number;
  state: MatchLoopState;
  playerMatch: PlayerMatch | null;
}

// The night's five matches in order, each with its players, skill levels and races once put
// up, and where it is in the put-up → score → results loop. Put up and Score show only for a
// roster member; league-be checks again on every call.
export const PlaydayMatchList = ({ teamMatch }: PlaydayMatchListProps) => {
  const { t } = useTranslation();
  const isRosterMember = !!teamMatch.viewer_side;
  const nextOrder = getNextPutUpOrder(teamMatch);

  const rows: MatchRow[] = MATCH_ORDERS.map((order) => {
    return {
      order,
      state: getMatchLoopState(teamMatch, order),
      playerMatch: getPlayerMatch(teamMatch, order),
    };
  });

  const renderRace = (playerMatch: PlayerMatch | null) => {
    if (!playerMatch) {
      return null;
    }

    const forfeitingSide = getForfeitingSide(playerMatch);
    if (forfeitingSide) {
      return t('match.night.forfeitBy', { team: getTeamNameBySide(teamMatch, forfeitingSide) });
    }

    return t('match.night.race', {
      home: getRaceBySide(playerMatch, 'HOME') ?? '–',
      away: getRaceBySide(playerMatch, 'AWAY') ?? '–',
    });
  };

  const renderPlayer = (playerMatch: PlayerMatch | null, side: MatchSide) => {
    if (!playerMatch) {
      return <span className="text-muted-foreground">{t('match.night.notPutUpYet')}</span>;
    }

    const skillLevel = getSkillLevelBySide(playerMatch, side);

    return (
      <span className="flex min-w-0 items-center gap-2.5">
        {skillLevel !== null && <SkillLevelSquare skillLevel={skillLevel} />}
        <span className="truncate">{getPlayerNameBySide(playerMatch, side) ?? '–'}</span>
      </span>
    );
  };

  const renderAction = ({ order, state, playerMatch }: MatchRow) => {
    if (!isRosterMember || isSubmittedByViewer(playerMatch)) {
      return null;
    }

    if (state === 'SCORING') {
      return (
        <Button asChild size="sm" variant="outline">
          <Link to={getLivePath(teamMatch.id, order)}>{t('match.night.score')}</Link>
        </Button>
      );
    }

    if (state !== 'RESULTS_IN' && order === nextOrder) {
      return (
        <Button asChild size="sm" variant="outline">
          <Link to={getPutUpPath(teamMatch.id, order)}>{t('match.night.putUp')}</Link>
        </Button>
      );
    }

    return null;
  };

  // The viewer's own team has sent its result for this match.
  const isSubmittedByViewer = (playerMatch: PlayerMatch | null): boolean => {
    const viewerSide = teamMatch.viewer_side;

    return !!playerMatch && !!viewerSide && isSubmittedBySide(playerMatch, viewerSide);
  };

  const renderState = ({ state, playerMatch }: MatchRow) => {
    return (
      <span className="flex flex-wrap items-center gap-1.5">
        {isSubmittedByViewer(playerMatch) ? (
          <StatusDotBadge tone="done">{t('match.night.submitted')}</StatusDotBadge>
        ) : (
          <StatusDotBadge tone={LOOP_STATE_TONE[state]}>{t(LOOP_STATE_KEY[state])}</StatusDotBadge>
        )}
      </span>
    );
  };

  return (
    <section
      aria-labelledby="night-matches-title"
      className="overflow-hidden rounded-sheet border border-line bg-card"
    >
      <h2 id="night-matches-title" className="px-4 pt-3.5 pb-3 font-semibold">
        {t('match.night.matchesTitle')}
      </h2>

      <ol className="md:hidden">
        {rows.map((row) => (
          <li key={row.order} className="flex flex-col gap-2 border-t border-line px-4 py-3">
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="font-semibold">{t('match.night.matchN', { n: row.order })}</span>
              <span className="tabular text-muted-foreground">{renderRace(row.playerMatch)}</span>
            </div>
            {row.playerMatch ? (
              <div className="flex flex-col gap-1.5">
                {renderPlayer(row.playerMatch, 'HOME')}
                {renderPlayer(row.playerMatch, 'AWAY')}
              </div>
            ) : (
              renderPlayer(null, 'HOME')
            )}
            <div className="flex items-center justify-between gap-2">
              {renderState(row)}
              {renderAction(row)}
            </div>
          </li>
        ))}
      </ol>

      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('match.night.colMatch')}</TableHead>
              <TableHead>{t('match.night.colHomePlayer')}</TableHead>
              <TableHead>{t('match.night.colAwayPlayer')}</TableHead>
              <TableHead>{t('match.night.colRace')}</TableHead>
              <TableHead>{t('match.night.colState')}</TableHead>
              <TableHead>
                <span className="sr-only">{t('match.night.colActions')}</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.order}>
                <TableCell className="font-semibold">
                  {t('match.night.matchN', { n: row.order })}
                </TableCell>
                <TableCell>{renderPlayer(row.playerMatch, 'HOME')}</TableCell>
                <TableCell>{row.playerMatch && renderPlayer(row.playerMatch, 'AWAY')}</TableCell>
                <TableCell className="tabular">{renderRace(row.playerMatch)}</TableCell>
                <TableCell>{renderState(row)}</TableCell>
                <TableCell className="text-right">{renderAction(row)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  );
};
