import { useSearchParams } from 'react-router';

import type { LoginErrorReason } from '@/shared/types/errors';
import { loginErrorMessage, parseLoginErrorReason } from '@/shared/utils/errors';

interface LoginError {
  reason: LoginErrorReason;
  message: string;
}

export const useLoginError = (): LoginError | null => {
  const [params] = useSearchParams();
  const reason = parseLoginErrorReason(params.get('error'));

  if (reason === null) {
    return null;
  }

  return { reason, message: loginErrorMessage(reason) };
};
