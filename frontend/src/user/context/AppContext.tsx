import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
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
  simulateNextBall: (matchId: string) => void;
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

    (async () => {
      try {
        const res = await fetch('/api/public/matches');
        if (!res.ok) throw new Error('Failed to load public matches');
        const data = (await res.json()) as { initialized: boolean; matches: Match[] };
        if (!active) return;
        if (data.initialized && data.matches.length > 0) {
          setMatches(data.matches);
        } else {
          setMatches([]);
        }
      } catch {
        // Backend offline: continue using local INITIAL_MATCHES
      }
      await refreshDirectory();
    })();

    let eventSource: EventSource | null = null;
    try {
      eventSource = new EventSource('/api/stream');
      eventSource.addEventListener('public:matches', (event) => {
        try {
          const updated = JSON.parse((event as MessageEvent).data) as Match[];
          if (Array.isArray(updated) && updated.length > 0) {
            setMatches(updated);
          }
          void refreshDirectory();
        } catch {
          // Ignore malformed SSE payload
        }
      });
    } catch {
      // Ignore SSE errors when offline
    }

    const pollTimer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      fetch('/api/public/matches')
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { initialized?: boolean; matches?: Match[] } | null) => {
          if (active && data?.initialized && Array.isArray(data.matches) && data.matches.length > 0) {
            setMatches(data.matches);
          }
        })
        .catch(() => {
          // Ignore transient polling errors
        });
      void refreshDirectory();
    }, 5000);

    return () => {
      active = false;
      window.clearInterval(pollTimer);
      eventSource?.close();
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

  const simulateNextBall = (matchId: string) => {
    setMatches((prev) => {
      const next = prev.map((m) => {
        if (m.id !== matchId || m.status !== 'live' || !m.teamBScore || !m.teamBOvers) return m;
        const [runsStr, wktsStr] = m.teamBScore.split('/');
        const currentRuns = parseInt(runsStr, 10) || 0;
        const currentWkts = parseInt(wktsStr, 10) || 0;
        const [ovWholeStr, ovBallStr] = m.teamBOvers.split('.');
        let ovWhole = parseInt(ovWholeStr, 10) || 0;
        let ovBall = parseInt(ovBallStr, 10) || 0;

        if (ovWhole >= 20 || currentWkts >= 10) return m;

        const outcomes: { runs: number; label: string; kind: 'dot' | 'run' | 'boundary'; comment: string; prefix?: string }[] = [
          { runs: 1, label: '1', kind: 'run', comment: 'Driven firmly into the gap at long-on for a brisk single.' },
          { runs: 4, label: '4', kind: 'boundary', prefix: 'FOUR!', comment: 'Timed exquisitely past backward point, racing to the fence!' },
          { runs: 0, label: '0', kind: 'dot', comment: 'Sharp yorker on middle stump, dug out back to the bowler.' },
          { runs: 2, label: '2', kind: 'run', comment: 'Tucked away behind square leg, good hustle for two runs.' },
          { runs: 6, label: '6', kind: 'boundary', prefix: 'SIX!', comment: 'High and handsome over deep extra cover for a maximum!' },
        ];
        const pick = outcomes[(ovWhole * 6 + ovBall + currentRuns) % outcomes.length];

        if (ovBall >= 5) {
          ovWhole += 1;
          ovBall = 0;
        } else {
          ovBall += 1;
        }
        if (ovBall === 0 && ovWhole === 15 && m.teamBOvers === '15.0') {
          ovWhole = 15;
          ovBall = 1;
        }

        const nextRuns = currentRuns + pick.runs;
        const nextOvers = `${ovWhole}.${ovBall}`;
        const ballsBowled = ovWhole * 6 + ovBall;
        const ballsRemaining = Math.max(0, 120 - ballsBowled);
        const target = (parseInt((m.teamAScore || '190/0').split('/')[0], 10) || 189) + 1;
        const runsNeeded = Math.max(0, target - nextRuns);
        const nextCrr = ballsBowled > 0 ? ((nextRuns / ballsBowled) * 6).toFixed(2) : '0.00';
        const nextRrr = ballsRemaining > 0 ? ((runsNeeded / ballsRemaining) * 6).toFixed(2) : '0.00';
        const shortTeam = m.teamBName.split(' ').slice(-1)[0];

        const nextBalls =
          ovBall === 1
            ? [{ label: pick.label, kind: pick.kind }]
            : [...(m.thisOverBalls || []).slice(-5), { label: pick.label, kind: pick.kind }];

        const updatedInnings = m.innings.map((inn, idx) => {
          if (idx !== 0) return inn;
          const updatedBatters = inn.batters.map((b, bIdx) =>
            bIdx === 0 && b.notOut
              ? {
                  ...b,
                  runs: b.runs + pick.runs,
                  balls: b.balls + 1,
                  fours: pick.runs === 4 ? b.fours + 1 : b.fours,
                  sixes: pick.runs === 6 ? b.sixes + 1 : b.sixes,
                  sr: (((b.runs + pick.runs) / (b.balls + 1)) * 100).toFixed(1),
                }
              : b
          );
          return {
            ...inn,
            scoreLabel: `${nextRuns}/${currentWkts}`,
            oversLabel: `${nextOvers} ov`,
            runRate: nextCrr,
            batters: updatedBatters,
          };
        });

        return {
          ...m,
          teamBScore: `${nextRuns}/${currentWkts}`,
          teamBOvers: nextOvers,
          crr: nextCrr,
          rrr: nextRrr,
          statusText:
            runsNeeded === 0
              ? `${m.teamBName} won by ${10 - currentWkts} wickets`
              : `${shortTeam} need ${runsNeeded} runs in ${ballsRemaining} balls`,
          status: (runsNeeded === 0 ? 'completed' : 'live') as Match['status'],
          thisOverTitle: `This over (${ovBall === 0 ? ovWhole : ovWhole + 1}${ovWhole === 15 ? 'th' : 'th'})`,
          thisOverBalls: nextBalls,
          recentCommentary: [
            {
              overBall: nextOvers,
              symbol: pick.label,
              kind: pick.kind,
              boldPrefix: pick.prefix,
              text: pick.comment,
            },
            ...m.recentCommentary.slice(0, 8),
          ],
          innings: updatedInnings,
        };
      });

      fetch('/api/public/matches', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ matches: next }),
      }).catch(() => {
        // Ignore network errors when backend is offline
      });

      return next;
    });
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
        simulateNextBall,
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
