import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { pathToRoute, routeToPath } from '../routes';
import {
  adminApi,
  type AdminUserRow,
  clearAdminToken,
  getAdminToken,
  setAdminToken,
} from '../services/adminApi';
import {
  Ground,
  MatchRecord,
  Player,
  RouteView,
  ScheduleConfigState,
  ScheduledFixture,
  Team,
  Tournament,
  TournamentStatus,
} from '../types';
import {
  INITIAL_FIXTURES,
  INITIAL_GROUNDS,
  INITIAL_MATCHES,
  INITIAL_PLAYERS,
  INITIAL_SCHEDULE_CONFIG,
  INITIAL_TEAMS,
  INITIAL_TOURNAMENTS,
} from '../data/initialData';

interface PersistedState {
  tournaments: Tournament[];
  teams: Team[];
  players: Player[];
  matches: MatchRecord[];
  grounds: Ground[];
  fixtures: ScheduledFixture[];
  scheduleConfig: ScheduleConfigState;
  selectedTournamentScope: string;
  isAuthenticated: boolean;
}

const STORAGE_KEY = 'cricarena_admin_state_v1';

const emptyPersistedState: PersistedState = {
  tournaments: [],
  teams: [],
  players: [],
  matches: [],
  grounds: [],
  fixtures: [],
  scheduleConfig: INITIAL_SCHEDULE_CONFIG,
  selectedTournamentScope: 'All Active Tournaments',
  isAuthenticated: false,
};

const demoPersistedState: PersistedState = {
  tournaments: INITIAL_TOURNAMENTS,
  teams: INITIAL_TEAMS,
  players: INITIAL_PLAYERS,
  matches: INITIAL_MATCHES,
  grounds: INITIAL_GROUNDS,
  fixtures: INITIAL_FIXTURES,
  scheduleConfig: INITIAL_SCHEDULE_CONFIG,
  selectedTournamentScope: 'All Active Tournaments',
  isAuthenticated: false,
};

function loadInitialState(): PersistedState {
  const hasToken = Boolean(getAdminToken());
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...emptyPersistedState, isAuthenticated: hasToken };
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...emptyPersistedState,
      ...parsed,
      isAuthenticated: hasToken,
    };
  } catch {
    return { ...emptyPersistedState, isAuthenticated: hasToken };
  }
}

interface ArenaContextValue extends PersistedState {
  currentUser: AdminUserRow | null;
  route: RouteView;
  navigate: (next: RouteView) => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  setSelectedTournamentScope: (label: string) => void;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  logout: () => void;
  createTournament: (input: {
    name: string;
    format: Tournament['format'];
    maxTeams: number;
    status?: TournamentStatus;
  }) => Tournament;
  updateTournament: (id: string, patch: Partial<Tournament>) => void;
  duplicateTournament: (id: string) => void;
  deleteTournament: (id: string) => void;
  addTeam: (team: Omit<Team, 'id'>) => Team;
  updateTeam: (id: string, patch: Partial<Team>) => void;
  addPlayer: (player: Omit<Player, 'id'>) => Player;
  updatePlayer: (id: string, patch: Partial<Player>) => void;
  removePlayer: (id: string) => void;
  updateGround: (id: string, patch: Partial<Ground>) => void;
  setScheduleConfig: React.Dispatch<React.SetStateAction<ScheduleConfigState>>;
  setFixtures: React.Dispatch<React.SetStateAction<ScheduledFixture[]>>;
  updateFixture: (id: string, patch: Partial<ScheduledFixture>) => void;
  updateMatch: (id: string, updater: (prev: MatchRecord) => MatchRecord) => void;
  startMatchFromFixture: (fixtureId: string) => MatchRecord | null;
  resetDemoData: () => void;
  clearWorkspaceData: () => void;
}

const ArenaContext = createContext<ArenaContextValue | null>(null);

