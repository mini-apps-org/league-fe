import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ConfirmDrawer } from '@/shared/components/ConfirmDrawer';

// The word the scorekeeper types before Reset match enables. Kept in English in every
// language: it is a deliberate keyword, as the design shows it.
const RESET_KEYWORD = 'RESET';

interface ScoreResetButtonProps {
  matchOrder: number;
  isBusy: boolean;
  onReset: () => Promise<void>;
}

// Wrong player put up: players can't be swapped mid-match, so the scorekeeper cancels the
// match and both teams put it up again. Typing RESET guards the button.
export const ScoreResetButton = ({ matchOrder, isBusy, onReset }: ScoreResetButtonProps) => {
  const { t } = useTranslation();
  const inputId = useId();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [typed, setTyped] = useState('');

  const handleClose = () => {
    setIsConfirmOpen(false);
    setTyped('');
  };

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
          title={t('liveScoring.reset.title', { n: matchOrder })}
          description={t('liveScoring.reset.description')}
          confirmLabel={t('liveScoring.reset.confirm')}
          isPending={isBusy}
          isConfirmDisabled={typed.trim() !== RESET_KEYWORD}
          onConfirm={async () => {
            await onReset();
            handleClose();
          }}
          onClose={handleClose}
        >
          <ul className="flex list-disc flex-col gap-1 pl-5 text-sm">
            <li>{t('liveScoring.reset.wipes')}</li>
            <li>{t('liveScoring.reset.pool')}</li>
            <li>{t('liveScoring.reset.backToPutUp')}</li>
          </ul>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={inputId}>
              {t('liveScoring.reset.typeToConfirm', { word: RESET_KEYWORD })}
            </Label>
            <Input
              id={inputId}
              autoComplete="off"
              autoCapitalize="characters"
              className="font-mono tracking-widest"
              value={typed}
              onChange={(event) => {
                setTyped(event.target.value);
              }}
            />
          </div>
        </ConfirmDrawer>
      )}
    </>
  );
};
