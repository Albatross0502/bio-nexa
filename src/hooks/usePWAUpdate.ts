import { useEffect, useState, useCallback } from 'react';
import {
  applyPendingPwaUpdate,
  checkForPwaUpdate,
  dismissPwaUpdatePrompt,
  type PwaUpdateState,
  subscribePwaUpdateState,
} from '../services/pwa/registerServiceWorker';

export function usePWAUpdate() {
  const [state, setState] = useState<PwaUpdateState>({
    needRefresh: false,
    offlineReady: false,
    isUpdating: false,
    registration: null,
  });

  useEffect(() => {
    return subscribePwaUpdateState(setState);
  }, []);

  const updateNow = useCallback(async () => {
    await applyPendingPwaUpdate();
  }, []);

  const dismiss = useCallback(() => {
    dismissPwaUpdatePrompt();
  }, []);

  const checkNow = useCallback(async () => {
    await checkForPwaUpdate();
  }, []);

  return {
    needRefresh: state.needRefresh,
    offlineReady: state.offlineReady,
    isUpdating: state.isUpdating,
    updateNow,
    dismiss,
    checkNow,
  };
}
