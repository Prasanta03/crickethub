export interface BatterStats {
  playerId: string;
  name: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  dismissal: string;
  isOut: boolean;
}

export interface BowlerStats {
  playerId: string;
  name: string;
  style: string;
  oversBalls: number;
  maidens: number;
  runs: number;
  wickets: number;
}

export interface BallEvent {
  id: string;
  label: string;
  runs: number;
  isWicket: boolean;
  isNoBall: boolean;
  isWide: boolean;
  isBye: boolean;
  isLegBye: boolean;
  batterId: string;
  bowlerId: string;
  prevStrikerId: string;
  prevNonStrikerId: string;
  prevFreeHit: boolean;
  dismissalText?: string;
  batterOutId?: string;
  newBatterId?: string;
}

export interface MatchRecord {
  id: string;
  matchNumber: string;
  tournamentId: string;
  tournamentName: string;
  teamAId: string;
  teamBId: string;
  teamAName: string;
  teamACode: string;
  teamBName: string;
  teamBCode: string;
  ground: string;
  scheduledTime: string;
  status: 'live' | 'upcoming' | 'innings-break' | 'completed' | 'delayed' | 'abandoned';
  oversLimit: number;
  currentInnings: 1 | 2;
  tossWinner?: string;
  tossDecision?: 'Bat' | 'Bowl';
  innings1: {
    battingTeam: string;
    runs: number;
    wickets: number;
    legalBalls: number;
    extrasText: string;
    powerplayText: string;
    batters: BatterStats[];
    bowlers: BowlerStats[];
  };
  innings2: {
    battingTeam: string;
    bowlingTeam: string;
    runs: number;
    wickets: number;
    legalBalls: number;
    target: number;
    dlsRevised: boolean;
    strikerId: string;
    nonStrikerId: string;
    currentBowlerId: string;
    prevOverBowlerId: string;
    isFreeHit: boolean;
    thisOverBalls: BallEvent[];
    history: BallEvent[];
    batters: BatterStats[];
    bowlers: BowlerStats[];
    benchBatters: { id: string; name: string; avg: number }[];
  };
  result?: {
    outcomeType: 'win' | 'tie' | 'super-over' | 'no-result';
    winnerName: string;
    marginValue: number;
    marginUnit: 'wickets' | 'runs';
    headline: string;
    potmName: string;
    published: boolean;
  };
  summaryNote: string;
}

export interface AdminPersistedState {
  tournaments: unknown[];
  teams: unknown[];
  players: unknown[];
  matches: MatchRecord[];
  grounds: unknown[];
  fixtures: unknown[];
  scheduleConfig: unknown;
  selectedTournamentScope: string;
  isAuthenticated: boolean;
}

export interface PublicMatch {
  id: string;
  shortTitle: string;
  stageLabel: string;
  venue: string;
  tournamentId: string;
  tournamentName: string;
  dateNumber: string;
  dateText: string;
  timeText: string;
  status: 'live' | 'upcoming' | 'completed';
  statusText: string;
  crr?: string;
  rrr?: string;
  teamAId: string;
  teamAShort: string;
  teamAName: string;
  teamAScore?: string;
  teamAOvers?: string;
  teamBId: string;
  teamBShort: string;
  teamBName: string;
  teamBScore?: string;
  teamBOvers?: string;
  battingFirstId: string;
  currentBattingId: string;
  toss: string;
  umpires: string;
  potm?: {
    playerId: string;
    name: string;
    teamName: string;
    summary: string;
    avatarUrl: string;
  };
  thisOverTitle?: string;
  thisOverSummary?: string;
  thisOverBalls?: { label: string; kind: 'dot' | 'run' | 'boundary' | 'wicket' }[];
  recentCommentary: unknown[];
  overSummaries: string[];
  innings: unknown[];
  playingXI: { teamA: unknown[]; teamB: unknown[] };
  bench: { teamA: unknown[]; teamB: unknown[] };
}

export interface UserPreferencesPayload {
  darkMode: boolean;
  followedTeamIds: string[];
  followedTournamentIds: string[];
  notifications: {
    matchStart: boolean;
    tossUpdates: boolean;
    wicketsMilestones: boolean;
    finalResults: boolean;
  };
  language: string;
  signedInPhone: string | null;
  recentSearches: string[];
  readNotificationIds: string[];
}

export interface AdminUserPublic {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}
