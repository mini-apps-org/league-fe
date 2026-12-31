import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import { ArrowLeft } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/shared/constants';

interface LegalPageLayoutProps {
  title: string;
  body: string;
}

// Outside the auth gate: both pages are linked from the signed-out login screen.
export const LegalPageLayout = ({ title, body }: LegalPageLayoutProps) => {
  const { t } = useTranslation();

  return (
    <main className="mx-auto min-h-dvh w-full max-w-2xl space-y-4 p-6">
      <Button asChild variant="ghost" className="-ml-2">
        <Link to={ROUTES.LOGIN}>
          <ArrowLeft className="size-5" aria-hidden />
          {t('common.back')}
        </Link>
      </Button>

      <h1 className="text-title-sm">{title}</h1>
      <p className="text-foreground">{body}</p>
    </main>
  );
};
