import { prisma } from '../config/prisma.js';
import type { AdminPersistedState, MatchRecord } from '../types/index.js';
import { mapAdminMatchToPublic } from '../utils/matchMapper.js';

interface RawTournament {
  id: string;
  name: string;
  format: string;
  oversPerSide: number;
  status: string;
  dateRange: string;
  startDate: string;
  endDate: string;
  maxTeams: number;
  matchesPlayed: number;
  totalMatches: number;
  icon: string;
  accentClass: string;
  grounds: string[];
  rosterDeadline: string;
  maxSquadSize: number;
  scheduleGenerated: boolean;
  schedulePublished: boolean;
}

interface RawTeam {
  id: string;
  name: string;
  code: string;
  colorClass: string;
  tournamentId: string;
  homeGround: string;
  managerContact: string;
  group: string;
  squadMax: number;
  squadTarget?: number;
  statusOverride?: string;
}

interface RawPlayer {
  id: string;
  name: string;
  jersey: number;
  role: string;
  battingStyle: string;
  bowlingStyle: string;
  teamId: string;
  isCaptain?: boolean;
  isViceCaptain?: boolean;
  avatarUrl?: string;
  avg?: number;
}

interface RawGround {
  id: string;
  name: string;
  pitches: string;
  availability: string;
  availabilityBadgeClass: string;
  enabled: boolean;
}

interface RawFixture {
  id: string;
  matchCode: string;
  tournamentId: string;
  stage: string;
  teamAId?: string;
  teamBId?: string;
  title: string;
  date: string;
  dateLabel: string;
  timeSlot: string;
  ground: string;
  umpires: string;
  scorer: string;
  status: string;
}

export async function getAdminState(): Promise<AdminPersistedState | null> {
  const config = await prisma.adminConfig.findUnique({ where: { id: 'singleton' } });
  if (!config || !config.initialized) return null;

  const [tournaments, teams, players, matches, grounds, fixtures] = await Promise.all([
    prisma.tournament.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.team.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.player.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.matchRecord.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.ground.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.scheduledFixture.findMany({ orderBy: { sortOrder: 'asc' } }),
  ]);

  return {
    tournaments: tournaments.map((t) => ({
      id: t.id,
      name: t.name,
      format: t.format,
      oversPerSide: t.oversPerSide,
      status: t.status,
      dateRange: t.dateRange,
      startDate: t.startDate,
      endDate: t.endDate,
      maxTeams: t.maxTeams,
      matchesPlayed: t.matchesPlayed,
      totalMatches: t.totalMatches,
      icon: t.icon,
      accentClass: t.accentClass,
      grounds: JSON.parse(t.groundsJson) as string[],
      rosterDeadline: t.rosterDeadline,
      maxSquadSize: t.maxSquadSize,
      scheduleGenerated: t.scheduleGenerated,
      schedulePublished: t.schedulePublished,
    })),
    teams: teams.map((tm) => ({
      id: tm.id,
      name: tm.name,
      code: tm.code,
      colorClass: tm.colorClass,
      tournamentId: tm.tournamentId,
      homeGround: tm.homeGround,
      managerContact: tm.managerContact,
      group: tm.groupName,
      squadMax: tm.squadMax,
      ...(tm.squadTarget !== null ? { squadTarget: tm.squadTarget } : {}),
      ...(tm.statusOverride !== null ? { statusOverride: tm.statusOverride } : {}),
    })),
    players: players.map((p) => ({
      id: p.id,
      name: p.name,
      jersey: p.jersey,
      role: p.role,
      battingStyle: p.battingStyle,
      bowlingStyle: p.bowlingStyle,
      teamId: p.teamId,
      isCaptain: p.isCaptain,
      isViceCaptain: p.isViceCaptain,
      ...(p.avatarUrl ? { avatarUrl: p.avatarUrl } : {}),
      ...(p.avg !== null ? { avg: p.avg } : {}),
    })),
    matches: matches.map((m) => ({
      id: m.id,
      matchNumber: m.matchNumber,
      tournamentId: m.tournamentId,
      tournamentName: m.tournamentName,
      teamAId: m.teamAId,
      teamBId: m.teamBId,
      teamAName: m.teamAName,
      teamACode: m.teamACode,
      teamBName: m.teamBName,
      teamBCode: m.teamBCode,
      ground: m.ground,
      scheduledTime: m.scheduledTime,
      status: m.status as MatchRecord['status'],
      oversLimit: m.oversLimit,
      currentInnings: (m.currentInnings === 2 ? 2 : 1) as 1 | 2,
      ...(m.tossWinner ? { tossWinner: m.tossWinner } : {}),
      ...(m.tossDecision ? { tossDecision: m.tossDecision as 'Bat' | 'Bowl' } : {}),
      innings1: JSON.parse(m.innings1Json) as MatchRecord['innings1'],
      innings2: JSON.parse(m.innings2Json) as MatchRecord['innings2'],
      ...(m.resultJson ? { result: JSON.parse(m.resultJson) as MatchRecord['result'] } : {}),
      summaryNote: m.summaryNote,
    })),
    grounds: grounds.map((g) => ({
      id: g.id,
      name: g.name,
      pitches: g.pitches,
      availability: g.availability,
      availabilityBadgeClass: g.availabilityBadgeClass,
      enabled: g.enabled,
    })),
    fixtures: fixtures.map((f) => ({
      id: f.id,
      matchCode: f.matchCode,
      tournamentId: f.tournamentId,
      stage: f.stage,
      ...(f.teamAId ? { teamAId: f.teamAId } : {}),
      ...(f.teamBId ? { teamBId: f.teamBId } : {}),
      title: f.title,
      date: f.date,
      dateLabel: f.dateLabel,
      timeSlot: f.timeSlot,
      ground: f.ground,
      umpires: f.umpires,
      scorer: f.scorer,
      status: f.status,
    })),
    scheduleConfig: JSON.parse(config.scheduleConfigJson),
    selectedTournamentScope: config.selectedTournamentScope,
    isAuthenticated: config.isAuthenticated,
  };
}

