import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import { RotateCcw } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { StateCard } from '@/shared/components/StateCard';

import type { LastReset, TeamMatch } from '../services/match.type';
import { getPutUpPath } from '../utils/match-paths';
import { getTeamNameBySide } from '../utils/team-match';

interface ScoreResetNoticeProps {
  teamMatch: TeamMatch;
  lastReset: LastReset;
}

// The match this phone was scoring was reset by a team: say who, and send the phone back to
// put-up. The old draft is keyed on the deleted player match, so it never comes back.
export const ScoreResetNotice = ({ teamMatch, lastReset }: ScoreResetNoticeProps) => {
  const { t } = useTranslation();
  const matchOrder = lastReset.match_order;

  return (
    <StateCard
      icon={RotateCcw}
      title={
        lastReset.side
          ? t('liveScoring.reset.noticeTitle', {
              team: getTeamNameBySide(teamMatch, lastReset.side),
              n: matchOrder,
            })
          : t('liveScoring.reset.noticeTitleUnknown', { n: matchOrder })
      }
      body={t('liveScoring.reset.noticeBody')}
      action={
        <Button asChild>
          <Link to={getPutUpPath(teamMatch.id, matchOrder)}>
            {t('putUp.nextMatch', { n: matchOrder })}
          </Link>
        </Button>
      }
    />
  );
};
