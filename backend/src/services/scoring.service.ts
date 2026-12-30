import { prisma } from '../config/prisma.js';
import type { BallEvent, MatchRecord } from '../types/index.js';
import { mapAdminMatchToPublic } from '../utils/matchMapper.js';
import { publishMatchUpdate } from '../utils/realtime.js';

export interface RecordBallInput {
  runs: number;
  isWicket?: boolean;
  isWide?: boolean;
  isNoBall?: boolean;
  isBye?: boolean;
  isLegBye?: boolean;
  dismissalText?: string;
  batterOutId?: string;
  newBatterId?: string;
  label?: string;
}

function hydrateMatchRow(row: {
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
  status: string;
  oversLimit: number;
  currentInnings: number;
  tossWinner: string | null;
  tossDecision: string | null;
  innings1Json: string;
  innings2Json: string;
  resultJson: string | null;
  summaryNote: string;
}): MatchRecord {
  return {
    id: row.id,
    matchNumber: row.matchNumber,
    tournamentId: row.tournamentId,
    tournamentName: row.tournamentName,
    teamAId: row.teamAId,
    teamBId: row.teamBId,
    teamAName: row.teamAName,
    teamACode: row.teamACode,
    teamBName: row.teamBName,
    teamBCode: row.teamBCode,
    ground: row.ground,
    scheduledTime: row.scheduledTime,
    status: row.status as MatchRecord['status'],
    oversLimit: row.oversLimit,
    currentInnings: (row.currentInnings === 2 ? 2 : 1) as 1 | 2,
    ...(row.tossWinner ? { tossWinner: row.tossWinner } : {}),
    ...(row.tossDecision ? { tossDecision: row.tossDecision as 'Bat' | 'Bowl' } : {}),
    innings1: JSON.parse(row.innings1Json) as MatchRecord['innings1'],
    innings2: JSON.parse(row.innings2Json) as MatchRecord['innings2'],
    ...(row.resultJson ? { result: JSON.parse(row.resultJson) as MatchRecord['result'] } : {}),
    summaryNote: row.summaryNote,
  };
}

