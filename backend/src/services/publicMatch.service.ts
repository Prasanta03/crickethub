import { prisma } from '../config/prisma.js';
import type { PublicMatch } from '../types/index.js';

export async function getPublicMatches(): Promise<PublicMatch[]> {
  const [rows, fixtures, teams, tournaments] = await Promise.all([
    prisma.publicMatch.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.scheduledFixture.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.team.findMany(),
    prisma.tournament.findMany(),
  ]);

  const existingMatches = rows.map((r) => JSON.parse(r.payloadJson) as PublicMatch);
  const existingIds = new Set(existingMatches.map((m) => m.id));
  const existingMatchNumbers = new Set(existingMatches.map((m) => m.stageLabel.split(' • ')[0]?.trim()));

  const teamById = new Map(teams.map((t) => [t.id, t]));
  const tourneyById = new Map(tournaments.map((t) => [t.id, t]));

  const upcomingFromFixtures: PublicMatch[] = [];
  for (const fx of fixtures) {
    if (!fx.teamAId || !fx.teamBId) continue;
    const matchId = `match-${fx.id}`;
    if (existingIds.has(matchId) || existingMatchNumbers.has(fx.matchCode)) continue;

    const teamA = teamById.get(fx.teamAId);
    const teamB = teamById.get(fx.teamBId);
    const tourney = tourneyById.get(fx.tournamentId);
    if (!teamA || !teamB) continue;

    upcomingFromFixtures.push({
      id: matchId,
      shortTitle: `${teamA.code} vs ${teamB.code}`,
      stageLabel: `${fx.matchCode} • ${fx.stage}`,
      venue: fx.ground,
      tournamentId: fx.tournamentId,
      tournamentName: tourney?.name ?? 'Tournament',
      dateNumber: fx.date.split('-')[2] ?? '',
      dateText: fx.dateLabel,
      timeText: fx.timeSlot,
      status: 'upcoming',
      statusText: `${fx.dateLabel} • ${fx.timeSlot}`,
      teamAId: teamA.id,
      teamAShort: teamA.code,
      teamAName: teamA.name,
      teamBId: teamB.id,
      teamBShort: teamB.code,
      teamBName: teamB.name,
      battingFirstId: teamA.id,
      currentBattingId: teamA.id,
      toss: 'Toss pending',
      umpires: fx.umpires,
      recentCommentary: [],
      overSummaries: [],
      innings: [],
      playingXI: { teamA: [], teamB: [] },
      bench: { teamA: [], teamB: [] },
    });
  }

  return [...existingMatches, ...upcomingFromFixtures];
}

export async function seedPublicMatchesIfEmpty(matches: PublicMatch[]): Promise<PublicMatch[]> {
  await prisma.$transaction(async (tx) => {
    for (let i = 0; i < matches.length; i++) {
      const m = matches[i];
      const existing = await tx.publicMatch.findUnique({ where: { id: m.id } });
      if (!existing) {
        await tx.publicMatch.create({
          data: {
            id: m.id,
            tournamentId: m.tournamentId,
            status: m.status,
            shortTitle: m.shortTitle,
            payloadJson: JSON.stringify(m),
            sortOrder: i,
          },
        });
      }
    }
  });
  return getPublicMatches();
}

export async function updatePublicMatches(matches: PublicMatch[]): Promise<PublicMatch[]> {
  await prisma.$transaction(async (tx) => {
    for (let i = 0; i < matches.length; i++) {
      const m = matches[i];
      await tx.publicMatch.upsert({
        where: { id: m.id },
        create: {
          id: m.id,
          tournamentId: m.tournamentId,
          status: m.status,
          shortTitle: m.shortTitle,
          payloadJson: JSON.stringify(m),
          sortOrder: i,
        },
        update: {
          tournamentId: m.tournamentId,
          status: m.status,
          shortTitle: m.shortTitle,
          payloadJson: JSON.stringify(m),
          sortOrder: i,
        },
      });
    }
  });
  return getPublicMatches();
}

export async function getPublicTournaments() {
  const rows = await prisma.tournament.findMany({ orderBy: { sortOrder: 'asc' } });
  return rows.map((t) => ({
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
  }));
}

export async function getPublicTeams() {
  const [teams, players, tournaments] = await Promise.all([
    prisma.team.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.player.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.tournament.findMany(),
  ]);
  const tourneyNameById = new Map(tournaments.map((t) => [t.id, t.name]));

  return teams.map((tm) => {
    const squad = players.filter((p) => p.teamId === tm.id);
    const captain = squad.find((p) => p.isCaptain)?.name ?? squad[0]?.name ?? 'TBD';
    return {
      id: tm.id,
      shortCode: tm.code,
      name: tm.name,
      captain,
      homeGround: tm.homeGround,
      tournamentId: tm.tournamentId,
      tournamentName: tourneyNameById.get(tm.tournamentId) ?? 'League',
      groupName: tm.groupName,
      squadCount: squad.length,
      players: squad.map((p) => ({
        id: p.id,
        name: p.name,
        jersey: p.jersey,
        role: p.role,
        battingStyle: p.battingStyle,
        bowlingStyle: p.bowlingStyle,
        isCaptain: p.isCaptain,
        isViceCaptain: p.isViceCaptain,
        avatarUrl: p.avatarUrl ?? '',
      })),
    };
  });
}

export async function getPublicLeaderboards() {
  const matchRows = await prisma.matchRecord.findMany();
  const battingMap = new Map<string, { playerId: string; name: string; runs: number; balls: number; fours: number; sixes: number }>();
  const bowlingMap = new Map<string, { playerId: string; name: string; wickets: number; runs: number; oversBalls: number }>();

  for (const row of matchRows) {
    const inn1 = JSON.parse(row.innings1Json) as {
      batters?: { playerId: string; name: string; runs: number; balls: number; fours: number; sixes: number }[];
      bowlers?: { playerId: string; name: string; wickets: number; runs: number; oversBalls: number }[];
    };
    const inn2 = JSON.parse(row.innings2Json) as {
      batters?: { playerId: string; name: string; runs: number; balls: number; fours: number; sixes: number }[];
      bowlers?: { playerId: string; name: string; wickets: number; runs: number; oversBalls: number }[];
    };

    for (const b of [...(inn1.batters ?? []), ...(inn2.batters ?? [])]) {
      const prev = battingMap.get(b.playerId) ?? { playerId: b.playerId, name: b.name, runs: 0, balls: 0, fours: 0, sixes: 0 };
      prev.runs += b.runs;
      prev.balls += b.balls;
      prev.fours += b.fours;
      prev.sixes += b.sixes;
      battingMap.set(b.playerId, prev);
    }

    for (const bw of [...(inn1.bowlers ?? []), ...(inn2.bowlers ?? [])]) {
      const prev = bowlingMap.get(bw.playerId) ?? { playerId: bw.playerId, name: bw.name, wickets: 0, runs: 0, oversBalls: 0 };
      prev.wickets += bw.wickets;
      prev.runs += bw.runs;
      prev.oversBalls += bw.oversBalls;
      bowlingMap.set(bw.playerId, prev);
    }
  }

  const orangeCap = Array.from(battingMap.values())
    .sort((a, b) => b.runs - a.runs)
    .slice(0, 10);
  const purpleCap = Array.from(bowlingMap.values())
    .sort((a, b) => b.wickets - a.wickets || a.runs - b.runs)
    .slice(0, 10);

  return { orangeCap, purpleCap };
}
