import { TriangleAlert } from '@/components/icons';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ErrorCodeChip } from '@/shared/components/ErrorCodeChip';
import { messageFor } from '@/shared/utils/errors';

interface ServerErrorAlertProps {
  title: string;
  error: unknown;
}

export const ServerErrorAlert = ({ title, error }: ServerErrorAlertProps) => {
  return (
    <Alert variant="destructive">
      <TriangleAlert aria-hidden />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>
        <p>
          {messageFor(error)} <ErrorCodeChip error={error} />
        </p>
      </AlertDescription>
    </Alert>
  );
};