export function ArenaProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [currentUser, setCurrentUser] = useState<AdminUserRow | null>(null);
  const [route, setRoute] = useState<RouteView>(() =>
    pathToRoute(window.location.pathname, window.location.search, Boolean(getAdminToken())),
  );
  const [globalSearch, setGlobalSearch] = useState('');
  const hasHydratedRef = useRef(false);
  const skipNextSyncRef = useRef(false);

  useEffect(() => {
    const canonical = routeToPath(route);
    const current = `${window.location.pathname}${window.location.search}`;
    if (window.location.pathname.startsWith('/admin') && current !== canonical) {
      window.history.replaceState({}, '', canonical);
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      if (!window.location.pathname.startsWith('/admin')) return;
      setRoute(pathToRoute(window.location.pathname, window.location.search, Boolean(getAdminToken())));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const token = getAdminToken();
      if (!token) {
        if (active) hasHydratedRef.current = true;
        return;
      }

      try {
        const user = await adminApi.me();
        if (active) {
          setCurrentUser(user);
          setState((prev) => ({ ...prev, isAuthenticated: true }));
        }
      } catch {
        clearAdminToken();
        if (active) {
          setCurrentUser(null);
          setState((prev) => ({ ...prev, isAuthenticated: false }));
          setRoute({ page: 'login' });
          window.history.replaceState({}, '', '/admin/login');
          hasHydratedRef.current = true;
        }
        return;
      }

      try {
        const data = await adminApi.fetchState<PersistedState>();
        if (!active) return;
        if (data.initialized && data.state) {
          skipNextSyncRef.current = true;
          setState((prev) => ({
            ...emptyPersistedState,
            ...data.state,
            isAuthenticated: prev.isAuthenticated,
          }));
        } else {
          skipNextSyncRef.current = true;
          setState((prev) => ({
            ...emptyPersistedState,
            isAuthenticated: prev.isAuthenticated,
          }));
        }
      } catch {
        // Backend offline: continue using localStorage fallback
      } finally {
        if (active) hasHydratedRef.current = true;
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }

    if (!hasHydratedRef.current || !state.isAuthenticated || !getAdminToken()) return;
    if (skipNextSyncRef.current) {
      skipNextSyncRef.current = false;
      return;
    }

    const timer = window.setTimeout(() => {
      adminApi.saveState(state).catch(() => {
        // Ignore network errors when backend is offline
      });
    }, 150);

    return () => window.clearTimeout(timer);
  }, [state]);

  const navigate = (next: RouteView) => {
    setRoute(next);
    const targetPath = routeToPath(next);
    const currentPath = `${window.location.pathname}${window.location.search}`;
    if (currentPath !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const login = async (email: string, password: string, rememberMe = true) => {
    const { token, user } = await adminApi.login(email, password);
    setAdminToken(token, rememberMe);
    setCurrentUser(user);
    try {
      const data = await adminApi.fetchState<PersistedState>();
      if (data.initialized && data.state) {
        skipNextSyncRef.current = true;
        setState({ ...emptyPersistedState, ...data.state, isAuthenticated: true });
      } else {
        skipNextSyncRef.current = true;
        setState({ ...emptyPersistedState, isAuthenticated: true });
      }
    } catch {
      setState((prev) => ({ ...prev, isAuthenticated: true }));
    }
    navigate({ page: 'dashboard' });
  };

  const logout = () => {
    clearAdminToken();
    setCurrentUser(null);
    setState((prev) => ({ ...prev, isAuthenticated: false }));
    navigate({ page: 'login' });
  };

  const setSelectedTournamentScope = (label: string) => {
    setState((prev) => ({ ...prev, selectedTournamentScope: label }));
  };

  const createTournament = (input: {
    name: string;
    format: Tournament['format'];
    maxTeams: number;
    status?: TournamentStatus;
  }): Tournament => {
    const oversPerSide = input.format.includes('10') ? 10 : input.format.includes('50') ? 50 : 20;
    const created: Tournament = {
      id: `t-${Date.now()}`,
      name: input.name.trim(),
      format: input.format,
      oversPerSide,
      status: input.status ?? 'draft',
      dateRange: 'Mar 12 – Apr 02, 2027',
      startDate: '2027-03-12',
      endDate: '2027-04-02',
      maxTeams: input.maxTeams,
      matchesPlayed: 0,
      totalMatches: Math.max(7, input.maxTeams * 2 - 1),
      icon: 'emoji_events',
      accentClass: 'bg-primary-container text-on-primary-container',
      grounds: ['Central Oval', 'Civic Stadium'],
      rosterDeadline: 'Mar 01, 2027',
      maxSquadSize: 18,
      scheduleGenerated: false,
      schedulePublished: false,
    };
    setState((prev) => ({
      ...prev,
      tournaments: [created, ...prev.tournaments],
    }));
    if (getAdminToken()) {
      adminApi.upsertTournament(created.id, created).catch(() => {});
    }
    return created;
  };

  const updateTournament = (id: string, patch: Partial<Tournament>) => {
    setState((prev) => {
      const nextList = prev.tournaments.map((t) => (t.id === id ? { ...t, ...patch } : t));
      const updated = nextList.find((t) => t.id === id);
      if (updated && getAdminToken()) {
        adminApi.upsertTournament(id, updated).catch(() => {});
      }
      return { ...prev, tournaments: nextList };
    });
  };

  const duplicateTournament = (id: string) => {
    setState((prev) => {
      const orig = prev.tournaments.find((t) => t.id === id);
      if (!orig) return prev;
      const clone: Tournament = {
        ...orig,
        id: `t-${Date.now()}`,
        name: `${orig.name} (Copy)`,
        status: 'draft',
        matchesPlayed: 0,
        scheduleGenerated: false,
        schedulePublished: false,
      };
      return { ...prev, tournaments: [clone, ...prev.tournaments] };
    });
  };

  const deleteTournament = (id: string) => {
    setState((prev) => ({
      ...prev,
      tournaments: prev.tournaments.filter((t) => t.id !== id),
    }));
    if (getAdminToken()) {
      adminApi.deleteTournament(id).catch(() => {});
    }
  };

  const addTeam = (team: Omit<Team, 'id'>): Team => {
    const created: Team = { ...team, id: `team-${Date.now()}` };
    setState((prev) => ({ ...prev, teams: [...prev.teams, created] }));
    if (getAdminToken()) {
      adminApi.upsertTeam(created.id, created).catch(() => {});
    }
    return created;
  };

  const updateTeam = (id: string, patch: Partial<Team>) => {
    setState((prev) => {
      const nextList = prev.teams.map((t) => (t.id === id ? { ...t, ...patch } : t));
      const updated = nextList.find((t) => t.id === id);
      if (updated && getAdminToken()) {
        adminApi.upsertTeam(id, updated).catch(() => {});
      }
      return { ...prev, teams: nextList };
    });
  };

  const addPlayer = (player: Omit<Player, 'id'>): Player => {
    const created: Player = { ...player, id: `pl-${Date.now()}` };
    setState((prev) => ({ ...prev, players: [...prev.players, created] }));
    if (getAdminToken()) {
      adminApi.upsertPlayer(created.id, created).catch(() => {});
    }
    return created;
  };

  const updatePlayer = (id: string, patch: Partial<Player>) => {
    setState((prev) => {
      const nextList = prev.players.map((p) => (p.id === id ? { ...p, ...patch } : p));
      const updated = nextList.find((p) => p.id === id);
      if (updated && getAdminToken()) {
        adminApi.upsertPlayer(id, updated).catch(() => {});
      }
      return { ...prev, players: nextList };
    });
  };

  const removePlayer = (id: string) => {
    setState((prev) => ({
      ...prev,
      players: prev.players.filter((p) => p.id !== id),
    }));
    if (getAdminToken()) {
      adminApi.deletePlayer(id).catch(() => {});
    }
  };

  const updateGround = (id: string, patch: Partial<Ground>) => {
    setState((prev) => ({
      ...prev,
      grounds: prev.grounds.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    }));
  };

  const setScheduleConfig: React.Dispatch<React.SetStateAction<ScheduleConfigState>> = (val) => {
    setState((prev) => ({
      ...prev,
      scheduleConfig: typeof val === 'function' ? val(prev.scheduleConfig) : val,
    }));
  };

  const setFixtures: React.Dispatch<React.SetStateAction<ScheduledFixture[]>> = (val) => {
    setState((prev) => ({
      ...prev,
      fixtures: typeof val === 'function' ? val(prev.fixtures) : val,
    }));
  };

  const updateFixture = (id: string, patch: Partial<ScheduledFixture>) => {
    setState((prev) => {
      const nextFixtures = prev.fixtures.map((f) => (f.id === id ? { ...f, ...patch } : f));
      const updatedFx = nextFixtures.find((f) => f.id === id);
      const nextMatches = prev.matches.map((m) => {
        if (m.id !== `match-${id}` || !updatedFx) return m;
        return {
          ...m,
          ground: updatedFx.ground,
          scheduledTime: `${updatedFx.dateLabel} · ${updatedFx.timeSlot}`,
        };
      });
      return {
        ...prev,
        fixtures: nextFixtures,
        matches: nextMatches,
      };
    });
    if (getAdminToken()) {
      const cleanPatch: Record<string, string> = {};
      if (patch.date !== undefined) cleanPatch.date = patch.date;
      if (patch.dateLabel !== undefined) cleanPatch.dateLabel = patch.dateLabel;
      if (patch.timeSlot !== undefined) cleanPatch.timeSlot = patch.timeSlot;
      if (patch.ground !== undefined) cleanPatch.ground = patch.ground;
      if (patch.umpires !== undefined) cleanPatch.umpires = patch.umpires;
      if (patch.scorer !== undefined) cleanPatch.scorer = patch.scorer;
      if (patch.status !== undefined) cleanPatch.status = patch.status;
      if (patch.title !== undefined) cleanPatch.title = patch.title;
      if (Object.keys(cleanPatch).length > 0) {
        adminApi.patchFixture(id, cleanPatch).catch(() => {});
      }
    }
  };

  const updateMatch = (id: string, updater: (prev: MatchRecord) => MatchRecord) => {
    setState((prev) => {
      const nextMatches = prev.matches.map((m) => (m.id === id ? updater(m) : m));
      const updated = nextMatches.find((m) => m.id === id);
      if (updated && getAdminToken()) {
        adminApi.patchMatch(id, updated).catch(() => {});
      }
      return {
        ...prev,
        matches: nextMatches,
      };
    });
  };

  const startMatchFromFixture = (fixtureId: string): MatchRecord | null => {
    const fx = state.fixtures.find((f) => f.id === fixtureId);
    if (!fx) return null;

    const existing = state.matches.find((m) => m.id === `match-${fx.id}` || m.matchNumber === fx.matchCode);
    if (existing) return existing;

    const teamA = state.teams.find((t) => t.id === fx.teamAId) ?? state.teams[0];
    const teamB = state.teams.find((t) => t.id === fx.teamBId) ?? state.teams[1] ?? state.teams[0];
    const tournament = state.tournaments.find((t) => t.id === fx.tournamentId);
    if (!teamA || !teamB) return null;

    const teamAPlayers = state.players.filter((p) => p.teamId === teamA.id);
    const teamBPlayers = state.players.filter((p) => p.teamId === teamB.id);

    const makeBatters = (list: Player[]) =>
      list.slice(0, 2).map((p) => ({
        playerId: p.id,
        name: p.name,
        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
        dismissal: 'not out',
        isOut: false,
      }));

    const makeBowlers = (list: Player[]) =>
      list
        .filter((p) => p.role === 'Bowler' || p.role === 'All-rounder')
        .slice(0, 5)
        .map((p) => ({
          playerId: p.id,
          name: p.name,
          style: p.bowlingStyle,
          oversBalls: 0,
          maidens: 0,
          runs: 0,
          wickets: 0,
        }));

    const created: MatchRecord = {
      id: `match-${fx.id}`,
      matchNumber: fx.matchCode,
      tournamentId: fx.tournamentId,
      tournamentName: tournament?.name ?? 'Tournament',
      teamAId: teamA.id,
      teamBId: teamB.id,
      teamAName: teamA.name,
      teamACode: teamA.code,
      teamBName: teamB.name,
      teamBCode: teamB.code,
      ground: fx.ground,
      scheduledTime: `${fx.dateLabel} · ${fx.timeSlot}`,
      status: 'upcoming',
      oversLimit: tournament?.oversPerSide ?? 20,
      currentInnings: 1,
      innings1: {
        battingTeam: teamA.name,
        runs: 0,
        wickets: 0,
        legalBalls: 0,
        extrasText: '0 extras',
        powerplayText: 'Powerplay 1-6',
        batters: makeBatters(teamAPlayers),
        bowlers: makeBowlers(teamBPlayers),
      },
      innings2: {
        battingTeam: teamB.name,
        bowlingTeam: teamA.name,
        runs: 0,
        wickets: 0,
        legalBalls: 0,
        target: 0,
        dlsRevised: false,
        strikerId: teamBPlayers[0]?.id ?? '',
        nonStrikerId: teamBPlayers[1]?.id ?? '',
        currentBowlerId: teamAPlayers.find((p) => p.role === 'Bowler' || p.role === 'All-rounder')?.id ?? teamAPlayers[0]?.id ?? '',
        prevOverBowlerId: '',
        isFreeHit: false,
        thisOverBalls: [],
        history: [],
        batters: makeBatters(teamBPlayers),
        bowlers: makeBowlers(teamAPlayers),
        benchBatters: teamBPlayers.slice(2).map((p) => ({ id: p.id, name: p.name, avg: p.avg ?? 24 })),
      },
      summaryNote: `${fx.stage} · Scheduled at ${fx.ground}`,
    };

    setState((prev) => ({
      ...prev,
      matches: [created, ...prev.matches],
    }));
    if (getAdminToken()) {
      adminApi.patchMatch(created.id, created).catch(() => {});
    }
    return created;
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState((prev) => ({ ...demoPersistedState, isAuthenticated: prev.isAuthenticated }));
  };

  const clearWorkspaceData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState((prev) => ({ ...emptyPersistedState, isAuthenticated: prev.isAuthenticated }));
    adminApi.resetWorkspace().catch(() => {
      // Ignore network errors when offline
    });
  };

  return (
    <ArenaContext.Provider
      value={{
        ...state,
        currentUser,
        route,
        navigate,
        globalSearch,
        setGlobalSearch,
        setSelectedTournamentScope,
        login,
        logout,
        createTournament,
        updateTournament,
        duplicateTournament,
        deleteTournament,
        addTeam,
        updateTeam,
        addPlayer,
        updatePlayer,
        removePlayer,
        updateGround,
        setScheduleConfig,
        setFixtures,
        updateFixture,
        updateMatch,
        startMatchFromFixture,
        resetDemoData,
        clearWorkspaceData,
      }}
    >
      {children}
    </ArenaContext.Provider>
  );
}

export function useArena() {
  const ctx = useContext(ArenaContext);
  if (!ctx) throw new Error('useArena must be used within ArenaProvider');
  return ctx;
}
