import { useTranslation } from 'react-i18next';

import type { TeamMatch } from '../services/match.type';
import { useLocalMatchResults, useTeamMatchScorecards } from '../services/scorecard.hook';
import { getPlayDayBoard } from '../utils/play-day-board';
import { isSubmittedBySide } from '../utils/team-match';
import { PlayDayMatchCard } from './PlayDayMatchCard';
import { PlayDaySubmitFooter } from './PlayDaySubmitFooter';

interface PlayDayScoreboardProps {
  teamMatch: TeamMatch;
}

// The night after the coin flip: team points so far, the five matches in order, and the way to
// submit the team's scorecard once all five are entered. A match is entered once this phone
// scores it to the race; the results stay here until the submit sends them.
export const PlayDayScoreboard = ({ teamMatch }: PlayDayScoreboardProps) => {
  const { t } = useTranslation();
  const viewerSide = teamMatch.viewer_side;
  const localResults = useLocalMatchResults(teamMatch);
  // The team's sent results, for the innings, defensive shots, time-outs and lag of a match this
  // phone has no draft of. Asked once the team has sent one; only a roster member may read it.
  const hasSentMatch =
    !!viewerSide &&
    teamMatch.player_matches.some((playerMatch) => isSubmittedBySide(playerMatch, viewerSide));
  const scorecardsQuery = useTeamMatchScorecards(teamMatch.id, { isEnabled: hasSentMatch });
  const ownSubmission =
    viewerSide === 'HOME'
      ? scorecardsQuery.data?.home_submission
      : scorecardsQuery.data?.away_submission;
  const board = getPlayDayBoard(teamMatch, localResults, ownSubmission?.player_matches);

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2.5 rounded-sheet border border-border bg-card px-4 py-3 tabular-nums">
        <span className="flex min-w-0 flex-col leading-tight">
          <span className="text-xs text-muted-foreground">{t('match.night.home')}</span>
          <span className="text-sm font-semibold">{teamMatch.home_team_name}</span>
        </span>
        <span className="flex flex-col items-center leading-none">
          <span className="tabular text-title whitespace-nowrap">
            {board.teamPoints.HOME} – {board.teamPoints.AWAY}
          </span>
        </span>
        <span className="flex min-w-0 flex-col text-right leading-tight">
          <span className="text-xs text-muted-foreground">{t('match.night.away')}</span>
          <span className="text-sm font-semibold">{teamMatch.away_team_name}</span>
        </span>
      </div>

      <section aria-labelledby="night-matches-title" className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <h2 id="night-matches-title" className="text-body-lg font-semibold">
            {t('match.night.board.matchesTitle')}
          </h2>
        </div>
        <ol className="flex flex-col gap-3">
          {board.cards.map((card) => (
            <li key={card.order}>
              <PlayDayMatchCard card={card} teamMatch={teamMatch} />
            </li>
          ))}
        </ol>
      </section>

      {viewerSide && (
        <PlayDaySubmitFooter
          teamMatch={teamMatch}
          viewerSide={viewerSide}
          matchesLeft={board.matchesLeft}
          localResults={localResults}
        />
      )}
    </div>
  );
};