export async function recordBallEvent(matchId: string, input: RecordBallInput): Promise<MatchRecord | null> {
  const row = await prisma.matchRecord.findUnique({ where: { id: matchId } });
  if (!row) return null;

  const m = hydrateMatchRow(row);
  const inn = m.innings2;
  const isWide = Boolean(input.isWide);
  const isNoBall = Boolean(input.isNoBall);
  const isBye = Boolean(input.isBye);
  const isLegBye = Boolean(input.isLegBye);
  const isWicket = Boolean(input.isWicket);
  const isLegal = !isWide && !isNoBall;
  const extraRuns = isWide || isNoBall ? 1 : 0;
  const totalRuns = input.runs + extraRuns;
  const batterRuns = isWide || isBye || isLegBye ? 0 : input.runs;

  const label =
    input.label ||
    (isWicket
      ? 'W'
      : isWide
        ? `Wd${input.runs > 0 ? `+${input.runs}` : ''}`
        : isNoBall
          ? `NB${input.runs > 0 ? `+${input.runs}` : ''}`
          : isBye
            ? `B${input.runs}`
            : isLegBye
              ? `LB${input.runs}`
              : String(input.runs));

  const ballEvent: BallEvent = {
    id: `ball-${Date.now()}`,
    label,
    runs: totalRuns,
    isWicket,
    isNoBall,
    isWide,
    isBye,
    isLegBye,
    batterId: inn.strikerId,
    bowlerId: inn.currentBowlerId,
    prevStrikerId: inn.strikerId,
    prevNonStrikerId: inn.nonStrikerId,
    prevFreeHit: inn.isFreeHit,
    ...(input.dismissalText ? { dismissalText: input.dismissalText } : {}),
    ...(input.batterOutId ? { batterOutId: input.batterOutId } : {}),
    ...(input.newBatterId ? { newBatterId: input.newBatterId } : {}),
  };

  inn.runs += totalRuns;
  if (isLegal) {
    inn.legalBalls += 1;
  }

  inn.batters = inn.batters.map((b) => {
    if (isWicket && b.playerId === (input.batterOutId || inn.strikerId)) {
      return {
        ...b,
        balls: isWide ? b.balls : b.balls + 1,
        isOut: true,
        dismissal: input.dismissalText || 'Out',
      };
    }
    if (b.playerId !== inn.strikerId) return b;
    return {
      ...b,
      runs: b.runs + batterRuns,
      balls: isWide ? b.balls : b.balls + 1,
      fours: b.fours + (batterRuns === 4 ? 1 : 0),
      sixes: b.sixes + (batterRuns === 6 ? 1 : 0),
    };
  });

  if (isWicket) {
    inn.wickets += 1;
    if (input.newBatterId) {
      const benchIdx = inn.benchBatters.findIndex((b) => b.id === input.newBatterId);
      if (benchIdx >= 0) {
        const [newBatter] = inn.benchBatters.splice(benchIdx, 1);
        inn.batters.push({
          playerId: newBatter.id,
          name: newBatter.name,
          runs: 0,
          balls: 0,
          fours: 0,
          sixes: 0,
          dismissal: 'not out',
          isOut: false,
        });
        if ((input.batterOutId || inn.strikerId) === inn.strikerId) {
          inn.strikerId = newBatter.id;
        } else {
          inn.nonStrikerId = newBatter.id;
        }
      }
    }
  } else if (input.runs % 2 === 1) {
    const tmp = inn.strikerId;
    inn.strikerId = inn.nonStrikerId;
    inn.nonStrikerId = tmp;
  }

  inn.bowlers = inn.bowlers.map((bw) => {
    if (bw.playerId !== inn.currentBowlerId) return bw;
    return {
      ...bw,
      oversBalls: isLegal ? bw.oversBalls + 1 : bw.oversBalls,
      runs: bw.runs + (isBye || isLegBye ? 0 : totalRuns),
      wickets: isWicket ? bw.wickets + 1 : bw.wickets,
    };
  });

  inn.isFreeHit = isNoBall;
  inn.thisOverBalls = [...inn.thisOverBalls, ballEvent];
  inn.history = [...inn.history, ballEvent];

  if (isLegal && inn.legalBalls % 6 === 0) {
    const tmp = inn.strikerId;
    inn.strikerId = inn.nonStrikerId;
    inn.nonStrikerId = tmp;
    inn.thisOverBalls = [];
  }

  const pub = await prisma.$transaction(async (tx) => {
    await tx.matchRecord.update({
      where: { id: matchId },
      data: {
        status: m.status,
        innings2Json: JSON.stringify(inn),
      },
    });
    const mapped = mapAdminMatchToPublic(m);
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

  return m;
}

export async function undoLastBallEvent(matchId: string): Promise<MatchRecord | null> {
  const row = await prisma.matchRecord.findUnique({ where: { id: matchId } });
  if (!row) return null;

  const m = hydrateMatchRow(row);
  const inn = m.innings2;
  const last = inn.history[inn.history.length - 1];
  if (!last) return m;

  const isLegal = !last.isWide && !last.isNoBall;
  const extraRuns = last.isWide || last.isNoBall ? 1 : 0;
  const rawRuns = Math.max(0, last.runs - extraRuns);
  const batterRuns = last.isWide || last.isBye || last.isLegBye ? 0 : rawRuns;

  inn.history = inn.history.slice(0, -1);
  if (inn.thisOverBalls.length > 0) {
    inn.thisOverBalls = inn.thisOverBalls.slice(0, -1);
  }
  inn.runs = Math.max(0, inn.runs - last.runs);
  if (isLegal && inn.legalBalls > 0) {
    inn.legalBalls -= 1;
  }
  inn.strikerId = last.prevStrikerId;
  inn.nonStrikerId = last.prevNonStrikerId;
  inn.isFreeHit = last.prevFreeHit;

  if (last.isWicket) {
    inn.wickets = Math.max(0, inn.wickets - 1);
    if (last.newBatterId) {
      const removed = inn.batters.find((b) => b.playerId === last.newBatterId);
      inn.batters = inn.batters.filter((b) => b.playerId !== last.newBatterId);
      if (removed) {
        inn.benchBatters.unshift({ id: removed.playerId, name: removed.name, avg: 25 });
      }
    }
  }

  inn.batters = inn.batters.map((b) => {
    if (last.isWicket && b.playerId === (last.batterOutId || last.batterId)) {
      return {
        ...b,
        balls: last.isWide ? b.balls : Math.max(0, b.balls - 1),
        isOut: false,
        dismissal: 'not out',
      };
    }
    if (b.playerId !== last.batterId) return b;
    return {
      ...b,
      runs: Math.max(0, b.runs - batterRuns),
      balls: last.isWide ? b.balls : Math.max(0, b.balls - 1),
      fours: Math.max(0, b.fours - (batterRuns === 4 ? 1 : 0)),
      sixes: Math.max(0, b.sixes - (batterRuns === 6 ? 1 : 0)),
    };
  });

  inn.bowlers = inn.bowlers.map((bw) => {
    if (bw.playerId !== last.bowlerId) return bw;
    return {
      ...bw,
      oversBalls: isLegal ? Math.max(0, bw.oversBalls - 1) : bw.oversBalls,
      runs: Math.max(0, bw.runs - (last.isBye || last.isLegBye ? 0 : last.runs)),
      wickets: last.isWicket ? Math.max(0, bw.wickets - 1) : bw.wickets,
    };
  });

  const pub = await prisma.$transaction(async (tx) => {
    await tx.matchRecord.update({
      where: { id: matchId },
      data: { innings2Json: JSON.stringify(inn) },
    });
    const mapped = mapAdminMatchToPublic(m);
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

  return m;
}
