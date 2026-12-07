import { useTranslation } from 'react-i18next';

import { TriangleAlert } from '@/components/icons';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

import type { DivisionClashPlayer, PlayDay } from '../services/division.type';

// The canvas names the first three players and folds the rest behind "See all".
const NAMED_PLAYERS = 3;

interface DivisionClashAlertProps {
  playDay: PlayDay;
  players: DivisionClashPlayer[];
}

// The players are data from the 409's details, shown as league-be sends them.
export const DivisionClashAlert = ({ playDay, players }: DivisionClashAlertProps) => {
  const { t } = useTranslation();
  const day = t(`common.weekday.${playDay}`);
  const names = players
    .slice(0, NAMED_PLAYERS)
    .map((player) => player.full_name)
    .join(', ');
  const moreCount = players.length - NAMED_PLAYERS;

  return (
    <Alert variant="destructive">
      <TriangleAlert aria-hidden />
      <AlertTitle>{t('divisions.clash.title', { day, count: players.length })}</AlertTitle>
      <AlertDescription>
        <p>
          {moreCount > 0
            ? t('divisions.clash.namesAndMore', { names, count: moreCount, day })
            : t('divisions.clash.names', { names, day })}{' '}
          {t('divisions.clash.hint')}
        </p>
        <details className="mt-1">
          <summary className="cursor-pointer font-medium">
            {t('divisions.clash.seeAll', { count: players.length })}
          </summary>
          <ul className="mt-1 ml-4 list-disc">
            {players.map((player) => (
              <li key={player.id}>
                {t('divisions.clash.player', {
                  name: player.full_name,
                  division: player.other_division_name,
                })}
              </li>
            ))}
          </ul>
        </details>
      </AlertDescription>
    </Alert>
  );
};
