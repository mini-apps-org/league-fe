import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { LoaderCircle } from '@/components/icons';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

import { ResponsiveDrawer } from './ResponsiveDrawer';

interface ConfirmDrawerProps {
  title: string;
  description?: string;
  confirmLabel: string;
  isPending: boolean;
  // A guard the caller checks, such as a typed confirmation word.
  isConfirmDisabled?: boolean;
  errorMessage?: string;
  children?: ReactNode;
  onConfirm: () => void;
  onClose: () => void;
}

export const ConfirmDrawer = ({
  title,
  description,
  confirmLabel,
  isPending,
  isConfirmDisabled = false,
  errorMessage,
  children,
  onConfirm,
  onClose,
}: ConfirmDrawerProps) => {
  const { t } = useTranslation();

  return (
    <ResponsiveDrawer
      title={title}
      description={description}
      isBusy={isPending}
      footer={
        <>
          <Button variant="outline" disabled={isPending} onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button
            variant="destructive"
            disabled={isPending || isConfirmDisabled}
            onClick={onConfirm}
          >
            {isPending && <LoaderCircle className="animate-spin" aria-hidden />}
            {confirmLabel}
          </Button>
        </>
      }
      onClose={onClose}
    >
      <div className="flex flex-col gap-4">
        {children}
        {errorMessage !== undefined && (
          <Alert variant="destructive">
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        )}
      </div>
    </ResponsiveDrawer>
  );
};
