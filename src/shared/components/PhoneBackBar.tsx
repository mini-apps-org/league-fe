import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import { ChevronLeft } from '@/components/icons';
import { Button } from '@/components/ui/button';
import type { ParentCrumb } from '@/shared/hooks/useBreadcrumbs';

import { CrumbLabel } from './CrumbLabel';

interface PhoneBackBarProps {
  title: string;
  parent: ParentCrumb;
}

export const PhoneBackBar = ({ title, parent }: PhoneBackBarProps) => {
  const { t } = useTranslation();

  return (
    <div className="flex h-header items-center gap-1 pr-4 pl-1">
      <Button asChild variant="ghost" size="icon" className="size-touch">
        <Link to={parent.to} aria-label={t('common.back')}>
          <ChevronLeft className="size-6" aria-hidden />
        </Link>
      </Button>
      <div className="flex min-w-0 flex-col">
        <h1 className="truncate text-body-lg leading-tight font-semibold">{title}</h1>
        <span className="truncate text-xs text-muted-foreground">
          <CrumbLabel crumb={parent} />
        </span>
      </div>
    </div>
  );
};
