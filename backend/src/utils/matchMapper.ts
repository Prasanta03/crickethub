import type { BallEvent, BatterStats, BowlerStats, MatchRecord, PublicMatch } from '../types/index.js';

function formatOvers(legalBalls: number): string {
  const overs = Math.floor(legalBalls / 6);
  const balls = legalBalls % 6;
  return `${overs}.${balls}`;
}

function calcRunRate(runs: number, legalBalls: number): string {
  if (legalBalls <= 0) return '0.00';
  return ((runs * 6) / legalBalls).toFixed(2);
}

function calcStrikeRate(runs: number, balls: number): string {
  if (balls <= 0) return '0.0';
  return ((runs * 100) / balls).toFixed(1);
}

function mapBallKind(ball: BallEvent): 'dot' | 'run' | 'boundary' | 'wicket' {
  if (ball.isWicket) return 'wicket';
  if (ball.runs === 4 || ball.runs === 6) return 'boundary';
  if (ball.runs === 0 && !ball.isWide && !ball.isNoBall) return 'dot';
  return 'run';
}

function mapBatterRow(b: BatterStats, strikerId?: string) {
  return {
    playerId: b.playerId,
    name: b.name,
    dismissal: b.isOut ? b.dismissal : 'not out',
    notOut: !b.isOut,
    onStrike: b.playerId === strikerId,
    runs: b.runs,
    balls: b.balls,
    fours: b.fours,
    sixes: b.sixes,
    sr: calcStrikeRate(b.runs, b.balls),
  };
}

function mapBowlerRow(bw: BowlerStats) {
  return {
    playerId: bw.playerId,
    name: bw.name,
    overs: formatOvers(bw.oversBalls),
    maidens: bw.maidens,
    runs: bw.runs,
    wickets: bw.wickets,
    economy: calcRunRate(bw.runs, bw.oversBalls),
  };
}

export interface SquadPlayerHint {
  id: string;
  name: string;
  role: string;
  isCaptain?: boolean;
}

