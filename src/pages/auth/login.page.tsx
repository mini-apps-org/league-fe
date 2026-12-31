import { useTranslation } from 'react-i18next';
import { Navigate } from 'react-router';

import { Check } from '@/components/icons';
import { GoogleSignInButton } from '@/modules/auth';
import { LegalLine } from '@/modules/auth';
import { useLoginError } from '@/modules/auth';
import { useMe } from '@/modules/auth';
import { AppMark } from '@/shared/components/AppMark';
import { ROUTES } from '@/shared/constants';

const BRAND_POINTS = [
  'auth.brandPointPutUp',
  'auth.brandPointResults',
  'auth.brandPointSubmit',
] as const;

export const LoginPage = () => {
  const { t } = useTranslation();
  const loginError = useLoginError();
  const me = useMe();

  // No skeleton while the check runs: signed-out is the common case here.
  if (me.isSuccess) {
    return <Navigate to={ROUTES.HOME} replace />;
  }

  return (
    <main className="min-h-dvh lg:grid lg:grid-cols-2">
      {/* Desktop only: on a phone this would push the button — the only thing anyone came
          here to tap — below the fold. */}
      <aside className="hidden flex-col justify-between bg-muted p-10 lg:flex">
        <AppMark className="size-14 text-2xl" />

        <div className="space-y-6">
          <h2 className="max-w-md text-title-lg text-foreground">{t('auth.brandHeadline')}</h2>

          <ul className="space-y-3">
            {BRAND_POINTS.map((key) => {
              return (
                <li key={key} className="flex items-start gap-3 text-foreground">
                  <Check className="mt-0.5 size-5 shrink-0 text-foreground" aria-hidden />
                  <span>{t(key)}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <p className="tabular text-sm text-muted-foreground">{t('auth.brandSeason')}</p>
      </aside>

      <div className="flex min-h-dvh flex-col justify-between p-6 lg:min-h-0 lg:justify-center">
        {/* Mobile: centred above the button. Desktop: a 400px card, so the two columns read
            as one composition. */}
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center lg:mx-auto lg:w-100 lg:flex-none lg:items-stretch lg:gap-2 lg:text-left">
          <AppMark className="lg:hidden" />

          <h1 className="text-title-lg lg:text-title">
            <span className="lg:hidden">{t('app.name')}</span>
            <span className="hidden lg:inline">{t('auth.title')}</span>
          </h1>

          <p className="text-body-lg text-muted-foreground">{t('auth.tagline')}</p>
        </div>

        <div className="mx-auto w-full space-y-3 lg:w-100 lg:pt-8">
          {loginError !== null && (
            <p
              role="alert"
              className="rounded-lg border border-warning-border bg-warning-soft px-3 py-2 text-sm text-warning-soft-foreground"
            >
              {loginError.message}
            </p>
          )}

          <GoogleSignInButton />
          <LegalLine />
        </div>
      </div>
    </main>
  );
};