export async function setAdminState(next: AdminPersistedState): Promise<AdminPersistedState> {
  const tournaments = (next.tournaments ?? []) as RawTournament[];
  const teams = (next.teams ?? []) as RawTeam[];
  const players = (next.players ?? []) as RawPlayer[];
  const matches = (next.matches ?? []) as MatchRecord[];
  const grounds = (next.grounds ?? []) as RawGround[];
  const fixtures = (next.fixtures ?? []) as RawFixture[];

  await prisma.$transaction(async (tx) => {
    await tx.adminConfig.upsert({
      where: { id: 'singleton' },
      create: {
        id: 'singleton',
        initialized: true,
        selectedTournamentScope: next.selectedTournamentScope ?? 'All Active Tournaments',
        isAuthenticated: next.isAuthenticated ?? true,
        scheduleConfigJson: JSON.stringify(next.scheduleConfig ?? {}),
      },
      update: {
        initialized: true,
        selectedTournamentScope: next.selectedTournamentScope ?? 'All Active Tournaments',
        isAuthenticated: next.isAuthenticated ?? true,
        scheduleConfigJson: JSON.stringify(next.scheduleConfig ?? {}),
      },
    });

    await tx.tournament.deleteMany();
    for (let i = 0; i < tournaments.length; i++) {
      const t = tournaments[i];
      await tx.tournament.create({
        data: {
          id: t.id,
          name: t.name,
          format: t.format,
          oversPerSide: t.oversPerSide,
          status: t.status,
          dateRange: t.dateRange,
          startDate: t.startDate,
          endDate: t.endDate,
          maxTeams: t.maxTeams,
          matchesPlayed: t.matchesPlayed,
          totalMatches: t.totalMatches,
          icon: t.icon,
          accentClass: t.accentClass,
          groundsJson: JSON.stringify(t.grounds ?? []),
          rosterDeadline: t.rosterDeadline,
          maxSquadSize: t.maxSquadSize,
          scheduleGenerated: Boolean(t.scheduleGenerated),
          schedulePublished: Boolean(t.schedulePublished),
          sortOrder: i,
        },
      });
    }

    await tx.team.deleteMany();
    for (let i = 0; i < teams.length; i++) {
      const tm = teams[i];
      await tx.team.create({
        data: {
          id: tm.id,
          name: tm.name,
          code: tm.code,
          colorClass: tm.colorClass,
          tournamentId: tm.tournamentId,
          homeGround: tm.homeGround,
          managerContact: tm.managerContact,
          groupName: tm.group,
          squadMax: tm.squadMax,
          squadTarget: tm.squadTarget ?? null,
          statusOverride: tm.statusOverride ?? null,
          sortOrder: i,
        },
      });
    }

    await tx.player.deleteMany();
    for (let i = 0; i < players.length; i++) {
      const p = players[i];
      await tx.player.create({
        data: {
          id: p.id,
          name: p.name,
          jersey: p.jersey,
          role: p.role,
          battingStyle: p.battingStyle,
          bowlingStyle: p.bowlingStyle,
          teamId: p.teamId,
          isCaptain: Boolean(p.isCaptain),
          isViceCaptain: Boolean(p.isViceCaptain),
          avatarUrl: p.avatarUrl ?? null,
          avg: p.avg ?? null,
          sortOrder: i,
        },
      });
    }

    await tx.ground.deleteMany();
    for (let i = 0; i < grounds.length; i++) {
      const g = grounds[i];
      await tx.ground.create({
        data: {
          id: g.id,
          name: g.name,
          pitches: g.pitches,
          availability: g.availability,
          availabilityBadgeClass: g.availabilityBadgeClass,
          enabled: Boolean(g.enabled),
          sortOrder: i,
        },
      });
    }

    await tx.scheduledFixture.deleteMany();
    for (let i = 0; i < fixtures.length; i++) {
      const f = fixtures[i];
      await tx.scheduledFixture.create({
        data: {
          id: f.id,
          matchCode: f.matchCode,
          tournamentId: f.tournamentId,
          stage: f.stage,
          teamAId: f.teamAId ?? null,
          teamBId: f.teamBId ?? null,
          title: f.title,
          date: f.date,
          dateLabel: f.dateLabel,
          timeSlot: f.timeSlot,
          ground: f.ground,
          umpires: f.umpires,
          scorer: f.scorer,
          status: f.status,
          sortOrder: i,
        },
      });
    }

    await tx.matchRecord.deleteMany();
    for (let i = 0; i < matches.length; i++) {
      const m = matches[i];
      await tx.matchRecord.create({
        data: {
          id: m.id,
          matchNumber: m.matchNumber,
          tournamentId: m.tournamentId,
          tournamentName: m.tournamentName,
          teamAId: m.teamAId,
          teamBId: m.teamBId,
          teamAName: m.teamAName,
          teamACode: m.teamACode,
          teamBName: m.teamBName,
          teamBCode: m.teamBCode,
          ground: m.ground,
          scheduledTime: m.scheduledTime,
          status: m.status,
          oversLimit: m.oversLimit,
          currentInnings: m.currentInnings,
          tossWinner: m.tossWinner ?? null,
          tossDecision: m.tossDecision ?? null,
          innings1Json: JSON.stringify(m.innings1),
          innings2Json: JSON.stringify(m.innings2),
          resultJson: m.result ? JSON.stringify(m.result) : null,
          summaryNote: m.summaryNote,
          sortOrder: i,
        },
      });

      const pub = mapAdminMatchToPublic(m);
      await tx.publicMatch.upsert({
        where: { id: pub.id },
        create: {
          id: pub.id,
          tournamentId: pub.tournamentId,
          status: pub.status,
          shortTitle: pub.shortTitle,
          payloadJson: JSON.stringify(pub),
          sortOrder: i,
        },
        update: {
          tournamentId: pub.tournamentId,
          status: pub.status,
          shortTitle: pub.shortTitle,
          payloadJson: JSON.stringify(pub),
        },
      });
    }
  });

  return next;
}

