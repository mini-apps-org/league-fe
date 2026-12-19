import { useEffect, useRef } from 'react';

import { useClaimPutUpLock, useReleasePutUpLock } from '../services/match.hook';

// Well within league-be's 60 s lock, so one late renewal does not lose it.
const RENEW_INTERVAL_MS = 20_000;

// While this phone holds the put-up lock, renews it, and releases it when the screen goes
// away. A phone that closes without releasing holds nobody up for more than 60 s.
export const usePutUpLockRenewal = (teamMatchId: string, isHolder: boolean): void => {
  const { mutate: claimPutUpLock } = useClaimPutUpLock();
  const { mutate: releasePutUpLock } = useReleasePutUpLock();
  const releaseTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    window.clearTimeout(releaseTimerRef.current);

    if (!isHolder) {
      return undefined;
    }

    const renewTimer = window.setInterval(() => {
      claimPutUpLock(teamMatchId);
    }, RENEW_INTERVAL_MS);

    return () => {
      window.clearInterval(renewTimer);
      // Deferred, so StrictMode's dev remount (cleanup then effect, back to back) and a lock
      // the Confirm already released cancel it; a real unmount lets it run.
      releaseTimerRef.current = window.setTimeout(() => {
        releasePutUpLock(teamMatchId);
      }, 0);
    };
  }, [teamMatchId, isHolder, claimPutUpLock, releasePutUpLock]);
};
