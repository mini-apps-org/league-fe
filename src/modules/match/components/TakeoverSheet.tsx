import { cn } from 'cn';
import { useTranslation } from 'react-i18next';

import { ArrowRightLeft } from '@/components/icons';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';

interface TakeoverSheetProps {
  holderName: string;
  // The request is out: the sheet waits for the scorekeeper's answer or the auto-grant.
  isRequesting: boolean;
  isBusy: boolean;
  onTakeOver: () => void;
  onCancel: () => void;
}

// A teammate asks the scorekeeper's phone for control. Mounted only while open; it closes by
// itself once this phone scores, or the request is declined.
export const TakeoverSheet = ({
  holderName,
  isRequesting,
  isBusy,
  onTakeOver,
  onCancel,
}: TakeoverSheetProps) => {
  const { t } = useTranslation();

  return (
    <Drawer
      open
      direction="bottom"
      onOpenChange={(open) => {
        if (!open && !isBusy) {
          onCancel();
        }
      }}
    >
      <DrawerContent className="mx-auto max-w-md overflow-hidden">
        <div
          aria-hidden
          className={cn(
            'order-first h-1 w-full overflow-hidden',
            isRequesting ? 'bg-primary-soft' : 'bg-primary',
          )}
        >
          {isRequesting && (
            <div className="h-1 w-2/5 bg-primary motion-safe:animate-takeover-bar" />
          )}
        </div>
        <DrawerHeader className="items-center gap-2 px-5 pt-5 text-center md:text-center">
          <span
            aria-hidden
            className="flex size-11 items-center justify-center rounded-card bg-primary-soft text-primary-soft-foreground"
          >
            <ArrowRightLeft className="size-5.5" />
          </span>
          <DrawerTitle>
            {isRequesting
              ? t('liveScoring.takeover.requestingTitle')
              : t('liveScoring.takeover.askTitle')}
          </DrawerTitle>
          <span className="inline-flex h-5.5 items-center rounded-md bg-muted px-2 text-xs font-medium text-muted-foreground">
            {t('liveScoring.takeover.scoringNow', { name: holderName })}
          </span>
          <DrawerDescription className="text-body-lg text-muted-foreground">
            {isRequesting
              ? t('liveScoring.takeover.requestingBody', { name: holderName })
              : t('liveScoring.takeover.askBody', { name: holderName })}
          </DrawerDescription>
        </DrawerHeader>
        <DrawerFooter className="gap-2.5 px-5 pt-1 pb-5">
          <Button type="button" size="lg" disabled={isRequesting || isBusy} onClick={onTakeOver}>
            {isRequesting ? t('liveScoring.takeover.waiting') : t('liveScoring.takeover.askAction')}
          </Button>
          <Button type="button" variant="outline" size="lg" disabled={isBusy} onClick={onCancel}>
            {t('common.cancel')}
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
};
