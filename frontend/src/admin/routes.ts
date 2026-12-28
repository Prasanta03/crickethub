import type { RouteView, TournamentTab } from './types';

const VALID_TABS: TournamentTab[] = ['overview', 'teams', 'schedule', 'live-scoring', 'points', 'stats', 'settings'];

export function routeToPath(route: RouteView): string {
  switch (route.page) {
    case 'login':
      return '/admin/login';
    case 'dashboard':
      return '/admin/dashboard';
    case 'tournaments':
      return '/admin/tournaments';
    case 'tournament-detail': {
      const base = `/admin/tournaments/${encodeURIComponent(route.tournamentId)}`;
      return route.tab ? `${base}?tab=${encodeURIComponent(route.tab)}` : base;
    }
    case 'teams':
      return '/admin/teams';
    case 'team-squad':
      return `/admin/teams/${encodeURIComponent(route.teamId)}`;
    case 'players':
      return '/admin/players';
    case 'schedule-config':
      return `/admin/schedule/${encodeURIComponent(route.tournamentId)}`;
    case 'schedule-editor':
      return `/admin/schedule/${encodeURIComponent(route.tournamentId)}/editor`;
    case 'match-setup':
      return `/admin/matches/${encodeURIComponent(route.matchId)}/setup`;
    case 'live-scoring':
      return `/admin/matches/${encodeURIComponent(route.matchId)}/scoring`;
    case 'innings-break':
      return `/admin/matches/${encodeURIComponent(route.matchId)}/innings-break`;
    case 'match-result':
      return `/admin/matches/${encodeURIComponent(route.matchId)}/result`;
    case 'users':
      return '/admin/users';
    case 'settings':
      return '/admin/settings';
  }
}

export function pathToRoute(
  pathname: string = window.location.pathname,
  search: string = window.location.search,
  isAuthenticated = true,
): RouteView {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const sub = clean.startsWith('/admin') ? clean.slice('/admin'.length) : '';
  const segments = sub.split('/').filter(Boolean).map(decodeURIComponent);

  if (!isAuthenticated) {
    return { page: 'login' };
  }

  if (segments.length === 0 || segments[0] === 'dashboard') {
    return { page: 'dashboard' };
  }

  if (segments[0] === 'login') {
    return { page: 'login' };
  }

  if (segments[0] === 'tournaments') {
    if (segments[1]) {
      const params = new URLSearchParams(search);
      const rawTab = params.get('tab') as TournamentTab | null;
      const tab = rawTab && VALID_TABS.includes(rawTab) ? rawTab : undefined;
      return { page: 'tournament-detail', tournamentId: segments[1], tab };
    }
    return { page: 'tournaments' };
  }

  if (segments[0] === 'teams') {
    if (segments[1]) {
      return { page: 'team-squad', teamId: segments[1] };
    }
    return { page: 'teams' };
  }

  if (segments[0] === 'players') {
    return { page: 'players' };
  }

  if (segments[0] === 'schedule' && segments[1]) {
    if (segments[2] === 'editor') {
      return { page: 'schedule-editor', tournamentId: segments[1] };
    }
    return { page: 'schedule-config', tournamentId: segments[1] };
  }

  if (segments[0] === 'matches' && segments[1]) {
    if (segments[2] === 'setup') return { page: 'match-setup', matchId: segments[1] };
    if (segments[2] === 'scoring') return { page: 'live-scoring', matchId: segments[1] };
    if (segments[2] === 'innings-break') return { page: 'innings-break', matchId: segments[1] };
    if (segments[2] === 'result') return { page: 'match-result', matchId: segments[1] };
  }

  if (segments[0] === 'users') {
    return { page: 'users' };
  }

  if (segments[0] === 'settings') {
    return { page: 'settings' };
  }

  return { page: 'dashboard' };
}
