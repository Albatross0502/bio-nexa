import { useEffect, useState, useCallback } from 'react';
import {
  dismissBioInexaInstallPrompt,
  getPwaInstallSnapshot,
  type PwaInstallSnapshot,
  subscribePwaInstall,
  triggerBioInexaInstallPrompt,
} from '../services/pwa/installPromptManager';

export function usePWAInstall() {
  const [snapshot, setSnapshot] = useState<PwaInstallSnapshot>(() => getPwaInstallSnapshot());

  useEffect(() => {
    return subscribePwaInstall(setSnapshot);
  }, []);

  const install = useCallback(async () => {
    return triggerBioInexaInstallPrompt();
  }, []);

  const dismiss = useCallback(() => {
    dismissBioInexaInstallPrompt();
  }, []);

  return {
    ...snapshot,
    install,
    dismiss,
  };
}
