export type ScreenId =
  | 'splash'
  | 'onboarding'
  | 'signin'
  | 'home'
  | 'matches'
  | 'tournaments'
  | 'tournament-detail'
  | 'stats'
  | 'teams'
  | 'team-detail'
  | 'player-detail'
  | 'match-centre'
  | 'search'
  | 'notifications'
  | 'settings';

export type MatchCentreTab = 'live' | 'scorecard' | 'commentary' | 'info' | 'squads';

export type MatchStatus = 'live' | 'upcoming' | 'completed';

export interface PlayerPerformance {
  opponent: string;
  date: string;
  result: 'Live' | 'Won' | 'Lost';
  score: string;
  balls?: string;
  isHighlight?: boolean;
}

export interface PlayerStatsBlock {
  matches: string;
  runs: string;
  highest: string;
  average: string;
  strikeRate: string;
  fiftiesHundreds: string;
  wickets?: string;
  economy?: string;
}

export interface Player {
  id: string;
  name: string;
  shortName: string;
  teamId: string;
  teamName: string;
  teamShort: string;
  role: 'Batter' | 'Bowler' | 'All-rounder' | 'Wicket-keeper';
  roleLabel: string;
  isCaptain?: boolean;
  isWicketKeeper?: boolean;
  battingStyle: string;
  bowlingStyle: string;
  avatarUrl: string;
  tournamentStats: PlayerStatsBlock;
  careerStats: PlayerStatsBlock;
  recentPerformances: PlayerPerformance[];
}

export interface TeamFixture {
  id: string;
  matchId: string;
  opponent: string;
  dateAndVenue: string;
  status: 'upcoming' | 'won' | 'lost';
  badgeLabel: string;
  resultLine?: string;
}

export interface Team {
  id: string;
  shortCode: string;
  name: string;
  captain: string;
  homeGround: string;
  tournamentId: string;
  tournamentName: string;
  groupName: string;
  squadCount: number;
  primaryTeamColor?: string;
  squadIds: string[];
  fixtures: TeamFixture[];
}

export interface BatterRow {
  playerId: string;
  name: string;
  dismissal: string;
  notOut: boolean;
  onStrike?: boolean;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  sr: string;
}

export interface BowlerRow {
  playerId: string;
  name: string;
  overs: string;
  maidens: number;
  runs: number;
  wickets: number;
  economy: string;
}

export interface InningsCard {
  teamId: string;
  teamName: string;
  shortCode: string;
  scoreLabel: string;
  oversLabel: string;
  runRate: string;
  batters: BatterRow[];
  extrasTotal: number;
  extrasDetail: string;
  didNotBat: string;
  fallOfWickets: string[];
  bowlingTeamName: string;
  bowlers: BowlerRow[];
  partnerships: { label: string; value: string; active?: boolean }[];
}

export interface BallOutcome {
  overBall: string;
  symbol: string;
  kind: 'dot' | 'run' | 'boundary' | 'wicket';
  text: string;
  boldPrefix?: string;
  isWicketText?: boolean;
}

export interface MatchSquadEntry {
  playerId: string;
  name: string;
  role: string;
  badge?: 'C' | 'WK';
}

export interface Match {
  id: string;
  shortTitle: string;
  stageLabel: string;
  venue: string;
  tournamentId: string;
  tournamentName: string;
  dateNumber: string;
  dateText: string;
  timeText: string;
  status: MatchStatus;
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
  partnershipSummary?: string;
  partnershipBalls?: string;
  lastWicketSummary?: string;
  thisOverTitle?: string;
  thisOverSummary?: string;
  thisOverBalls?: { label: string; kind: 'dot' | 'run' | 'boundary' | 'wicket' }[];
  recentCommentary: BallOutcome[];
  overSummaries: string[];
  innings: InningsCard[];
  playingXI: {
    teamA: MatchSquadEntry[];
    teamB: MatchSquadEntry[];
  };
  bench: {
    teamA: MatchSquadEntry[];
    teamB: MatchSquadEntry[];
  };
}

export interface PointsRow {
  rank: number;
  teamId: string;
  teamName: string;
  qualified?: boolean;
  played: number;
  won: number;
  lost: number;
  tied: number;
  nr: number;
  points: number;
  nrr: string;
  last5: ('W' | 'L' | 'T' | '-')[];
}

export interface Tournament {
  id: string;
  name: string;
  format: string;
  teamsCount: number;
  structure: string;
  subtitle: string;
  datesSummary: string;
  status: 'live' | 'upcoming' | 'completed';
  statusLabel: string;
  champion?: string;
  iconName: string;
  groups: {
    name: string;
    qualifyNote: string;
    rows: PointsRow[];
  }[];
  knockouts: {
    dates: string;
    semifinals: { label: string; team1: string; team2: string }[];
    final: { label: string; team1: string; team2: string };
  };
  upcomingFixtures: { matchId?: string; text: string }[];
  leadersSummary: string;
  participatingTeamIds: string[];
}

export type LeaderboardCategoryKey =
  | 'most-runs'
  | 'highest-score'
  | 'best-sr'
  | 'most-sixes'
  | 'most-wickets'
  | 'best-figures'
  | 'best-economy';

export interface LeaderboardCategory {
  key: LeaderboardCategoryKey;
  group: 'batting' | 'bowling';
  label: string;
  unit: string;
  hero: {
    playerId: string;
    name: string;
    team: string;
    sub: string;
    val: string;
    img: string;
  };
  rows: {
    playerId: string;
    name: string;
    meta: string;
    val: string;
    img: string;
  }[];
}

export interface NotificationItem {
  id: string;
  type: 'wicket' | 'toss' | 'start' | 'result';
  typeLabel: string;
  timeAgo: string;
  messageLead?: string;
  message: string;
  unread: boolean;
  matchId?: string;
}

export type LanguageCode = 'en' | 'hi' | 'ta' | 'kn';

export interface UserPreferences {
  darkMode: boolean;
  followedTeamIds: string[];
  followedTournamentIds: string[];
  notifications: {
    matchStart: boolean;
    tossUpdates: boolean;
    wicketsMilestones: boolean;
    finalResults: boolean;
  };
  language: LanguageCode;
  signedInPhone: string | null;
  recentSearches: string[];
  readNotificationIds: string[];
}
