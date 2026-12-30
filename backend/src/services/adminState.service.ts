import { prisma } from '../config/prisma.js';
import type { AdminPersistedState, MatchRecord } from '../types/index.js';
import { mapAdminMatchToPublic } from '../utils/matchMapper.js';
import { publishMatchUpdate } from '../utils/realtime.js';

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
    if (tournaments.length > 0) {
      await tx.tournament.createMany({
        data: tournaments.map((t, i) => ({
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
        })),
      });
    }

    await tx.team.deleteMany();
    if (teams.length > 0) {
      await tx.team.createMany({
        data: teams.map((tm, i) => ({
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
        })),
      });
    }

    await tx.player.deleteMany();
    if (players.length > 0) {
      await tx.player.createMany({
        data: players.map((p, i) => ({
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
        })),
      });
    }

    await tx.ground.deleteMany();
    if (grounds.length > 0) {
      await tx.ground.createMany({
        data: grounds.map((g, i) => ({
          id: g.id,
          name: g.name,
          pitches: g.pitches,
          availability: g.availability,
          availabilityBadgeClass: g.availabilityBadgeClass,
          enabled: Boolean(g.enabled),
          sortOrder: i,
        })),
      });
    }

    await tx.scheduledFixture.deleteMany();
    if (fixtures.length > 0) {
      await tx.scheduledFixture.createMany({
        data: fixtures.map((f, i) => ({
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
        })),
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

      const teamPlayers = await tx.player.findMany({
      where: { teamId: { in: [m.teamAId, m.teamBId] } },
      orderBy: { sortOrder: 'asc' },
    });
    const pub = mapAdminMatchToPublic(m, {
      teamA: teamPlayers.filter((p) => p.teamId === m.teamAId),
      teamB: teamPlayers.filter((p) => p.teamId === m.teamBId),
    });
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

  const pub = await prisma.$transaction(async (tx) => {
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

    const teamPlayers = await tx.player.findMany({
      where: { teamId: { in: [m.teamAId, m.teamBId] } },
      orderBy: { sortOrder: 'asc' },
    });
    const mapped = mapAdminMatchToPublic(m, {
      teamA: teamPlayers.filter((p) => p.teamId === m.teamAId),
      teamB: teamPlayers.filter((p) => p.teamId === m.teamBId),
    });
    await tx.publicMatch.upsert({
      where: { id: mapped.id },
      create: {
        id: mapped.id,
        tournamentId: mapped.tournamentId,
        status: mapped.status,
        shortTitle: mapped.shortTitle,
        payloadJson: JSON.stringify(mapped),
      },
      update: {
        tournamentId: mapped.tournamentId,
        status: mapped.status,
        shortTitle: mapped.shortTitle,
        payloadJson: JSON.stringify(mapped),
      },
    });
    return mapped;
  });

  await publishMatchUpdate(pub);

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
