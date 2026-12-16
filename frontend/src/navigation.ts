export type AppMode = 'user' | 'admin';

export const APP_MODE_EVENT = 'cricarena:mode-change';

export function getAppModeFromPath(pathname: string = window.location.pathname): AppMode {
  return pathname.startsWith('/admin') ? 'admin' : 'user';
}

export function navigateAppMode(mode: AppMode): void {
  const targetPath = mode === 'admin' ? '/admin' : '/';
  if (window.location.pathname !== targetPath) {
    window.history.pushState({}, '', targetPath);
  }
  window.dispatchEvent(new CustomEvent<AppMode>(APP_MODE_EVENT, { detail: mode }));
  window.scrollTo({ top: 0 });
}
