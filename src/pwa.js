/* ==========================================================================
   Cross-Platform PWA, Install Prompt, Offline Service Worker & Share Helper
   Supports: Web, macOS, Windows, Linux, iOS (iPhone/iPad), and Android
   ========================================================================== */

let deferredPrompt = null;
const listeners = new Set();

export function detectPlatform() {
  const ua = navigator.userAgent || '';
  const platform = navigator.platform || '';
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true ||
    document.documentElement.classList.contains('is-electron');

  const isElectron = /Electron/i.test(ua);
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const isMac = !isIOS && /Mac/i.test(platform || ua);
  const isWindows = /Win/i.test(platform || ua);
  const isLinux = !isAndroid && /Linux/i.test(platform || ua);
  const isSafari = /Safari/i.test(ua) && !/Chrome|Chromium|Edg|OPR|Firefox/i.test(ua);

  let label = 'Web';
  if (isIOS) label = 'iPhone / iPad';
  else if (isAndroid) label = 'Android';
  else if (isMac) label = 'macOS';
  else if (isWindows) label = 'Windows';
  else if (isLinux) label = 'Linux';

  return {
    isStandalone,
    isElectron,
    isIOS,
    isAndroid,
    isMac,
    isWindows,
    isLinux,
    isSafari,
    label,
  };
}

export function canTriggerNativeInstall() {
  return !!deferredPrompt;
}

export function onInstallStateChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function notify() {
  listeners.forEach((fn) => fn({ canInstall: !!deferredPrompt }));
}

export async function triggerNativeInstall() {
  if (!deferredPrompt) return { outcome: 'manual' };
  deferredPrompt.prompt();
  const choice = await deferredPrompt.userChoice;
  if (choice && choice.outcome === 'accepted') {
    deferredPrompt = null;
    notify();
  }
  return choice || { outcome: 'dismissed' };
}

export async function shareAppLink() {
  const shareData = {
    title: 'Fusion — Sales CRM & Admin Dashboard',
    text: 'Check out the interactive Fusion CRM & Admin Dashboard (works on Web, Desktop & Mobile):',
    url: window.location.href,
  };
  if (navigator.share) {
    try {
      await navigator.share(shareData);
      return 'shared';
    } catch {
      return 'cancelled';
    }
  }
  try {
    await navigator.clipboard.writeText(window.location.href);
    return 'copied';
  } catch {
    return 'copied';
  }
}

export function initPWA() {
  const info = detectPlatform();
  if (info.isElectron) document.documentElement.classList.add('is-electron');
  if (info.isMac) document.documentElement.classList.add('is-macos');

  // Capture native install prompt on Chrome/Edge (macOS, Windows, Linux, Android)
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    notify();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    notify();
  });

  // Register offline-first Service Worker when served over HTTP(S)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        // Silent fallback if browser blocks SW in restricted preview
      });
    });
  }
}
