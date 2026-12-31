import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';

import type { PendingTakeover } from '../services/match.type';
import { getSecondsLeft } from '../utils/scorekeeper';
import { CountdownRing } from './CountdownRing';

// league-be's auto-grant delay. PendingTakeover carries only expires_at, so the total can't be
// read from the request; keep this in step with league-be.
const ANSWER_SECONDS = 20;
const TICK_MS = 250;

interface TakeoverReleaseDialogProps {
  request: PendingTakeover;
  clockOffsetMs: number;
  isBusy: boolean;
  onRelease: () => void;
  onDecline: () => void;
}

// The scorekeeper's phone, when a teammate asks for control: RELEASE hands over every rack,
// DECLINE keeps scoring. With no answer, league-be moves control when the countdown ends.
export const TakeoverReleaseDialog = ({
  request,
  clockOffsetMs,
  isBusy,
  onRelease,
  onDecline,
}: TakeoverReleaseDialogProps) => {
  const { t } = useTranslation();
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, TICK_MS);

    return () => {
      window.clearInterval(timer);
    };
  }, []);

  const secondsLeft = Math.min(
    ANSWER_SECONDS,
    getSecondsLeft(request.expires_at, clockOffsetMs, nowMs),
  );
  const name = request.requested_by_name;

  return (
    <Dialog open>
      <DialogContent
        role="alertdialog"
        showCloseButton={false}
        className="max-w-[calc(100%-2.5rem)] justify-items-center gap-2.5 text-center sm:max-w-sm"
        onEscapeKeyDown={(event) => {
          event.preventDefault();
        }}
        onInteractOutside={(event) => {
          event.preventDefault();
        }}
      >
        <CountdownRing secondsLeft={secondsLeft} totalSeconds={ANSWER_SECONDS} />
        <DialogTitle>{t('liveScoring.takeover.releaseTitle', { name })}</DialogTitle>
        <DialogDescription className="text-body-lg text-muted-foreground">
          {t('liveScoring.takeover.releaseBody', { name })}
        </DialogDescription>
        <div className="mt-1.5 grid w-full grid-cols-2 gap-2">
          <Button type="button" variant="outline" size="lg" disabled={isBusy} onClick={onDecline}>
            {t('liveScoring.takeover.decline')}
          </Button>
          <Button type="button" size="lg" disabled={isBusy} onClick={onRelease}>
            {t('liveScoring.takeover.release')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
