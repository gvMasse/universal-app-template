import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { i18n } from '../translations';
import { getErrorMessageKey, shouldToastRefreshError } from '../utils/error-message';
import { getErrorKind } from '../utils/trpc-error';
import { showToast } from './toast';

function toastRefreshError(error: unknown, hasData: boolean) {
  if (!shouldToastRefreshError(getErrorKind(error), hasData)) return;
  showToast({ tone: 'warning', message: i18n.t('errors.refresh') });
}

function toastMutationError(error: unknown) {
  showToast({ tone: 'error', message: i18n.t(getErrorMessageKey(getErrorKind(error))) });
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => toastRefreshError(error, query.state.data !== undefined)
  }),
  mutationCache: new MutationCache({ onError: toastMutationError }),
  defaultOptions: { queries: { staleTime: 30_000 } }
});
