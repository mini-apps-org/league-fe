import type { Breadcrumb } from '@/shared/hooks/useBreadcrumbs';

interface CrumbLabelProps {
  crumb: Breadcrumb;
}

export const CrumbLabel = ({ crumb }: CrumbLabelProps) => {
  if (crumb.pageName === undefined) {
    return crumb.label;
  }

  const { PageName, params } = crumb.pageName;

  return <PageName params={params} fallback={crumb.label} />;
};
