import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ArrowRightLeft, Eye } from '@/components/icons';
import { Button } from '@/components/ui/button';

import { TakeoverSheet } from './TakeoverSheet';

interface ScoreViewOnlyProps {
  holderName: string;
  isRequesting: boolean;
  isBusy: boolean;
  onRequest: () => Promise<void>;
  onCancelRequest: () => Promise<void>;
}

// A teammate scores this match: this phone shows its own copy of the racks without controls,
// and can ask to take over.
export const ScoreViewOnly = ({
  holderName,
  isRequesting,
  isBusy,
  onRequest,
  onCancelRequest,
}: ScoreViewOnlyProps) => {
  const { t } = useTranslation();
  const [isAsking, setIsAsking] = useState(false);

  return (
    <>
      <div
        role="status"
        className="flex items-center gap-2 rounded-card border border-warning-border bg-warning-soft px-4 py-2.5 text-body-sm text-warning-soft-foreground"
      >
        <Eye aria-hidden className="size-4 shrink-0" />
        <span>
          <b>{t('liveScoring.takeover.viewOnly')}</b>{' '}
          {t('liveScoring.takeover.viewOnlyBody', { name: holderName })}
        </span>
      </div>

      <Button
        type="button"
        size="lg"
        disabled={isBusy || isRequesting}
        onClick={() => {
          setIsAsking(true);
        }}
      >
        <ArrowRightLeft aria-hidden />
        {t('liveScoring.takeover.askAction')}
      </Button>

      {(isAsking || isRequesting) && (
        <TakeoverSheet
          holderName={holderName}
          isRequesting={isRequesting}
          isBusy={isBusy}
          onTakeOver={async () => {
            setIsAsking(false);
            await onRequest();
          }}
          onCancel={async () => {
            setIsAsking(false);
            if (isRequesting) {
              await onCancelRequest();
            }
          }}
        />
      )}
    </>
  );
};
