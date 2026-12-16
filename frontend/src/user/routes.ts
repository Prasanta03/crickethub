import type { MatchCentreTab, ScreenId } from './types/cricket';

export interface UserRouteState {
  screen: ScreenId;
  matchId: string;
  matchTab: MatchCentreTab;
  tournamentId: string;
  teamId: string;
  playerId: string;
}

export const DEFAULT_USER_ROUTE: UserRouteState = {
  screen: 'matches',
  matchId: 'mk-vs-rr',
  matchTab: 'live',
  tournamentId: 'premier',
  teamId: 'rr',
  playerId: 'aarav-sharma',
};

const VALID_MATCH_TABS: MatchCentreTab[] = ['live', 'scorecard', 'commentary', 'info', 'squads'];

export function userRouteToPath(route: UserRouteState): string {
  switch (route.screen) {
    case 'splash':
      return '/splash';
    case 'onboarding':
      return '/onboarding';
    case 'signin':
      return '/signin';
    case 'home':
      return '/home';
    case 'matches':
      return '/matches';
    case 'match-centre': {
      const base = `/matches/${encodeURIComponent(route.matchId)}`;
      return route.matchTab && route.matchTab !== 'live'
        ? `${base}?tab=${encodeURIComponent(route.matchTab)}`
        : base;
    }
    case 'tournaments':
      return '/tournaments';
    case 'tournament-detail':
      return `/tournaments/${encodeURIComponent(route.tournamentId)}`;
    case 'teams':
      return '/teams';
    case 'team-detail':
      return `/teams/${encodeURIComponent(route.teamId)}`;
    case 'player-detail':
      return `/players/${encodeURIComponent(route.playerId)}`;
    case 'stats':
      return '/stats';
    case 'search':
      return '/search';
    case 'notifications':
      return '/notifications';
    case 'settings':
      return '/settings';
    default:
      return '/matches';
  }
}

export function pathToUserRoute(
  pathname: string = window.location.pathname,
  search: string = window.location.search,
): UserRouteState {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean.startsWith('/admin')) {
    return DEFAULT_USER_ROUTE;
  }

  const segments = clean.split('/').filter(Boolean).map(decodeURIComponent);
  if (segments.length === 0 || (segments[0] === 'matches' && !segments[1])) {
    return { ...DEFAULT_USER_ROUTE, screen: 'matches' };
  }

  if (segments[0] === 'matches' && segments[1]) {
    const params = new URLSearchParams(search);
    const rawTab = params.get('tab') as MatchCentreTab | null;
    const matchTab = rawTab && VALID_MATCH_TABS.includes(rawTab) ? rawTab : 'live';
    return { ...DEFAULT_USER_ROUTE, screen: 'match-centre', matchId: segments[1], matchTab };
  }

  if (segments[0] === 'tournaments') {
    if (segments[1]) {
      return { ...DEFAULT_USER_ROUTE, screen: 'tournament-detail', tournamentId: segments[1] };
    }
    return { ...DEFAULT_USER_ROUTE, screen: 'tournaments' };
  }

  if (segments[0] === 'teams') {
    if (segments[1]) {
      return { ...DEFAULT_USER_ROUTE, screen: 'team-detail', teamId: segments[1] };
    }
    return { ...DEFAULT_USER_ROUTE, screen: 'teams' };
  }

  if (segments[0] === 'players' && segments[1]) {
    return { ...DEFAULT_USER_ROUTE, screen: 'player-detail', playerId: segments[1] };
  }

  const simpleMap: Record<string, ScreenId> = {
    splash: 'splash',
    onboarding: 'onboarding',
    signin: 'signin',
    home: 'home',
    stats: 'stats',
    search: 'search',
    notifications: 'notifications',
    settings: 'settings',
  };

  const matched = simpleMap[segments[0]];
  if (matched) {
    return { ...DEFAULT_USER_ROUTE, screen: matched };
  }

  return DEFAULT_USER_ROUTE;
}
