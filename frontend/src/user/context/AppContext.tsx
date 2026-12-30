import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import Pusher from 'pusher-js';
import { INITIAL_MATCHES, INITIAL_NOTIFICATIONS } from '../data/cricketData';
import { pathToUserRoute, userRouteToPath, type UserRouteState } from '../routes';
import {
  LanguageCode,
  Match,
  MatchCentreTab,
  NotificationItem,
  ScreenId,
  UserPreferences,
} from '../types/cricket';

type RouteState = UserRouteState;

export interface PublicTournamentSummary {
  id: string;
  name: string;
  format: string;
  oversPerSide: number;
  status: string;
  dateRange: string;
  matchesPlayed: number;
  totalMatches: number;
}

export interface PublicTeamSummary {
  id: string;
  shortCode: string;
  name: string;
  captain: string;
  homeGround: string;
  tournamentId: string;
  tournamentName: string;
  groupName: string;
  squadCount: number;
  players?: {
    id: string;
    name: string;
    jersey: number;
    role: string;
    battingStyle: string;
    bowlingStyle: string;
    isCaptain?: boolean;
    isViceCaptain?: boolean;
    avatarUrl?: string;
  }[];
}

export interface PublicLeaderboards {
  orangeCap: { playerId: string; name: string; runs: number; balls: number; fours: number; sixes: number }[];
  purpleCap: { playerId: string; name: string; wickets: number; runs: number; oversBalls: number }[];
}

interface AppContextValue {
  route: RouteState;
  history: RouteState[];
  matches: Match[];
  liveTournaments: PublicTournamentSummary[];
  liveTeams: PublicTeamSummary[];
  liveLeaderboards: PublicLeaderboards;
  notifications: NotificationItem[];
  unreadCount: number;
  prefs: UserPreferences;
  navigate: (next: Partial<RouteState> & { screen: ScreenId }) => void;
  goBack: () => void;
  openMatch: (matchId: string, tab?: MatchCentreTab) => void;
  openTournament: (tournamentId: string) => void;
  openTeam: (teamId: string) => void;
  openPlayer: (playerId: string) => void;
  toggleDarkMode: () => void;
  setDarkMode: (enabled: boolean) => void;
  toggleFollowTeam: (teamId: string) => void;
  toggleFollowTournament: (tournamentId: string) => void;
  setFavourites: (teamIds: string[], tournamentIds: string[]) => void;
  updateNotificationPref: (key: keyof UserPreferences['notifications'], value: boolean) => void;
  setLanguage: (lang: LanguageCode) => void;
  signInWithPhone: (phone: string) => void;
  signOut: () => void;
  addRecentSearch: (term: string) => void;
  clearRecentSearches: () => void;
  markAllNotificationsRead: () => void;
  refreshMatches: () => Promise<void>;
}

const STORAGE_KEY = 'cricarena_prefs_v1';

const DEFAULT_PREFS: UserPreferences = {
  darkMode: false,
  followedTeamIds: ['rr', 'rs', 'ef'],
  followedTournamentIds: ['premier'],
  notifications: {
    matchStart: true,
    tossUpdates: true,
    wicketsMilestones: true,
    finalResults: true,
  },
  language: 'en',
  signedInPhone: null,
  recentSearches: ['Riverside Royals', 'Aarav Sharma', 'Premier Cup 2027'],
  readNotificationIds: [],
};

const DEFAULT_ROUTE: RouteState = {
  screen: 'matches',
  matchId: 'mk-vs-rr',
  matchTab: 'live',
  tournamentId: 'premier',
  teamId: 'rr',
  playerId: 'aarav-sharma',
};

