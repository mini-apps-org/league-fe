import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { GoogleIcon, LoaderCircle } from '@/components/icons';

import { AuthAPI } from '../services/auth.api';

// An <a>, never a <button>: XHR cannot follow league-be's cross-origin 302 to Google, and
// the user must see Google's origin in the address bar. The pending state is cosmetic — the
// page is already leaving — so it must not preventDefault.
export const GoogleSignInButton = () => {
  const { t } = useTranslation();
  const [isLeaving, setIsLeaving] = useState(false);

  return (
    <a
      href={AuthAPI.getGoogleSignInURL()}
      onClick={() => {
        setIsLeaving(true);
      }}
      aria-disabled={isLeaving}
      className="flex h-14 w-full items-center justify-center gap-3 rounded-[0.875rem] border border-input bg-card text-body-lg font-medium text-foreground"
    >
      {isLeaving ? (
        <LoaderCircle className="size-5 animate-spin" aria-hidden />
      ) : (
        <GoogleIcon className="size-5" aria-hidden />
      )}
      {isLeaving ? t('auth.signingIn') : t('auth.continueWithGoogle')}
    </a>
  );
};
