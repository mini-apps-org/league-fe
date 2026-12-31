import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { LoaderCircle } from '@/components/icons';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { ResponsiveDrawer } from '@/shared/components/ResponsiveDrawer';
import { messageFor } from '@/shared/utils/errors';

import type { MatchSide, TeamMatch } from '../services/match.type';
import { useSubmitTeamMatchScorecard, useTeamMatchScorecards } from '../services/scorecard.hook';
import type { LocalMatchResult } from '../utils/local-results';

interface PlayDaySubmitFooterProps {
  teamMatch: TeamMatch;
  viewerSide: MatchSide;
  matchesLeft: number;
  // The matches this phone finished; the submit sends them before the scorecard.
  localResults: LocalMatchResult[];
}

const HINT_ID = 'night-submit-hint';

// The night's last step for a roster member: Review and submit stays disabled until all five
// matches are entered; then any player on the team submits through a confirm drawer, which
// sends this phone's results and then the scorecard. Once it is in, the footer is gone: the
// cards read Submitted.
export const PlayDaySubmitFooter = ({
  teamMatch,
  viewerSide,
  matchesLeft,
  localResults,
}: PlayDaySubmitFooterProps) => {
  const { t } = useTranslation();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const isAllEntered = matchesLeft === 0;
  const scorecardsQuery = useTeamMatchScorecards(teamMatch.id, { isEnabled: isAllEntered });
  const submitScorecard = useSubmitTeamMatchScorecard();

  const scorecards = scorecardsQuery.data;
  const ownSubmission =
    viewerSide === 'HOME' ? scorecards?.home_submission : scorecards?.away_submission;
  const isSubmitted = !!ownSubmission?.submitted_at;
  const isBothSubmitted = teamMatch.status !== 'IN_PROGRESS' && teamMatch.status !== 'SCHEDULED';

  const handleSubmit = async () => {
    try {
      await submitScorecard.mutateAsync({ teamMatchId: teamMatch.id, results: localResults });
      toast.success(t('match.night.board.submitDone'));
      setIsConfirmOpen(false);
    } catch {
      // The drawer shows the error and stays open for another try.
    }
  };

  if (isSubmitted || isBothSubmitted) {
    return null;
  }

  const isReady = isAllEntered && !scorecardsQuery.isPending;
  const hint = isAllEntered ? null : t('match.night.board.matchesLeft', { count: matchesLeft });

  return (
    <div className="flex flex-col gap-1.5">
      {isReady ? (
        <Button
          type="button"
          className="w-full"
          onClick={() => {
            submitScorecard.reset();
            setIsConfirmOpen(true);
          }}
        >
          {t('match.night.board.reviewSubmit')}
        </Button>
      ) : (
        <Button
          type="button"
          variant="secondary"
          aria-disabled
          aria-describedby={hint ? HINT_ID : undefined}
          className="w-full cursor-not-allowed text-muted-foreground"
        >
          {t('match.night.board.reviewSubmit')}
        </Button>
      )}
      {hint && (
        <span id={HINT_ID} className="text-center text-body-sm text-muted-foreground">
          {hint}
        </span>
      )}

      {isConfirmOpen && (
        <ResponsiveDrawer
          title={t('match.night.board.submitTitle')}
          isBusy={submitScorecard.isPending}
          footer={
            <>
              <Button
                variant="outline"
                disabled={submitScorecard.isPending}
                onClick={() => {
                  setIsConfirmOpen(false);
                }}
              >
                {t('common.cancel')}
              </Button>
              <Button disabled={submitScorecard.isPending} onClick={handleSubmit}>
                {submitScorecard.isPending && <LoaderCircle className="animate-spin" aria-hidden />}
                {t('match.night.board.submitConfirm')}
              </Button>
            </>
          }
          onClose={() => {
            setIsConfirmOpen(false);
          }}
        >
          <div className="flex flex-col gap-4">
            <p className="text-sm text-muted-foreground">{t('match.night.board.submitBody')}</p>
            {submitScorecard.error && (
              <Alert variant="destructive">
                <AlertDescription>{messageFor(submitScorecard.error)}</AlertDescription>
              </Alert>
            )}
          </div>
        </ResponsiveDrawer>
      )}
    </div>
  );
};