export function mapAdminMatchToPublic(
  m: MatchRecord,
  squadHints?: { teamA: SquadPlayerHint[]; teamB: SquadPlayerHint[] },
): PublicMatch {
  const publicStatus: PublicMatch['status'] =
    m.status === 'completed'
      ? 'completed'
      : m.status === 'live' || m.status === 'innings-break'
        ? 'live'
        : 'upcoming';

  const inn1Overs = formatOvers(m.innings1.legalBalls);
  const inn2Overs = formatOvers(m.innings2.legalBalls);

  const isFirstInningsLive = m.currentInnings === 1 && m.status !== 'completed';
  const isInningsBreak = m.status === 'innings-break';
  const liveBattingIsTeamA = m.innings2.battingTeam === m.teamAName;
  const isTeamABattingInn1 = m.innings1.battingTeam === m.teamAName;

  const teamAScore = isFirstInningsLive
    ? liveBattingIsTeamA
      ? `${m.innings2.runs}/${m.innings2.wickets}`
      : undefined
    : isInningsBreak
      ? isTeamABattingInn1
        ? `${m.innings1.runs}/${m.innings1.wickets}`
        : undefined
      : isTeamABattingInn1
        ? `${m.innings1.runs}/${m.innings1.wickets}`
        : `${m.innings2.runs}/${m.innings2.wickets}`;
  const teamAOvers = isFirstInningsLive
    ? liveBattingIsTeamA
      ? `${inn2Overs} ov`
      : undefined
    : isInningsBreak
      ? isTeamABattingInn1
        ? `${inn1Overs} ov`
        : undefined
      : isTeamABattingInn1
        ? `${inn1Overs} ov`
        : `${inn2Overs} ov`;

  const teamBScore = isFirstInningsLive
    ? !liveBattingIsTeamA
      ? `${m.innings2.runs}/${m.innings2.wickets}`
      : undefined
    : isInningsBreak
      ? !isTeamABattingInn1
        ? `${m.innings1.runs}/${m.innings1.wickets}`
        : undefined
      : isTeamABattingInn1
        ? `${m.innings2.runs}/${m.innings2.wickets}`
        : `${m.innings1.runs}/${m.innings1.wickets}`;
  const teamBOvers = isFirstInningsLive
    ? !liveBattingIsTeamA
      ? `${inn2Overs} ov`
      : undefined
    : isInningsBreak
      ? !isTeamABattingInn1
        ? `${inn1Overs} ov`
        : undefined
      : isTeamABattingInn1
        ? `${inn2Overs} ov`
        : `${inn1Overs} ov`;

  const remainingBalls = Math.max(0, m.oversLimit * 6 - m.innings2.legalBalls);
  const runsNeeded = Math.max(0, m.innings2.target - m.innings2.runs);
  const crr = isInningsBreak
    ? calcRunRate(m.innings1.runs, m.innings1.legalBalls)
    : calcRunRate(m.innings2.runs, m.innings2.legalBalls);
  const rrr =
    m.currentInnings === 2 && !isInningsBreak && remainingBalls > 0 && runsNeeded > 0
      ? ((runsNeeded * 6) / remainingBalls).toFixed(2)
      : undefined;

  let statusText = m.summaryNote || m.scheduledTime;
  if (m.status === 'completed' && m.result?.headline) {
    statusText = m.result.headline;
  } else if (m.status === 'innings-break') {
    statusText = `Innings Break • Target ${m.innings2.target}`;
  } else if (m.status === 'live') {
    statusText =
      m.currentInnings === 2 && m.innings2.target > 0
        ? `${m.innings2.battingTeam} need ${runsNeeded} off ${remainingBalls} balls`
        : `${m.innings2.battingTeam} ${m.innings2.runs}/${m.innings2.wickets} (${inn2Overs} ov)`;
  }

  const thisOverBalls = isInningsBreak
    ? []
    : m.innings2.thisOverBalls.map((b) => ({
        label: b.label,
        kind: mapBallKind(b),
      }));

  const recentCommentary = isInningsBreak
    ? []
    : [...m.innings2.history]
    .slice(-18)
    .reverse()
    .map((b, idx) => {
      const ballNumber = m.innings2.history.length - idx;
      const overNum = Math.floor((ballNumber - 1) / 6);
      const ballInOver = ((ballNumber - 1) % 6) + 1;
      const batter = m.innings2.batters.find((bt) => bt.playerId === b.batterId)?.name ?? 'Batter';
      const bowler = m.innings2.bowlers.find((bw) => bw.playerId === b.bowlerId)?.name ?? 'Bowler';
      return {
        overBall: `${overNum}.${ballInOver}`,
        symbol: b.label,
        kind: mapBallKind(b),
        boldPrefix: b.isWicket ? 'WICKET!' : b.runs === 6 ? 'SIX!' : b.runs === 4 ? 'FOUR!' : undefined,
        text: b.isWicket
          ? `${bowler} to ${batter} — ${b.dismissalText || 'OUT!'}`
          : `${bowler} to ${batter}, ${b.runs} run${b.runs === 1 ? '' : 's'} (${b.label})`,
        isWicketText: b.isWicket,
      };
    });

  const currentOverNum = Math.floor(m.innings2.legalBalls / 6) + 1;
  const runsThisOver = m.innings2.thisOverBalls.reduce((sum, b) => sum + b.runs, 0);

  return {
    id: m.id,
    shortTitle: `${m.teamACode} vs ${m.teamBCode}`,
    stageLabel: `${m.matchNumber} • ${m.oversLimit} Overs`,
    venue: m.ground,
    tournamentId: m.tournamentId,
    tournamentName: m.tournamentName,
    dateNumber: 'LIVE',
    dateText: m.scheduledTime,
    timeText: m.scheduledTime,
    status: publicStatus,
    statusText,
    crr,
    rrr,
    teamAId: m.teamAId,
    teamAShort: m.teamACode,
    teamAName: m.teamAName,
    teamAScore: publicStatus === 'upcoming' ? undefined : teamAScore,
    teamAOvers: publicStatus === 'upcoming' ? undefined : teamAOvers,
    teamBId: m.teamBId,
    teamBShort: m.teamBCode,
    teamBName: m.teamBName,
    teamBScore: publicStatus === 'upcoming' ? undefined : teamBScore,
    teamBOvers: publicStatus === 'upcoming' ? undefined : teamBOvers,
    battingFirstId: isFirstInningsLive
      ? liveBattingIsTeamA
        ? m.teamAId
        : m.teamBId
      : isTeamABattingInn1
        ? m.teamAId
        : m.teamBId,
    currentBattingId: isInningsBreak
      ? isTeamABattingInn1
        ? m.teamAId
        : m.teamBId
      : liveBattingIsTeamA
        ? m.teamAId
        : m.teamBId,
    toss: m.tossWinner
      ? `${m.tossWinner} won the toss and elected to ${m.tossDecision?.toLowerCase() ?? 'bat'}`
      : 'Toss pending',
    umpires: 'League Official Panel',
    potm: m.result?.potmName
      ? {
          playerId: m.result.potmName.toLowerCase().replace(/\s+/g, '-'),
          name: m.result.potmName,
          teamName: m.result.winnerName,
          summary: m.result.headline,
          avatarUrl: '',
        }
      : undefined,
    thisOverTitle: `This over (${currentOverNum})`,
    thisOverSummary: `${runsThisOver} runs`,
    thisOverBalls,
    recentCommentary,
    overSummaries: [],
    innings: isFirstInningsLive
      ? [
          {
            teamId: liveBattingIsTeamA ? m.teamAId : m.teamBId,
            teamName: m.innings2.battingTeam,
            shortCode: liveBattingIsTeamA ? m.teamACode : m.teamBCode,
            scoreLabel: `${m.innings2.runs}/${m.innings2.wickets}`,
            oversLabel: `${inn2Overs} ov`,
            runRate: crr,
            batters: m.innings2.batters.map((b) => mapBatterRow(b, m.innings2.strikerId)),
            extrasTotal: 0,
            extrasDetail: '',
            didNotBat: m.innings2.benchBatters.map((b) => b.name).join(', '),
            fallOfWickets: [],
            bowlingTeamName: m.innings2.bowlingTeam,
            bowlers: m.innings2.bowlers.map(mapBowlerRow),
            partnerships: [],
          },
        ]
      : isInningsBreak
        ? [
            {
              teamId: isTeamABattingInn1 ? m.teamAId : m.teamBId,
              teamName: m.innings1.battingTeam,
              shortCode: isTeamABattingInn1 ? m.teamACode : m.teamBCode,
              scoreLabel: `${m.innings1.runs}/${m.innings1.wickets}`,
              oversLabel: `${inn1Overs} ov`,
              runRate: calcRunRate(m.innings1.runs, m.innings1.legalBalls),
              batters: m.innings1.batters.map((b) => mapBatterRow(b)),
              extrasTotal: parseInt(m.innings1.extrasText, 10) || 0,
              extrasDetail: m.innings1.extrasText.replace(/^\d+\s*/, ''),
              didNotBat: '',
              fallOfWickets: [],
              bowlingTeamName: isTeamABattingInn1 ? m.teamBName : m.teamAName,
              bowlers: m.innings1.bowlers.map(mapBowlerRow),
              partnerships: [],
            },
          ]
        : [
            {
              teamId: isTeamABattingInn1 ? m.teamAId : m.teamBId,
              teamName: m.innings1.battingTeam,
              shortCode: isTeamABattingInn1 ? m.teamACode : m.teamBCode,
              scoreLabel: `${m.innings1.runs}/${m.innings1.wickets}`,
              oversLabel: `${inn1Overs} ov`,
              runRate: calcRunRate(m.innings1.runs, m.innings1.legalBalls),
              batters: m.innings1.batters.map((b) => mapBatterRow(b)),
              extrasTotal: parseInt(m.innings1.extrasText, 10) || 0,
              extrasDetail: m.innings1.extrasText.replace(/^\d+\s*/, ''),
              didNotBat: '',
              fallOfWickets: [],
              bowlingTeamName: isTeamABattingInn1 ? m.teamBName : m.teamAName,
              bowlers: m.innings1.bowlers.map(mapBowlerRow),
              partnerships: [],
            },
            {
              teamId: isTeamABattingInn1 ? m.teamBId : m.teamAId,
              teamName: m.innings2.battingTeam,
              shortCode: isTeamABattingInn1 ? m.teamBCode : m.teamACode,
              scoreLabel: `${m.innings2.runs}/${m.innings2.wickets}`,
              oversLabel: `${inn2Overs} ov`,
              runRate: crr,
              batters: m.innings2.batters.map((b) => mapBatterRow(b, m.innings2.strikerId)),
              extrasTotal: 0,
              extrasDetail: '',
              didNotBat: m.innings2.benchBatters.map((b) => b.name).join(', '),
              fallOfWickets: [],
              bowlingTeamName: m.innings2.bowlingTeam,
              bowlers: m.innings2.bowlers.map(mapBowlerRow),
              partnerships: [],
            },
          ],
    playingXI: {
      teamA:
        squadHints?.teamA && squadHints.teamA.length > 0
          ? squadHints.teamA.slice(0, 11).map((p) => ({
              playerId: p.id,
              name: p.name,
              role: p.role,
              ...(p.isCaptain ? { badge: 'C' as const } : p.role === 'Wicket-keeper' ? { badge: 'WK' as const } : {}),
            }))
          : liveBattingIsTeamA
            ? [
                ...m.innings2.batters.map((b) => ({ playerId: b.playerId, name: b.name, role: 'Batter' })),
                ...m.innings2.benchBatters.map((b) => ({ playerId: b.id, name: b.name, role: 'Squad' })),
              ]
            : m.innings2.bowlers.map((bw) => ({ playerId: bw.playerId, name: bw.name, role: bw.style || 'Bowler' })),
      teamB:
        squadHints?.teamB && squadHints.teamB.length > 0
          ? squadHints.teamB.slice(0, 11).map((p) => ({
              playerId: p.id,
              name: p.name,
              role: p.role,
              ...(p.isCaptain ? { badge: 'C' as const } : p.role === 'Wicket-keeper' ? { badge: 'WK' as const } : {}),
            }))
          : !liveBattingIsTeamA
            ? [
                ...m.innings2.batters.map((b) => ({ playerId: b.playerId, name: b.name, role: 'Batter' })),
                ...m.innings2.benchBatters.map((b) => ({ playerId: b.id, name: b.name, role: 'Squad' })),
              ]
            : m.innings2.bowlers.map((bw) => ({ playerId: bw.playerId, name: bw.name, role: bw.style || 'Bowler' })),
    },
    bench: {
      teamA: [],
      teamB: [],
    },
  };
}
