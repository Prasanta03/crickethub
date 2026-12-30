export type RouteView =
  | { page: 'login' }
  | { page: 'dashboard' }
  | { page: 'tournaments' }
  | { page: 'tournament-detail'; tournamentId: string; tab?: TournamentTab }
  | { page: 'teams' }
  | { page: 'team-squad'; teamId: string }
  | { page: 'players' }
  | { page: 'schedule-config'; tournamentId: string }
  | { page: 'schedule-editor'; tournamentId: string }
  | { page: 'match-setup'; matchId: string }
  | { page: 'live-scoring'; matchId: string }
  | { page: 'innings-break'; matchId: string }
  | { page: 'match-result'; matchId: string }
  | { page: 'users' }
  | { page: 'settings' };

export type TournamentTab = 'overview' | 'teams' | 'schedule' | 'live-scoring' | 'points' | 'stats' | 'settings';
export type TournamentStatus = 'draft' | 'upcoming' | 'live' | 'completed';
export type PlayerRole = 'Batter' | 'Bowler' | 'All-rounder' | 'Wicket-keeper';
export type BattingStyle = 'Right-hand bat' | 'Left-hand bat';
export type MatchStatus = 'live' | 'upcoming' | 'innings-break' | 'completed' | 'delayed' | 'abandoned';

export interface Player {
  id: string;
  name: string;
  jersey: number;
  role: PlayerRole;
  battingStyle: BattingStyle;
  bowlingStyle: string;
  teamId: string;
  isCaptain?: boolean;
  isViceCaptain?: boolean;
  avatarUrl?: string;
  avg?: number;
}

export interface Team {
  id: string;
  name: string;
  code: string;
  colorClass: string;
  tournamentId: string;
  homeGround: string;
  managerContact: string;
  group: 'Group A' | 'Group B';
  squadMax: number;
  squadTarget?: number;
  statusOverride?: 'Complete' | 'Incomplete';
}

export interface Tournament {
  id: string;
  name: string;
  format: 'T20 (20 Overs)' | 'T10 (10 Overs)' | 'One-Day (50 Overs)';
  oversPerSide: number;
  status: TournamentStatus;
  dateRange: string;
  startDate: string;
  endDate: string;
  maxTeams: number;
  matchesPlayed: number;
  totalMatches: number;
  icon: 'emoji_events' | 'military_tech' | 'workspace_premium' | 'nights_stay' | 'verified' | 'sports_cricket';
  accentClass: string;
  grounds: string[];
  rosterDeadline: string;
  maxSquadSize: number;
  scheduleGenerated: boolean;
  schedulePublished: boolean;
}

export interface Ground {
  id: string;
  name: string;
  pitches: string;
  availability: string;
  availabilityBadgeClass: string;
  enabled: boolean;
}

export interface ScheduledFixture {
  id: string;
  matchCode: string;
  tournamentId: string;
  stage: string;
  teamAId?: string;
  teamBId?: string;
  title: string;
  date: string; // YYYY-MM-DD
  dateLabel: string;
  timeSlot: string;
  ground: string;
  umpires: string;
  scorer: string;
  status: 'Scheduled' | 'Placeholder' | 'Live' | 'Completed' | 'Cancelled';
}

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
  oversBalls: number; // legal balls bowled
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
  status: MatchStatus;
  oversLimit: number;
  currentInnings: 1 | 2;
  tossWinner?: string;
  tossDecision?: 'Bat' | 'Bowl';
  // 1st innings summary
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
  // 2nd innings (or live innings)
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
  // Result info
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

export type GroupingMode = 'none' | 'two-groups';
export type KnockoutStageOption = 'none' | 'final-only' | 'semifinals' | 'quarterfinals';

export interface ScheduleConfigState {
  startDate: string;
  endDate: string;
  allowedDays: string[];
  matchesPerDay: number;
  minRestDays: number;
  timeSlots: string[];
  drawMode: 'random' | 'manual';
  semifinalDate: string;
  finalDate: string;
  groupingMode?: GroupingMode;
  roundsPerPair?: 1 | 2;
  knockoutStage?: KnockoutStageOption;
  quarterfinalDate?: string;
  formatPrompt?: string;
}
