import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { ConfirmDrawer } from '@/shared/components/ConfirmDrawer';

import type { ScoreEvent } from '../utils/compute-match';

interface ScoreResetButtonProps {
  isBusy: boolean;
  onEvent: (event: ScoreEvent) => Promise<void>;
}

// Starts the match over from the lag, with the same players, after a confirmation.
export const ScoreResetButton = ({ isBusy, onEvent }: ScoreResetButtonProps) => {
  const { t } = useTranslation();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        className="self-center"
        disabled={isBusy}
        onClick={() => {
          setIsConfirmOpen(true);
        }}
      >
        {t('liveScoring.reset.action')}
      </Button>

      {isConfirmOpen && (
        <ConfirmDrawer
          title={t('liveScoring.reset.title')}
          description={t('liveScoring.reset.description')}
          confirmLabel={t('liveScoring.reset.confirm')}
          isPending={isBusy}
          onConfirm={async () => {
            await onEvent({ type: 'MATCH_RESET' });
            setIsConfirmOpen(false);
          }}
          onClose={() => {
            setIsConfirmOpen(false);
          }}
        />
      )}
    </>
  );
};
