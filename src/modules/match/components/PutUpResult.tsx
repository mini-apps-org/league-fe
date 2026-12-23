import { useTranslation } from 'react-i18next';

import { SkillLevelSquare } from '@/shared/components/SkillLevelSquare';

import type { MatchSide, PlayerMatch, TeamMatch } from '../services/match.type';
import {
  getPlayerNameBySide,
  getRaceBySide,
  getSkillLevelBySide,
  getTeamNameBySide,
} from '../utils/team-match';
import { ForfeitResultCard } from './ForfeitResultCard';

const MATCH_SIDES: MatchSide[] = ['HOME', 'AWAY'];

interface PutUpResultProps {
  teamMatch: TeamMatch;
  playerMatch: PlayerMatch;
}

// A put-up match: both players with the skill levels and races league-be saved at Confirm.
export const PutUpResult = ({ teamMatch, playerMatch }: PutUpResultProps) => {
  const { t } = useTranslation();

  if (playerMatch.outcome !== 'PLAYED') {
    return <ForfeitResultCard teamMatch={teamMatch} playerMatch={playerMatch} />;
  }

  return (
    <section
      aria-labelledby="put-up-result-title"
      className="flex flex-col gap-3 rounded-sheet border border-line bg-card p-4"
    >
      <h2 id="put-up-result-title" className="text-[17px] font-semibold">
        {t('putUp.doneTitle', { n: playerMatch.match_order })}
      </h2>
      <ul className="flex flex-col gap-2">
        {MATCH_SIDES.map((side) => {
          const playerName = getPlayerNameBySide(playerMatch, side);
          const skillLevel = getSkillLevelBySide(playerMatch, side);
          const race = getRaceBySide(playerMatch, side);

          return (
            <li key={side} className="flex items-center gap-3">
              {skillLevel !== null && <SkillLevelSquare skillLevel={skillLevel} />}
              <span className="flex min-w-0 flex-1 flex-col gap-px">
                <span className="text-xs text-muted-foreground">
                  {getTeamNameBySide(teamMatch, side)}
                </span>
                <span className="truncate font-medium">{playerName}</span>
              </span>
              {race !== null && (
                <span className="tabular text-sm text-muted-foreground">
                  {t('putUp.raceTo', { race })}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
};
