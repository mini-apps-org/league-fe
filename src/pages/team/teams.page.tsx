import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';

import { Plus, Shield } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { useHasPermission } from '@/modules/auth';
import { TeamCreateDrawer, TeamsList } from '@/modules/team';
import { PageTitle } from '@/shared/components/PageTitle';

export const TeamsPage = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const canCreate = useHasPermission('team.create');
  const [isCreating, setIsCreating] = useState(false);

  const openCreate = (): void => {
    setIsCreating(true);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <PageTitle>{t('admin.teamsTitle')}</PageTitle>
          <p className="text-sm text-muted-foreground">{t('teams.list.subtitle')}</p>
        </div>
        {canCreate && (
          <Button onClick={openCreate}>
            <Plus aria-hidden />
            {t('teams.create.open')}
          </Button>
        )}
      </div>

      <TeamsList
        empty={{
          icon: Shield,
          title: t('teams.list.emptyTitle'),
          body: t('teams.list.emptyBody'),
          action: canCreate ? (
            <Button onClick={openCreate}>{t('teams.create.open')}</Button>
          ) : undefined,
        }}
      />

      {isCreating && (
        <TeamCreateDrawer
          defaultDivisionId={searchParams.get('division_id') ?? ''}
          onClose={() => {
            setIsCreating(false);
          }}
        />
      )}
    </div>
  );
};
