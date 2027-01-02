import { cn } from 'cn';
import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { useHasRole } from '@/modules/auth';
import { ROLE } from '@/modules/auth';
import { ROUTES } from '@/shared/constants';
import {
  type Breadcrumb as Crumb,
  useBreadcrumbs,
  useParentCrumb,
} from '@/shared/hooks/useBreadcrumbs';
import { useIsMobile } from '@/shared/hooks/useMobile';
import { usePageTitle } from '@/shared/hooks/usePageTitle';

import { AccountMenu } from './AccountMenu';
import { CrumbLabel } from './CrumbLabel';
import { HeaderMark } from './HeaderMark';
import { NavDrawer } from './NavDrawer';
import { PhoneBackBar } from './PhoneBackBar';
import { ThemeToggle } from './ThemeToggle';

const HEADER_CLASS = 'sticky top-0 z-30 border-b bg-background pt-[env(safe-area-inset-top)]';

// A section label such as "Admin console" names no page, so phones drop it (and the separator
// after it) to leave room for the crumbs that do: "Teams / Riverside Breakers".
const PHONE_HIDDEN = 'hidden sm:inline-flex';

const isContextOnly = (crumb: Crumb): boolean => {
  return crumb.to === undefined && crumb.pageName === undefined;
};

// The page and its parent: "Spring 2027 / Schedule".
const PHONE_CRUMB_COUNT = 2;

const HeaderBreadcrumbs = () => {
  const { t } = useTranslation();
  const crumbs = useBreadcrumbs();
  const phoneHidden = crumbs.map((crumb, index) => {
    const isSubpage = index === crumbs.length - 1 && crumbs.length > PHONE_CRUMB_COUNT;

    return !isSubpage && (isContextOnly(crumb) || index < crumbs.length - PHONE_CRUMB_COUNT);
  });

  return (
    <Breadcrumb aria-label={t('shell.breadcrumbs')} className="min-w-0 flex-1">
      <BreadcrumbList className="flex-nowrap">
        {crumbs.map((crumb, index) => (
          <Fragment key={crumb.to ?? crumb.label}>
            {index > 0 && (
              <BreadcrumbSeparator className={cn(phoneHidden[index - 1] && PHONE_HIDDEN)}>
                /
              </BreadcrumbSeparator>
            )}
            <BreadcrumbItem
              className={cn(
                'min-w-0',
                phoneHidden[index] && PHONE_HIDDEN,
                crumb.to !== undefined && 'shrink-0',
              )}
            >
              {index === crumbs.length - 1 && (
                <BreadcrumbPage className="truncate">
                  <CrumbLabel crumb={crumb} />
                </BreadcrumbPage>
              )}
              {index < crumbs.length - 1 && crumb.to !== undefined && (
                <BreadcrumbLink asChild>
                  <Link to={crumb.to}>
                    <CrumbLabel crumb={crumb} />
                  </Link>
                </BreadcrumbLink>
              )}
              {index < crumbs.length - 1 && crumb.to === undefined && (
                <span className="truncate">{crumb.label}</span>
              )}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
};

export const AppHeader = () => {
  const { t } = useTranslation();
  const hasSidebar = useHasRole([ROLE.SUPER_ADMIN]);
  const isMobile = useIsMobile();
  const title = usePageTitle();
  const parent = useParentCrumb();

  if (isMobile && parent) {
    return (
      <header className={HEADER_CLASS}>
        <PhoneBackBar title={title} parent={parent} />
      </header>
    );
  }

  return (
    <header className={HEADER_CLASS}>
      <div className="flex h-header items-center gap-3 px-4 lg:px-6">
        {hasSidebar ? (
          <>
            <NavDrawer />
            <HeaderBreadcrumbs />
          </>
        ) : (
          <>
            <Link to={ROUTES.HOME} aria-label={t('app.name')} className="shrink-0 rounded-lg">
              <HeaderMark />
            </Link>
            <span className="min-w-0 flex-1 truncate font-semibold">{t('app.name')}</span>
          </>
        )}

        <ThemeToggle />
        <AccountMenu />
      </div>
    </header>
  );
};
