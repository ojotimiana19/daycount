import { useCallback, useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface PWAPlatformInfo {
  isIOS: boolean;
  isIOSSafari: boolean;
  isAndroid: boolean;
  isInAppBrowser: boolean;
}

let cachedDeferredPrompt: BeforeInstallPromptEvent | null = null;
const promptListeners = new Set<
  (prompt: BeforeInstallPromptEvent | null) => void
>();
const installedListeners = new Set<(installed: boolean) => void>();

function notifyPromptListeners(prompt: BeforeInstallPromptEvent | null) {
  cachedDeferredPrompt = prompt;
  promptListeners.forEach((listener) => listener(prompt));
}

function notifyInstalledListeners(installed: boolean) {
  installedListeners.forEach((listener) => listener(installed));
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    notifyPromptListeners(e as BeforeInstallPromptEvent);
  });

  window.addEventListener('appinstalled', () => {
    notifyPromptListeners(null);
    notifyInstalledListeners(true);
  });
}

function detectPlatform(): PWAPlatformInfo {
  if (typeof window === 'undefined') {
    return {
      isIOS: false,
      isIOSSafari: false,
      isAndroid: false,
      isInAppBrowser: false,
    };
  }

  const ua = window.navigator.userAgent.toLowerCase();
  const isIPadOS =
    window.navigator.platform === 'MacIntel' &&
    window.navigator.maxTouchPoints > 1;
  const isIOS = /iphone|ipad|ipod/.test(ua) || isIPadOS;
  const isAndroid = /android/.test(ua);
  const isIOSSafari =
    isIOS &&
    /safari/.test(ua) &&
    !/crios|fxios|edgios|opios|duckduckgo/.test(ua);
  const isInAppBrowser =
    /fban|fbav|instagram|line|micromessenger|twitter|snapchat|whatsapp/.test(
      ua
    ) || (isAndroid && /\bwv\b/.test(ua));

  return {
    isIOS,
    isIOSSafari,
    isAndroid,
    isInAppBrowser,
  };
}

function checkIsStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone ===
      true
  );
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(() => cachedDeferredPrompt);
  const [isInstalled, setIsInstalled] = useState<boolean>(() =>
    checkIsStandalone()
  );
  const [platform] = useState<PWAPlatformInfo>(() => detectPlatform());

  useEffect(() => {
    setDeferredPrompt(cachedDeferredPrompt);
    setIsInstalled(checkIsStandalone());

    const handlePromptChange = (prompt: BeforeInstallPromptEvent | null) => {
      setDeferredPrompt(prompt);
    };
    const handleInstalledChange = (installed: boolean) => {
      setIsInstalled(installed);
    };

    promptListeners.add(handlePromptChange);
    installedListeners.add(handleInstalledChange);

    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const handleDisplayModeChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setIsInstalled(true);
        notifyPromptListeners(null);
      }
    };

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleDisplayModeChange);
    }

    return () => {
      promptListeners.delete(handlePromptChange);
      installedListeners.delete(handleInstalledChange);
      if (typeof mediaQuery.removeEventListener === 'function') {
        mediaQuery.removeEventListener('change', handleDisplayModeChange);
      }
    };
  }, []);

  const install = useCallback(async () => {
    const promptEvent = deferredPrompt ?? cachedDeferredPrompt;
    if (!promptEvent) return false;

    try {
      await promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      notifyPromptListeners(null);
      if (outcome === 'accepted') {
        notifyInstalledListeners(true);
        return true;
      }
      return false;
    } catch {
      notifyPromptListeners(null);
      return false;
    }
  }, [deferredPrompt]);

  const isInstallable = Boolean(deferredPrompt);
  const canShowInstall =
    !isInstalled && (isInstallable || platform.isIOS || platform.isAndroid);

  return {
    isInstallable,
    isInstalled,
    isIOS: platform.isIOS,
    isIOSSafari: platform.isIOSSafari,
    isAndroid: platform.isAndroid,
    isInAppBrowser: platform.isInAppBrowser,
    canShowInstall,
    install,
  };
}
