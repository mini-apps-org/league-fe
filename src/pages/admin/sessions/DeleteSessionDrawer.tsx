import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { DrawerClose, DrawerFooter } from '@/components/ui/drawer';
import { useDeleteSession } from '@/hooks/useSessionMutations';
import { LoaderCircle, TriangleAlert } from '@/lib/icons';
import type { LeagueSession } from '@/types/league';

import { ResponsiveDrawer } from './ResponsiveDrawer';
import { ServerErrorAlert } from './ServerErrorAlert';

interface DeleteSessionBodyProps {
  session: LeagueSession;
  onDeleted: () => void;
}

// Mounted inside the drawer's content, so an earlier error resets on every open.
const DeleteSessionBody = ({ session, onDeleted }: DeleteSessionBodyProps) => {
  const { t } = useTranslation();
  const deleteSession = useDeleteSession();

  const handleDelete = (): void => {
    deleteSession.mutate(session.id, {
      onSuccess: () => {
        toast.success(t('admin.sessions.toast.deleted', { name: session.name }));
        onDeleted();
      },
    });
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-5">
        {deleteSession.error !== null && (
          <ServerErrorAlert
            title={t('admin.sessions.deleteConfirm.failed')}
            error={deleteSession.error}
          />
        )}

        {session.isActive && (
          <Alert className="border-highlight/55 bg-highlight-soft">
            <TriangleAlert className="text-highlight-foreground" aria-hidden />
            <AlertTitle>{t('admin.sessions.deleteConfirm.activeTitle')}</AlertTitle>
            <AlertDescription>{t('admin.sessions.deleteConfirm.activeBody')}</AlertDescription>
          </Alert>
        )}

        <div className="flex flex-col gap-1 rounded-lg bg-muted p-3.5">
          <p className="font-semibold">{t('admin.sessions.deleteConfirm.keptTitle')}</p>
          <ul className="tabular list-disc pl-4.5 text-muted-foreground">
            <li>{t('admin.sessions.deleteConfirm.keptTeams')}</li>
            <li>{t('admin.sessions.deleteConfirm.keptWeeks', { count: session.weekCount })}</li>
            <li>{t('admin.sessions.deleteConfirm.keptResults')}</li>
          </ul>
        </div>
      </div>

      <DrawerFooter className="flex-row justify-end border-t">
        <DrawerClose asChild>
          <Button type="button" variant="outline" disabled={deleteSession.isPending}>
            {t('common.cancel')}
          </Button>
        </DrawerClose>
        <Button
          type="button"
          variant="destructive"
          disabled={deleteSession.isPending}
          onClick={handleDelete}
        >
          {deleteSession.isPending && <LoaderCircle className="animate-spin" aria-hidden />}
          {deleteSession.isPending
            ? t('admin.sessions.deleteConfirm.deleting')
            : t('admin.sessions.deleteConfirm.confirm')}
        </Button>
      </DrawerFooter>
    </div>
  );
};

interface DeleteSessionDrawerProps {
  open: boolean;
  // Kept after close, so the title doesn't empty while the drawer animates out.
  session: LeagueSession | null;
  onOpenChange: (open: boolean) => void;
  onDeleted: () => void;
}

export const DeleteSessionDrawer = ({
  open,
  session,
  onOpenChange,
  onDeleted,
}: DeleteSessionDrawerProps) => {
  const { t } = useTranslation();

  return (
    <ResponsiveDrawer
      open={open}
      onOpenChange={onOpenChange}
      title={t('admin.sessions.deleteConfirm.title', { name: session?.name ?? '' })}
      description={t('admin.sessions.deleteConfirm.subtitle')}
    >
      {session && (
        <DeleteSessionBody
          session={session}
          onDeleted={() => {
            onOpenChange(false);
            onDeleted();
          }}
        />
      )}
    </ResponsiveDrawer>
  );
};