function loadPrefs(): UserPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      ...DEFAULT_PREFS,
      ...parsed,
      notifications: {
        ...DEFAULT_PREFS.notifications,
        ...(parsed.notifications || {}),
      },
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [prefs, setPrefs] = useState<UserPreferences>(loadPrefs);
  const [route, setRoute] = useState<RouteState>(() =>
    pathToUserRoute(window.location.pathname, window.location.search),
  );
  const [history, setHistory] = useState<RouteState[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [liveTournaments, setLiveTournaments] = useState<PublicTournamentSummary[]>([]);
  const [liveTeams, setLiveTeams] = useState<PublicTeamSummary[]>([]);
  const [liveLeaderboards, setLiveLeaderboards] = useState<PublicLeaderboards>({
    orangeCap: [],
    purpleCap: [],
  });

  useEffect(() => {
    const handlePopState = () => {
      if (window.location.pathname.startsWith('/admin')) return;
      setRoute(pathToUserRoute(window.location.pathname, window.location.search));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors
    }

    if (!prefs.signedInPhone) return;
    const phone = prefs.signedInPhone;
    const timer = window.setTimeout(() => {
      fetch(`/api/user/${encodeURIComponent(phone)}/prefs`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(prefs),
      }).catch(() => {
        // Ignore network errors when backend is offline
      });
    }, 200);

    return () => window.clearTimeout(timer);
  }, [prefs]);

  useEffect(() => {
    if (!prefs.signedInPhone) return;
    let active = true;
    fetch(`/api/user/${encodeURIComponent(prefs.signedInPhone)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { user?: Partial<UserPreferences> } | null) => {
        if (!active || !data?.user) return;
        setPrefs((prev) => ({
          ...prev,
          ...data.user,
          notifications: {
            ...prev.notifications,
            ...(data.user?.notifications || {}),
          },
        }));
      })
      .catch(() => {
        // Ignore network errors when backend is offline
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const refreshDirectory = async () => {
      try {
        const [tRes, tmRes, lbRes] = await Promise.all([
          fetch('/api/public/tournaments'),
          fetch('/api/public/teams'),
          fetch('/api/public/leaderboards'),
        ]);
        if (!active) return;
        if (tRes.ok) {
          const td = (await tRes.json()) as { tournaments?: PublicTournamentSummary[] };
          if (Array.isArray(td.tournaments)) setLiveTournaments(td.tournaments);
        }
        if (tmRes.ok) {
          const tmd = (await tmRes.json()) as { teams?: PublicTeamSummary[] };
          if (Array.isArray(tmd.teams)) setLiveTeams(tmd.teams);
        }
        if (lbRes.ok) {
          const lbd = (await lbRes.json()) as Partial<PublicLeaderboards>;
          setLiveLeaderboards({
            orangeCap: Array.isArray(lbd.orangeCap) ? lbd.orangeCap : [],
            purpleCap: Array.isArray(lbd.purpleCap) ? lbd.purpleCap : [],
          });
        }
      } catch {
        // Backend offline
      }
    };

    const refreshLeaderboards = async () => {
      try {
        const lbRes = await fetch('/api/public/leaderboards');
        if (!active || !lbRes.ok) return;
        const lbd = (await lbRes.json()) as Partial<PublicLeaderboards>;
        setLiveLeaderboards({
          orangeCap: Array.isArray(lbd.orangeCap) ? lbd.orangeCap : [],
          purpleCap: Array.isArray(lbd.purpleCap) ? lbd.purpleCap : [],
        });
      } catch {
        // Ignore network errors
      }
    };

    const fetchPublicMatches = async () => {
      try {
        const res = await fetch('/api/public/matches');
        if (!res.ok) return;
        const data = (await res.json()) as { initialized?: boolean; matches?: Match[] };
        if (!active) return;
        if (data.initialized && Array.isArray(data.matches) && data.matches.length > 0) {
          setMatches(data.matches);
        } else {
          setMatches([]);
        }
      } catch {
        // Ignore network errors
      }
    };

    (async () => {
      await fetchPublicMatches();
      await refreshDirectory();
    })();

    const pusherKey = import.meta.env.VITE_PUSHER_KEY as string | undefined;
    const pusherCluster = (import.meta.env.VITE_PUSHER_CLUSTER as string | undefined) || 'ap2';

    if (pusherKey) {
      const pusher = new Pusher(pusherKey, { cluster: pusherCluster });
      const channel = pusher.subscribe('cricarena-live');

      channel.bind('match-updated', (payload: { match?: Match; matchId?: string; status?: string }) => {
        if (!active) return;
        if (payload?.match) {
          const updated = payload.match;
          setMatches((prev) =>
            prev.some((m) => m.id === updated.id) ? prev.map((m) => (m.id === updated.id ? updated : m)) : [updated, ...prev],
          );
          if (updated.status === 'completed') {
            void refreshLeaderboards();
          }
        } else {
          void fetchPublicMatches();
          if (payload?.status === 'completed') {
            void refreshLeaderboards();
          }
        }
      });

      const handleFocus = () => {
        if (document.visibilityState === 'visible') {
          void fetchPublicMatches();
        }
      };
      window.addEventListener('focus', handleFocus);

      return () => {
        active = false;
        window.removeEventListener('focus', handleFocus);
        channel.unbind_all();
        pusher.unsubscribe('cricarena-live');
        pusher.disconnect();
      };
    }

    // Fallback when Pusher is not configured: poll matches only while tab is visible
    const pollTimer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      void fetchPublicMatches();
    }, 15000);

    return () => {
      active = false;
      window.clearInterval(pollTimer);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (prefs.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [prefs.darkMode]);

  const navigate = (next: Partial<RouteState> & { screen: ScreenId }) => {
    setHistory((prev) => [...prev.slice(-15), route]);
    const merged: RouteState = {
      ...route,
      ...next,
    };
    setRoute(merged);
    const targetPath = userRouteToPath(merged);
    const currentPath = `${window.location.pathname}${window.location.search}`;
    if (currentPath !== targetPath && !window.location.pathname.startsWith('/admin')) {
      window.history.pushState({}, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const goBack = () => {
    if (history.length > 0) {
      const previous = history[history.length - 1];
      setHistory((prev) => prev.slice(0, -1));
      setRoute(previous);
      const targetPath = userRouteToPath(previous);
      const currentPath = `${window.location.pathname}${window.location.search}`;
      if (currentPath !== targetPath && !window.location.pathname.startsWith('/admin')) {
        window.history.pushState({}, '', targetPath);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    } else {
      navigate({ screen: 'matches' });
    }
  };

  const openMatch = (matchId: string, tab: MatchCentreTab = 'live') => {
    const found = matches.find((m) => m.id === matchId);
    const defaultTab: MatchCentreTab =
      found?.status === 'completed' ? (tab === 'live' ? 'info' : tab) : found?.status === 'upcoming' ? 'info' : tab;
    navigate({ screen: 'match-centre', matchId, matchTab: defaultTab });
  };

  const openTournament = (tournamentId: string) => {
    navigate({ screen: 'tournament-detail', tournamentId });
  };

  const openTeam = (teamId: string) => {
    navigate({ screen: 'team-detail', teamId });
  };

  const openPlayer = (playerId: string) => {
    navigate({ screen: 'player-detail', playerId });
  };

  const toggleDarkMode = () => {
    setPrefs((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  };

  const setDarkMode = (enabled: boolean) => {
    setPrefs((prev) => ({ ...prev, darkMode: enabled }));
  };

  const toggleFollowTeam = (teamId: string) => {
    setPrefs((prev) => {
      const exists = prev.followedTeamIds.includes(teamId);
      const followedTeamIds = exists
        ? prev.followedTeamIds.filter((id) => id !== teamId)
        : [...prev.followedTeamIds, teamId];
      return { ...prev, followedTeamIds };
    });
  };

  const toggleFollowTournament = (tournamentId: string) => {
    setPrefs((prev) => {
      const exists = prev.followedTournamentIds.includes(tournamentId);
      const followedTournamentIds = exists
        ? prev.followedTournamentIds.filter((id) => id !== tournamentId)
        : [...prev.followedTournamentIds, tournamentId];
      return { ...prev, followedTournamentIds };
    });
  };

  const setFavourites = (teamIds: string[], tournamentIds: string[]) => {
    setPrefs((prev) => ({
      ...prev,
      followedTeamIds: teamIds,
      followedTournamentIds: tournamentIds,
    }));
  };

  const updateNotificationPref = (key: keyof UserPreferences['notifications'], value: boolean) => {
    setPrefs((prev) => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: value,
      },
    }));
  };

  const setLanguage = (language: LanguageCode) => {
    setPrefs((prev) => ({ ...prev, language }));
  };

  const signInWithPhone = (phone: string) => {
    setPrefs((prev) => ({ ...prev, signedInPhone: phone }));
    fetch('/api/user/signin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, prefs }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { user?: Partial<UserPreferences> } | null) => {
        if (!data?.user) return;
        setPrefs((prev) => ({
          ...prev,
          ...data.user,
          signedInPhone: phone,
          notifications: {
            ...prev.notifications,
            ...(data.user?.notifications || {}),
          },
        }));
      })
      .catch(() => {
        // Ignore network errors when backend is offline
      });
  };

  const signOut = () => {
    setPrefs((prev) => ({ ...prev, signedInPhone: null }));
  };

  const addRecentSearch = (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    setPrefs((prev) => ({
      ...prev,
      recentSearches: [trimmed, ...prev.recentSearches.filter((t) => t !== trimmed)].slice(0, 6),
    }));
  };

  const clearRecentSearches = () => {
    setPrefs((prev) => ({ ...prev, recentSearches: [] }));
  };

  const notifications = useMemo(() => {
    if (matches.length === 0) return [];
    return INITIAL_NOTIFICATIONS.map((n) => ({
      ...n,
      unread: n.unread && !prefs.readNotificationIds.includes(n.id),
    }));
  }, [matches.length, prefs.readNotificationIds]);

  const unreadCount = useMemo(() => notifications.filter((n) => n.unread).length, [notifications]);

  const markAllNotificationsRead = () => {
    setPrefs((prev) => ({
      ...prev,
      readNotificationIds: INITIAL_NOTIFICATIONS.map((n) => n.id),
    }));
  };

  const refreshMatches = async () => {
    try {
      const [mRes, tRes, tmRes, lbRes] = await Promise.all([
        fetch('/api/public/matches'),
        fetch('/api/public/tournaments'),
        fetch('/api/public/teams'),
        fetch('/api/public/leaderboards'),
      ]);
      if (mRes.ok) {
        const md = (await mRes.json()) as { initialized?: boolean; matches?: Match[] };
        if (Array.isArray(md.matches)) {
          setMatches(md.matches);
        }
      }
      if (tRes.ok) {
        const td = (await tRes.json()) as { tournaments?: PublicTournamentSummary[] };
        if (Array.isArray(td.tournaments)) setLiveTournaments(td.tournaments);
      }
      if (tmRes.ok) {
        const tmd = (await tmRes.json()) as { teams?: PublicTeamSummary[] };
        if (Array.isArray(tmd.teams)) setLiveTeams(tmd.teams);
      }
      if (lbRes.ok) {
        const lbd = (await lbRes.json()) as Partial<PublicLeaderboards>;
        setLiveLeaderboards({
          orangeCap: Array.isArray(lbd.orangeCap) ? lbd.orangeCap : [],
          purpleCap: Array.isArray(lbd.purpleCap) ? lbd.purpleCap : [],
        });
      }
    } catch {
      // Ignore network errors
    }
  };

  return (
    <AppContext.Provider
      value={{
        route,
        history,
        matches,
        liveTournaments,
        liveTeams,
        liveLeaderboards,
        notifications,
        unreadCount,
        prefs,
        navigate,
        goBack,
        openMatch,
        openTournament,
        openTeam,
        openPlayer,
        toggleDarkMode,
        setDarkMode,
        toggleFollowTeam,
        toggleFollowTournament,
        setFavourites,
        updateNotificationPref,
        setLanguage,
        signInWithPhone,
        signOut,
        addRecentSearch,
        clearRecentSearches,
        markAllNotificationsRead,
        refreshMatches,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