export async function updateAdminMatch(matchId: string, m: MatchRecord): Promise<MatchRecord[] | null> {
  const config = await prisma.adminConfig.findUnique({ where: { id: 'singleton' } });
  if (!config || !config.initialized) return null;

  await prisma.$transaction(async (tx) => {
    await tx.matchRecord.upsert({
      where: { id: matchId },
      create: {
        id: m.id,
        matchNumber: m.matchNumber,
        tournamentId: m.tournamentId,
        tournamentName: m.tournamentName,
        teamAId: m.teamAId,
        teamBId: m.teamBId,
        teamAName: m.teamAName,
        teamACode: m.teamACode,
        teamBName: m.teamBName,
        teamBCode: m.teamBCode,
        ground: m.ground,
        scheduledTime: m.scheduledTime,
        status: m.status,
        oversLimit: m.oversLimit,
        currentInnings: m.currentInnings,
        tossWinner: m.tossWinner ?? null,
        tossDecision: m.tossDecision ?? null,
        innings1Json: JSON.stringify(m.innings1),
        innings2Json: JSON.stringify(m.innings2),
        resultJson: m.result ? JSON.stringify(m.result) : null,
        summaryNote: m.summaryNote,
      },
      update: {
        status: m.status,
        currentInnings: m.currentInnings,
        tossWinner: m.tossWinner ?? null,
        tossDecision: m.tossDecision ?? null,
        innings1Json: JSON.stringify(m.innings1),
        innings2Json: JSON.stringify(m.innings2),
        resultJson: m.result ? JSON.stringify(m.result) : null,
        summaryNote: m.summaryNote,
      },
    });

    const pub = mapAdminMatchToPublic(m);
    await tx.publicMatch.upsert({
      where: { id: pub.id },
      create: {
        id: pub.id,
        tournamentId: pub.tournamentId,
        status: pub.status,
        shortTitle: pub.shortTitle,
        payloadJson: JSON.stringify(pub),
      },
      update: {
        tournamentId: pub.tournamentId,
        status: pub.status,
        shortTitle: pub.shortTitle,
        payloadJson: JSON.stringify(pub),
      },
    });
  });

  const state = await getAdminState();
  return state?.matches ?? null;
}

export async function resetAllData(): Promise<void> {
  await prisma.$transaction([
    prisma.tournament.deleteMany(),
    prisma.team.deleteMany(),
    prisma.player.deleteMany(),
    prisma.ground.deleteMany(),
    prisma.scheduledFixture.deleteMany(),
    prisma.matchRecord.deleteMany(),
    prisma.publicMatch.deleteMany(),
    prisma.adminConfig.deleteMany(),
  ]);
}
