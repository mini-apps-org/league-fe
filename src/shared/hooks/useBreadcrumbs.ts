import type { ComponentType } from 'react';
import { useTranslation } from 'react-i18next';
import type { Params } from 'react-router';
import { generatePath, matchPath, useLocation, useMatches } from 'react-router';

import { NAV_SECTIONS, type NavItem } from '@/shared/constants';

import { isRouteHandle, type PageNameProps, usePageTitle } from './usePageTitle';

export interface Breadcrumb {
  label: string;
  to?: string;
  pageName?: { PageName: ComponentType<PageNameProps>; params: Params };
}

export type ParentCrumb = Breadcrumb & { to: string };

// The page one level up, for a route whose handle names one.
export const useParentCrumb = (): ParentCrumb | undefined => {
  const { t } = useTranslation();
  const match = useMatches()
    .filter((candidate) => isRouteHandle(candidate.handle))
    .at(-1);

  if (!match || !isRouteHandle(match.handle) || !match.handle.parent) {
    return undefined;
  }

  const { titleKey, PageName, path } = match.handle.parent;

  return {
    label: t(titleKey),
    to: generatePath(path, match.params),
    pageName: { PageName, params: match.params },
  };
};

export const useBreadcrumbs = (): Breadcrumb[] => {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const pageTitle = usePageTitle();
  const parentCrumb = useParentCrumb();
  const pageMatch = useMatches()
    .filter((match) => isRouteHandle(match.handle))
    .at(-1);
  const pageCrumb: Breadcrumb = { label: pageTitle };

  if (pageMatch !== undefined && isRouteHandle(pageMatch.handle) && pageMatch.handle.PageName) {
    pageCrumb.pageName = { PageName: pageMatch.handle.PageName, params: pageMatch.params };
  }

  const parentCrumbs: Breadcrumb[] = parentCrumb ? [parentCrumb] : [];

  const isActiveItem = (candidate: NavItem): boolean => {
    return matchPath({ path: candidate.to, end: candidate.end ?? false }, pathname) !== null;
  };
  const section = NAV_SECTIONS.find((candidate) => candidate.items.some(isActiveItem));
  const item = section?.items.find(isActiveItem);

  if (!section || !item) {
    return [...parentCrumbs, pageCrumb];
  }

  const isNavPage = matchPath({ path: item.to, end: true }, pathname) !== null;
  const crumbs: Breadcrumb[] = [{ label: t(section.labelKey) }];

  if (!isNavPage) {
    crumbs.push({ label: t(item.labelKey), to: item.to });
  }
  crumbs.push(...parentCrumbs, pageCrumb);

  return crumbs;
};
