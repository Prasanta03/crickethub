import React, { useMemo, useState } from 'react';
import { Icon } from '../../components/Icon';
import { useArena } from '../../context/ArenaContext';
import { BallEvent, BatterStats, BowlerStats, MatchRecord } from '../../types';

interface LiveScoringPageProps {
  matchId: string;
}

type ExtraType = 'Wide' | 'No ball' | 'Bye' | 'Leg bye';
type DismissalType =
  | 'Bowled'
  | 'Caught'
  | 'LBW'
  | 'Run out'
  | 'Stumped'
  | 'Hit wicket'
  | 'Retired out'
  | 'Other';

const DISMISSAL_TYPES: DismissalType[] = [
  'Bowled',
  'Caught',
  'LBW',
  'Run out',
  'Stumped',
  'Hit wicket',
  'Retired out',
  'Other',
];

function formatOvers(legalBalls: number): string {
  return `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`;
}

function getChipStyle(ball: BallEvent): string {
  if (ball.isWicket) {
    return 'w-9 h-9 rounded-full bg-wicket-red text-on-wicket-red flex items-center justify-center font-body text-label-md';
  }
  if (ball.isNoBall || ball.isWide) {
    return 'px-2.5 h-9 rounded-full bg-amber-container border border-amber-highlight text-on-amber-container flex items-center justify-center font-body text-label-md';
  }
  if (ball.runs === 4 || ball.runs === 6) {
    return 'w-9 h-9 rounded-full bg-primary-container border border-primary text-on-primary-container flex items-center justify-center font-body text-label-md';
  }
  return 'w-9 h-9 rounded-full bg-surface-subtle border border-outline-variant text-on-surface flex items-center justify-center font-body text-label-md';
}

export function LiveScoringPage({ matchId }: LiveScoringPageProps) {
  const { matches, players, updateMatch, navigate } = useArena();
  const match = matches.find((m) => m.id === matchId) ?? matches[0];
  const inn = match.innings2;

  const [paused, setPaused] = useState(false);
  const [extrasSheetOpen, setExtrasSheetOpen] = useState(false);
  const [extraType, setExtraType] = useState<ExtraType>('No ball');
  const [extraAddRuns, setExtraAddRuns] = useState(0);

  const [wicketSheetOpen, setWicketSheetOpen] = useState(false);
  const [dismissalType, setDismissalType] = useState<DismissalType>('Caught');
  const [batterOutId, setBatterOutId] = useState<string>(inn.strikerId);
  const [fielderName, setFielderName] = useState<string>('Anirudh Krishnan (WK)');
  const [wicketRunsCompleted, setWicketRunsCompleted] = useState<number>(0);
  const [battersCrossed, setBattersCrossed] = useState<boolean>(false);
  const [nextBatterId, setNextBatterId] = useState<string>(inn.benchBatters[0]?.id ?? '');

  const [endOverSheetOpen, setEndOverSheetOpen] = useState(false);
  const [selectedNextBowlerId, setSelectedNextBowlerId] = useState<string>('');

  const [changeBowlerOpen, setChangeBowlerOpen] = useState(false);
  const [retireBatterOpen, setRetireBatterOpen] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const striker = inn.batters.find((b) => b.playerId === inn.strikerId) ?? inn.batters[0];
  const nonStriker = inn.batters.find((b) => b.playerId === inn.nonStrikerId) ?? inn.batters[1] ?? inn.batters[0];
  const currentBowler = inn.bowlers.find((b) => b.playerId === inn.currentBowlerId) ?? inn.bowlers[0];

  const maxOversPerBowler = Math.max(2, Math.floor(match.oversLimit / 5));

  const crr = inn.legalBalls > 0 ? ((inn.runs * 6) / inn.legalBalls).toFixed(2) : '0.00';
  const totalBallsAllowed = match.oversLimit * 6;
  const ballsRemaining = Math.max(0, totalBallsAllowed - inn.legalBalls);
  const runsNeeded = inn.target > 0 ? Math.max(0, inn.target - inn.runs) : 0;
  const rrr =
    inn.target > 0 && ballsRemaining > 0 ? ((runsNeeded * 6) / ballsRemaining).toFixed(2) : '0.00';

  const currentOverNumber = Math.floor(inn.legalBalls / 6) + 1;
  const legalInThisOver = inn.legalBalls % 6;

  const fielderOptions = useMemo(() => {
    const bowlingPlayers = players.filter((p) => p.teamId === match.teamBId || p.teamId === match.teamAId);
    const names = Array.from(
      new Set([
        'Anirudh Krishnan (WK)',
        ...bowlingPlayers.slice(0, 6).map((p) => (p.role === 'Wicket-keeper' ? `${p.name} (WK)` : p.name)),
      ]),
    );
    return names;
  }, [players, match.teamAId, match.teamBId]);

  const availableBowlers: BowlerStats[] = useMemo(() => {
    const bowlingTeamId = inn.bowlingTeam === match.teamAName ? match.teamAId : match.teamBId;
    const squadPlayers = players.filter((p) => p.teamId === bowlingTeamId);
    const existingIds = new Set(inn.bowlers.map((b) => b.playerId));
    const extras: BowlerStats[] = squadPlayers
      .filter((p) => !existingIds.has(p.id))
      .map((p) => ({
        playerId: p.id,
        name: p.name,
        style: p.bowlingStyle || p.role,
        oversBalls: 0,
        maidens: 0,
        runs: 0,
        wickets: 0,
      }));
    return [...inn.bowlers, ...extras];
  }, [inn.bowlers, inn.bowlingTeam, match.teamAId, match.teamAName, match.teamBId, players]);

  const applyUpdate = (updater: (m: MatchRecord) => MatchRecord) => {
    updateMatch(match.id, updater);
  };

  const openEndOverWithDefault = (m: MatchRecord) => {
    const prevId = m.innings2.currentBowlerId;
    const eligible = m.innings2.bowlers.find(
      (b) => b.playerId !== prevId && Math.floor(b.oversBalls / 6) < maxOversPerBowler,
    );
    setSelectedNextBowlerId(eligible?.playerId ?? m.innings2.bowlers.find((b) => b.playerId !== prevId)?.playerId ?? prevId);
    setEndOverSheetOpen(true);
  };

  const handleRunBall = (runsScored: number) => {
    if (paused) return;
    let shouldOpenEndOver = false;
    let nextSnapshot: MatchRecord | null = null;

    applyUpdate((prev) => {
      const cur = prev.innings2;
      const newLegalBalls = cur.legalBalls + 1;
      const newRuns = cur.runs + runsScored;
      const event: BallEvent = {
        id: `b-${Date.now()}`,
        label: String(runsScored),
        runs: runsScored,
        isWicket: false,
        isNoBall: false,
        isWide: false,
        isBye: false,
        isLegBye: false,
        batterId: cur.strikerId,
        bowlerId: cur.currentBowlerId,
        prevStrikerId: cur.strikerId,
        prevNonStrikerId: cur.nonStrikerId,
        prevFreeHit: cur.isFreeHit,
      };

      const nextBatters: BatterStats[] = cur.batters.map((b) =>
        b.playerId === cur.strikerId
          ? {
              ...b,
              runs: b.runs + runsScored,
              balls: b.balls + 1,
              fours: b.fours + (runsScored === 4 ? 1 : 0),
              sixes: b.sixes + (runsScored === 6 ? 1 : 0),
            }
          : b,
      );

      const nextBowlers: BowlerStats[] = cur.bowlers.map((bw) =>
        bw.playerId === cur.currentBowlerId
          ? {
              ...bw,
              oversBalls: bw.oversBalls + 1,
              runs: bw.runs + runsScored,
            }
          : bw,
      );

      const swap = runsScored % 2 === 1;
      const nextStriker = swap ? cur.nonStrikerId : cur.strikerId;
      const nextNonStriker = swap ? cur.strikerId : cur.nonStrikerId;

      if (newLegalBalls % 6 === 0) {
        shouldOpenEndOver = true;
      }

      const updated: MatchRecord = {
        ...prev,
        innings2: {
          ...cur,
          runs: newRuns,
          legalBalls: newLegalBalls,
          strikerId: nextStriker,
          nonStrikerId: nextNonStriker,
          isFreeHit: false,
          batters: nextBatters,
          bowlers: nextBowlers,
          thisOverBalls: [...cur.thisOverBalls, event],
          history: [...cur.history, event],
        },
      };
      nextSnapshot = updated;
      return updated;
    });

    if (shouldOpenEndOver && nextSnapshot) {
      openEndOverWithDefault(nextSnapshot);
    }
  };

  const openExtrasSheetFor = (type: ExtraType) => {
    setExtraType(type);
    setExtraAddRuns(type === 'No ball' ? 4 : 0);
    setExtrasSheetOpen(true);
  };

  const handleConfirmExtras = () => {
    const base = extraType === 'Wide' || extraType === 'No ball' ? 1 : 0;
    const totalAdded = base + extraAddRuns;
    const isLegal = extraType === 'Bye' || extraType === 'Leg bye';
    let shouldOpenEndOver = false;
    let nextSnapshot: MatchRecord | null = null;

    applyUpdate((prev) => {
      const cur = prev.innings2;
      const newLegalBalls = cur.legalBalls + (isLegal ? 1 : 0);
      const newRuns = cur.runs + totalAdded;
      const prefix =
        extraType === 'Wide' ? 'WD' : extraType === 'No ball' ? 'NB' : extraType === 'Bye' ? 'B' : 'LB';
      const label =
        extraType === 'Wide' || extraType === 'No ball'
          ? extraAddRuns > 0
            ? `${prefix}+${extraAddRuns}`
            : prefix
          : `${prefix}${extraAddRuns}`;

      const event: BallEvent = {
        id: `b-${Date.now()}`,
        label,
        runs: totalAdded,
        isWicket: false,
        isNoBall: extraType === 'No ball',
        isWide: extraType === 'Wide',
        isBye: extraType === 'Bye',
        isLegBye: extraType === 'Leg bye',
        batterId: cur.strikerId,
        bowlerId: cur.currentBowlerId,
        prevStrikerId: cur.strikerId,
        prevNonStrikerId: cur.nonStrikerId,
        prevFreeHit: cur.isFreeHit,
      };

      const nextBatters: BatterStats[] = cur.batters.map((b) => {
        if (b.playerId !== cur.strikerId) return b;
        if (extraType === 'No ball') {
          return {
            ...b,
            runs: b.runs + extraAddRuns,
            balls: b.balls + 1,
            fours: b.fours + (extraAddRuns === 4 ? 1 : 0),
            sixes: b.sixes + (extraAddRuns === 6 ? 1 : 0),
          };
        }
        if (isLegal) {
          return { ...b, balls: b.balls + 1 };
        }
        return b;
      });

      const nextBowlers: BowlerStats[] = cur.bowlers.map((bw) => {
        if (bw.playerId !== cur.currentBowlerId) return bw;
        return {
          ...bw,
          oversBalls: bw.oversBalls + (isLegal ? 1 : 0),
          runs: bw.runs + (extraType === 'Wide' || extraType === 'No ball' ? totalAdded : 0),
        };
      });

      const swap = extraAddRuns % 2 === 1;
      if (isLegal && newLegalBalls % 6 === 0) {
        shouldOpenEndOver = true;
      }

      const updated: MatchRecord = {
        ...prev,
        innings2: {
          ...cur,
          runs: newRuns,
          legalBalls: newLegalBalls,
          strikerId: swap ? cur.nonStrikerId : cur.strikerId,
          nonStrikerId: swap ? cur.strikerId : cur.nonStrikerId,
          isFreeHit: extraType === 'No ball' ? true : isLegal ? false : cur.isFreeHit,
          batters: nextBatters,
          bowlers: nextBowlers,
          thisOverBalls: [...cur.thisOverBalls, event],
          history: [...cur.history, event],
        },
      };
      nextSnapshot = updated;
      return updated;
    });

    setExtrasSheetOpen(false);
    if (shouldOpenEndOver && nextSnapshot) {
      openEndOverWithDefault(nextSnapshot);
    }
  };

  const openWicketSheet = () => {
    setBatterOutId(inn.strikerId);
    setDismissalType('Caught');
    setWicketRunsCompleted(0);
    setBattersCrossed(false);
    setNextBatterId(inn.benchBatters[0]?.id ?? '');
    setWicketSheetOpen(true);
  };

  const handleConfirmWicket = () => {
    let shouldOpenEndOver = false;
    let nextSnapshot: MatchRecord | null = null;
    const bowlerCredit = dismissalType !== 'Run out' && dismissalType !== 'Retired out' && dismissalType !== 'Other';

    applyUpdate((prev) => {
      const cur = prev.innings2;
      const newLegalBalls = cur.legalBalls + (dismissalType === 'Retired out' ? 0 : 1);
      const newRuns = cur.runs + wicketRunsCompleted;
      const newWickets = Math.min(10, cur.wickets + 1);
      const bowlerObj = cur.bowlers.find((b) => b.playerId === cur.currentBowlerId);
      const bowlerLast = bowlerObj ? bowlerObj.name.split(' ').slice(-1)[0] : 'Bowler';
      const fielderShort = fielderName.replace(' (WK)', '').split(' ').slice(-1)[0];

      const dismissalText =
        dismissalType === 'Caught'
          ? `c ${fielderShort} b ${bowlerLast}`
          : dismissalType === 'Bowled'
            ? `b ${bowlerLast}`
            : dismissalType === 'LBW'
              ? `lbw b ${bowlerLast}`
              : dismissalType === 'Stumped'
                ? `st ${fielderShort} b ${bowlerLast}`
                : dismissalType === 'Run out'
                  ? `run out (${fielderShort})`
                  : dismissalType.toLowerCase();

      const incoming = cur.benchBatters.find((b) => b.id === nextBatterId) ?? cur.benchBatters[0];

      const event: BallEvent = {
        id: `b-${Date.now()}`,
        label: 'W',
        runs: wicketRunsCompleted,
        isWicket: true,
        isNoBall: false,
        isWide: false,
        isBye: false,
        isLegBye: false,
        batterId: cur.strikerId,
        bowlerId: cur.currentBowlerId,
        prevStrikerId: cur.strikerId,
        prevNonStrikerId: cur.nonStrikerId,
        prevFreeHit: cur.isFreeHit,
        dismissalText,
        batterOutId,
        newBatterId: incoming?.id,
      };

      let nextBatters = cur.batters.map((b) => {
        if (b.playerId === batterOutId) {
          return {
            ...b,
            runs: b.runs + (batterOutId === cur.strikerId ? wicketRunsCompleted : 0),
            balls: b.balls + (batterOutId === cur.strikerId ? 1 : 0),
            dismissal: dismissalText,
            isOut: true,
          };
        }
        if (b.playerId === cur.strikerId && batterOutId !== cur.strikerId) {
          return {
            ...b,
            runs: b.runs + wicketRunsCompleted,
            balls: b.balls + 1,
          };
        }
        return b;
      });

      let nextStrikerId = cur.strikerId;
      let nextNonStrikerId = cur.nonStrikerId;
      let nextBench = cur.benchBatters;

      if (incoming) {
        const newBatterRecord: BatterStats = {
          playerId: incoming.id,
          name: incoming.name,
          runs: 0,
          balls: 0,
          fours: 0,
          sixes: 0,
          dismissal: 'not out',
          isOut: false,
        };
        nextBatters = [...nextBatters, newBatterRecord];
        nextBench = cur.benchBatters.filter((b) => b.id !== incoming.id);
        if (batterOutId === cur.strikerId) {
          nextStrikerId = battersCrossed ? cur.nonStrikerId : incoming.id;
          nextNonStrikerId = battersCrossed ? incoming.id : cur.nonStrikerId;
        } else {
          nextStrikerId = battersCrossed ? incoming.id : cur.strikerId;
          nextNonStrikerId = battersCrossed ? cur.strikerId : incoming.id;
        }
      }

      const nextBowlers = cur.bowlers.map((bw) =>
        bw.playerId === cur.currentBowlerId
          ? {
              ...bw,
              oversBalls: bw.oversBalls + (dismissalType === 'Retired out' ? 0 : 1),
              runs: bw.runs + wicketRunsCompleted,
              wickets: bw.wickets + (bowlerCredit ? 1 : 0),
            }
          : bw,
      );

      if (newLegalBalls > 0 && newLegalBalls % 6 === 0 && dismissalType !== 'Retired out') {
        shouldOpenEndOver = true;
      }

      const updated: MatchRecord = {
        ...prev,
        innings2: {
          ...cur,
          runs: newRuns,
          wickets: newWickets,
          legalBalls: newLegalBalls,
          strikerId: nextStrikerId,
          nonStrikerId: nextNonStrikerId,
          isFreeHit: false,
          batters: nextBatters,
          bowlers: nextBowlers,
          benchBatters: nextBench,
          thisOverBalls: [...cur.thisOverBalls, event],
          history: [...cur.history, event],
        },
      };
      nextSnapshot = updated;
      return updated;
    });

    setWicketSheetOpen(false);
    if (shouldOpenEndOver && nextSnapshot) {
      openEndOverWithDefault(nextSnapshot);
    }
  };

  const handleStartNextOver = () => {
    if (!selectedNextBowlerId) return;
    const pickedBowler = availableBowlers.find((b) => b.playerId === selectedNextBowlerId);
    applyUpdate((prev) => {
      const exists = prev.innings2.bowlers.some((b) => b.playerId === selectedNextBowlerId);
      const nextBowlers =
        exists || !pickedBowler ? prev.innings2.bowlers : [...prev.innings2.bowlers, pickedBowler];
      return {
        ...prev,
        innings2: {
          ...prev.innings2,
          prevOverBowlerId: prev.innings2.currentBowlerId,
          currentBowlerId: selectedNextBowlerId,
          strikerId: prev.innings2.nonStrikerId,
          nonStrikerId: prev.innings2.strikerId,
          thisOverBalls: [],
          bowlers: nextBowlers,
        },
      };
    });
    setEndOverSheetOpen(false);
  };

  const handleUndoLastBall = () => {
    applyUpdate((prev) => {
      const cur = prev.innings2;
      const last = cur.history[cur.history.length - 1] ?? cur.thisOverBalls[cur.thisOverBalls.length - 1];
      if (!last) return prev;
      const isLegal = !last.isWide && !last.isNoBall;
      const runsToSubtract = last.runs;
      const batterRunsToSubtract = last.isWide || last.isBye || last.isLegBye ? 0 : last.runs;
      const bowlerRunsToSubtract = last.isBye || last.isLegBye ? 0 : last.runs;

      let nextBatters = cur.batters.map((b) => {
        if (b.playerId === last.batterId && !last.isWicket) {
          return {
            ...b,
            runs: Math.max(0, b.runs - batterRunsToSubtract),
            balls: Math.max(0, b.balls - (last.isWide ? 0 : 1)),
            fours: Math.max(0, b.fours - (batterRunsToSubtract === 4 ? 1 : 0)),
            sixes: Math.max(0, b.sixes - (batterRunsToSubtract === 6 ? 1 : 0)),
          };
        }
        if (last.isWicket && b.playerId === last.batterOutId) {
          return { ...b, isOut: false, dismissal: 'not out' };
        }
        return b;
      });

      let nextBench = cur.benchBatters;
      if (last.isWicket && last.newBatterId) {
        const removed = cur.batters.find((b) => b.playerId === last.newBatterId);
        if (removed) {
          nextBatters = nextBatters.filter((b) => b.playerId !== last.newBatterId);
          nextBench = [{ id: removed.playerId, name: removed.name, avg: 25.0 }, ...cur.benchBatters];
        }
      }

      const nextBowlers = cur.bowlers.map((bw) =>
        bw.playerId === last.bowlerId
          ? {
              ...bw,
              oversBalls: Math.max(0, bw.oversBalls - (isLegal ? 1 : 0)),
              runs: Math.max(0, bw.runs - bowlerRunsToSubtract),
              wickets: Math.max(0, bw.wickets - (last.isWicket ? 1 : 0)),
            }
          : bw,
      );

      return {
        ...prev,
        innings2: {
          ...cur,
          runs: Math.max(0, cur.runs - runsToSubtract),
          wickets: Math.max(0, cur.wickets - (last.isWicket ? 1 : 0)),
          legalBalls: Math.max(0, cur.legalBalls - (isLegal ? 1 : 0)),
          strikerId: last.prevStrikerId,
          nonStrikerId: last.prevNonStrikerId,
          isFreeHit: last.prevFreeHit,
          batters: nextBatters,
          bowlers: nextBowlers,
          benchBatters: nextBench,
          thisOverBalls: cur.thisOverBalls.slice(0, -1),
          history: cur.history.slice(0, -1),
        },
      };
    });
    setStatusNotice('Reverted last delivery.');
  };

  const handleSwapStrike = () => {
    applyUpdate((prev) => ({
      ...prev,
      innings2: {
        ...prev.innings2,
        strikerId: prev.innings2.nonStrikerId,
        nonStrikerId: prev.innings2.strikerId,
      },
    }));
  };

  const handlePenaltyRuns = () => {
    applyUpdate((prev) => ({
      ...prev,
      innings2: {
        ...prev.innings2,
        runs: prev.innings2.runs + 5,
      },
    }));
    setStatusNotice('Added +5 penalty runs to batting team.');
  };

  const handleRetireBatter = (retireId: string) => {
    applyUpdate((prev) => {
      const cur = prev.innings2;
      const incoming = cur.benchBatters[0];
      if (!incoming) return prev;
      const nextBatters = [
        ...cur.batters.map((b) => (b.playerId === retireId ? { ...b, dismissal: 'retired hurt', isOut: true } : b)),
        {
          playerId: incoming.id,
          name: incoming.name,
          runs: 0,
          balls: 0,
          fours: 0,
          sixes: 0,
          dismissal: 'not out',
          isOut: false,
        },
      ];
      return {
        ...prev,
        innings2: {
          ...cur,
          strikerId: retireId === cur.strikerId ? incoming.id : cur.strikerId,
          nonStrikerId: retireId === cur.nonStrikerId ? incoming.id : cur.nonStrikerId,
          batters: nextBatters,
          benchBatters: cur.benchBatters.slice(1),
        },
      };
    });
    setRetireBatterOpen(false);
    setStatusNotice('Retired batter replaced at the crease.');
  };

  const handleEndInnings = () => {
    if (match.currentInnings === 1) {
      applyUpdate((prev) => {
        const wides = prev.innings2.history.filter((b) => b.isWide).reduce((s, b) => s + b.runs, 0);
        const noBalls = prev.innings2.history.filter((b) => b.isNoBall).length;
        const byes = prev.innings2.history.filter((b) => b.isBye).reduce((s, b) => s + b.runs, 0);
        const legByes = prev.innings2.history.filter((b) => b.isLegBye).reduce((s, b) => s + b.runs, 0);
        const totalExtras = wides + noBalls + byes + legByes;
        const extrasText =
          totalExtras > 0 ? `${totalExtras} (w ${wides}, nb ${noBalls}, b ${byes}, lb ${legByes})` : '0 extras';

        return {
          ...prev,
          status: 'innings-break',
          currentInnings: 2,
          summaryNote: `${prev.innings2.battingTeam} ${prev.innings2.runs}/${prev.innings2.wickets}`,
          innings1: {
            battingTeam: prev.innings2.battingTeam,
            runs: prev.innings2.runs,
            wickets: prev.innings2.wickets,
            legalBalls: prev.innings2.legalBalls,
            extrasText,
            powerplayText: `${Math.min(prev.innings2.runs, 48)}/1`,
            batters: prev.innings2.batters,
            bowlers: prev.innings2.bowlers,
          },
          innings2: {
            battingTeam: prev.innings2.bowlingTeam,
            bowlingTeam: prev.innings2.battingTeam,
            runs: 0,
            wickets: 0,
            legalBalls: 0,
            target: prev.innings2.runs + 1,
            dlsRevised: false,
            strikerId: '',
            nonStrikerId: '',
            currentBowlerId: '',
            prevOverBowlerId: '',
            isFreeHit: false,
            thisOverBalls: [],
            history: [],
            batters: [],
            bowlers: [],
            benchBatters: [],
          },
        };
      });
      navigate({ page: 'innings-break', matchId: match.id });
    } else {
      applyUpdate((prev) => {
        const cur = prev.innings2;
        const target = cur.target || prev.innings1.runs + 1;
        const chased = cur.runs >= target;
        const tied = cur.runs === target - 1;
        const winnerName = chased ? cur.battingTeam : cur.bowlingTeam;
        const marginValue = chased ? Math.max(1, 10 - cur.wickets) : Math.max(1, target - 1 - cur.runs);
        const marginUnit = chased ? ('wickets' as const) : ('runs' as const);
        const headline = tied
          ? 'Match tied'
          : `${winnerName} won by ${marginValue} ${marginUnit}`;

        return {
          ...prev,
          status: 'completed',
          summaryNote: headline,
          result: {
            outcomeType: tied ? 'tie' : 'win',
            winnerName,
            marginValue,
            marginUnit,
            headline,
            potmName: cur.batters[0]?.name ?? 'Aditya Verma',
            published: false,
          },
        };
      });
      navigate({ page: 'match-result', matchId: match.id });
    }
  };

  const overRuns = inn.thisOverBalls.reduce((sum, b) => sum + b.runs, 0);
  const overWickets = inn.thisOverBalls.filter((b) => b.isWicket).length;
  const overBoundaries = inn.thisOverBalls.filter((b) => b.runs === 4 || b.runs === 6).length;

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-background max-w-4xl mx-auto">
      {/* Top Scoreboard Bar */}
      <header className="sticky top-0 z-20 bg-surface border-b border-outline-variant px-4 py-3 flex flex-col gap-3 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate({ page: 'dashboard' })}
              aria-label="Back to Dashboard"
              className="w-8 h-8 rounded bg-surface-subtle text-on-surface flex items-center justify-center hover:bg-outline-variant/40 cursor-pointer"
            >
              <Icon name="arrow_back" className="text-[18px]" />
            </button>
            <div className="flex flex-col">
              <span className="font-body text-title-md text-on-surface leading-tight">
                {match.teamAName} vs {match.teamBName}
              </span>
              <span className="font-body text-body-sm text-on-surface-variant">
                {match.currentInnings === 2 ? '2nd Innings' : '1st Innings'} • {match.tournamentName}
              </span>
            </div>
          </div>

          <span
            role="status"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full shrink-0 ${
              paused ? 'bg-amber-container text-on-amber-container' : 'bg-wicket-red text-on-wicket-red'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${paused ? 'bg-on-amber-container' : 'bg-on-wicket-red'}`}
              aria-hidden="true"
            />
            <span className="font-body text-label-sm uppercase">{paused ? 'PAUSED' : 'LIVE'}</span>
          </span>
        </div>

        {/* Score, Overs, CRR, Target & RRR */}
        <div className="flex flex-wrap items-baseline justify-between gap-4 pt-1 border-t border-outline-variant">
          <div className="flex items-baseline gap-3 tabular-nums">
            <span className="font-headline text-display-lg-mobile md:text-display-lg text-on-surface">
              {inn.runs}/<span className="text-wicket-red">{inn.wickets}</span>
            </span>
            <span className="font-body text-title-lg text-on-surface-variant">({formatOvers(inn.legalBalls)} ov)</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 tabular-nums">
            <div className="px-2.5 py-1 rounded bg-surface-subtle">
              <span className="font-body text-label-md text-on-surface">CRR {crr}</span>
            </div>
            {inn.target > 0 && (
              <>
                <div className="px-2.5 py-1 rounded bg-primary-container text-on-primary-container">
                  <span className="font-body text-label-md">
                    Target {inn.target} • RRR {rrr}
                  </span>
                </div>
                <span className="font-body text-label-md text-primary">
                  {runsNeeded === 0 ? 'Target reached' : `Need ${runsNeeded} off ${ballsRemaining}`}
                </span>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Scoring Workspace */}
      <main className="flex-1 p-4 flex flex-col gap-4">
        {statusNotice && (
          <div
            role="status"
            className="bg-primary-container border border-primary/30 text-on-primary-container rounded px-4 py-2 flex items-center justify-between gap-2"
          >
            <span className="font-body text-body-sm">{statusNotice}</span>
            <button type="button" onClick={() => setStatusNotice(null)} className="cursor-pointer">
              <Icon name="close" className="text-[16px]" />
            </button>
          </div>
        )}

        {/* Free Hit Banner */}
        {inn.isFreeHit && (
          <section
            role="status"
            className="bg-amber-container border border-amber-highlight text-on-amber-container rounded px-4 py-2.5 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5">
              <Icon name="bolt" className="text-[20px] text-on-amber-container shrink-0" />
              <span className="font-body text-label-md text-on-amber-container">
                FREE HIT NEXT BALL — Previous delivery was a No ball
              </span>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-amber-highlight text-on-amber-highlight shrink-0">
              <span className="font-body text-label-sm uppercase">Free Hit</span>
            </span>
          </section>
        )}

        {/* Batters & Current Bowler */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
          {/* Batters Card */}
          <div className="md:col-span-7 bg-surface border border-outline-variant rounded overflow-hidden shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-subtle border-b border-outline-variant">
                <tr>
                  <th scope="col" className="px-4 py-2.5 text-on-surface-variant">
                    <span className="font-body text-label-sm">Batter</span>
                  </th>
                  <th scope="col" className="px-2.5 py-2.5 text-right text-on-surface-variant">
                    <span className="font-body text-label-sm">R</span>
                  </th>
                  <th scope="col" className="px-2.5 py-2.5 text-right text-on-surface-variant">
                    <span className="font-body text-label-sm">B</span>
                  </th>
                  <th scope="col" className="px-2.5 py-2.5 text-right text-on-surface-variant">
                    <span className="font-body text-label-sm">4s</span>
                  </th>
                  <th scope="col" className="px-2.5 py-2.5 text-right text-on-surface-variant">
                    <span className="font-body text-label-sm">6s</span>
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-right text-on-surface-variant">
                    <span className="font-body text-label-sm">SR</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant tabular-nums">
                {striker && (
                  <tr className="bg-primary-container/25">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-primary shrink-0" aria-hidden="true" />
                        <span className="font-body text-title-md text-on-surface">{striker.name} *</span>
                      </div>
                    </td>
                    <td className="px-2.5 py-3 text-right font-body text-title-md text-on-surface">{striker.runs}</td>
                    <td className="px-2.5 py-3 text-right font-body text-body-md text-on-surface-variant">
                      {striker.balls}
                    </td>
                    <td className="px-2.5 py-3 text-right font-body text-body-md text-on-surface-variant">
                      {striker.fours}
                    </td>
                    <td className="px-2.5 py-3 text-right font-body text-body-md text-on-surface-variant">
                      {striker.sixes}
                    </td>
                    <td className="px-4 py-3 text-right font-body text-body-md text-on-surface">
                      {striker.balls > 0 ? ((striker.runs * 100) / striker.balls).toFixed(1) : '0.0'}
                    </td>
                  </tr>
                )}
                {nonStriker && nonStriker.playerId !== striker?.playerId && (
                  <tr>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2 pl-4">
                        <span className="font-body text-body-md text-on-surface">{nonStriker.name}</span>
                      </div>
                    </td>
                    <td className="px-2.5 py-3 text-right font-body text-title-md text-on-surface">
                      {nonStriker.runs}
                    </td>
                    <td className="px-2.5 py-3 text-right font-body text-body-md text-on-surface-variant">
                      {nonStriker.balls}
                    </td>
                    <td className="px-2.5 py-3 text-right font-body text-body-md text-on-surface-variant">
                      {nonStriker.fours}
                    </td>
                    <td className="px-2.5 py-3 text-right font-body text-body-md text-on-surface-variant">
                      {nonStriker.sixes}
                    </td>
                    <td className="px-4 py-3 text-right font-body text-body-md text-on-surface-variant">
                      {nonStriker.balls > 0 ? ((nonStriker.runs * 100) / nonStriker.balls).toFixed(1) : '0.0'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Current Bowler Card */}
          <div className="md:col-span-5 bg-surface border border-outline-variant rounded overflow-hidden shadow-sm flex flex-col justify-between">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-subtle border-b border-outline-variant">
                <tr>
                  <th scope="col" className="px-4 py-2.5 text-on-surface-variant">
                    <span className="font-body text-label-sm">Bowler</span>
                  </th>
                  <th scope="col" className="px-2.5 py-2.5 text-right text-on-surface-variant">
                    <span className="font-body text-label-sm">O</span>
                  </th>
                  <th scope="col" className="px-2.5 py-2.5 text-right text-on-surface-variant">
                    <span className="font-body text-label-sm">M</span>
                  </th>
                  <th scope="col" className="px-2.5 py-2.5 text-right text-on-surface-variant">
                    <span className="font-body text-label-sm">R</span>
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-right text-on-surface-variant">
                    <span className="font-body text-label-sm">W</span>
                  </th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {currentBowler && (
                  <tr>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-col">
                        <span className="font-body text-title-md text-on-surface">{currentBowler.name}</span>
                        <span className="font-body text-body-sm text-on-surface-variant">{currentBowler.style}</span>
                      </div>
                    </td>
                    <td className="px-2.5 py-3.5 text-right font-body text-body-md text-on-surface">
                      {formatOvers(currentBowler.oversBalls)}
                    </td>
                    <td className="px-2.5 py-3.5 text-right font-body text-body-md text-on-surface-variant">
                      {currentBowler.maidens}
                    </td>
                    <td className="px-2.5 py-3.5 text-right font-body text-body-md text-on-surface">
                      {currentBowler.runs}
                    </td>
                    <td className="px-4 py-3.5 text-right font-body text-title-md text-wicket-red">
                      {currentBowler.wickets}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* This Over Row of Ball Chips */}
        <section
          aria-label="This over"
          className="bg-surface border border-outline-variant rounded p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-sm"
        >
          <span className="font-body text-label-md text-on-surface-variant tabular-nums">
            This over ({currentOverNumber}
            {currentOverNumber === 1 ? 'st' : currentOverNumber === 2 ? 'nd' : currentOverNumber === 3 ? 'rd' : 'th'})
          </span>
          <div className="flex flex-wrap items-center gap-2 tabular-nums">
            {inn.thisOverBalls.map((ball) => (
              <span key={ball.id} className={getChipStyle(ball)}>
                {ball.label}
              </span>
            ))}
            {legalInThisOver < 6 && (
              <span className="w-9 h-9 rounded-full border border-dashed border-outline text-on-surface-variant flex items-center justify-center font-body text-label-md">
                •
              </span>
            )}
          </div>
        </section>

        {/* Fast One-Tap Ball-by-Ball Keypad */}
        <section
          aria-label="Scoring keypad"
          className="bg-surface border border-outline-variant rounded p-4 flex flex-col gap-3 shadow-sm"
        >
          {/* Runs 0-6 */}
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-2.5">
            {[0, 1, 2, 3, 4, 5, 6].map((val) => {
              const style =
                val === 0
                  ? 'bg-surface-subtle border border-outline-variant text-on-surface hover:bg-outline-variant/40'
                  : val === 4
                    ? 'bg-primary-container border border-primary text-on-primary-container hover:opacity-90'
                    : val === 6
                      ? 'col-span-2 sm:col-span-1 bg-primary text-on-primary hover:bg-primary-hover shadow-sm'
                      : 'bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle';

              return (
                <button
                  key={val}
                  type="button"
                  disabled={paused}
                  onClick={() => handleRunBall(val)}
                  className={`min-h-[60px] rounded active:scale-95 transition-transform duration-state-change cursor-pointer flex items-center justify-center disabled:opacity-50 ${style}`}
                >
                  <span className="font-headline text-headline-md tabular-nums">{val}</span>
                </button>
              );
            })}
          </div>

          {/* Extras & Wicket */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            <button
              type="button"
              disabled={paused}
              onClick={() => openExtrasSheetFor('Wide')}
              className="min-h-[52px] rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle cursor-pointer flex items-center justify-center disabled:opacity-50"
            >
              <span className="font-body text-label-lg">Wide</span>
            </button>
            <button
              type="button"
              disabled={paused}
              onClick={() => openExtrasSheetFor('No ball')}
              className="min-h-[52px] rounded bg-amber-container border border-amber-highlight text-on-amber-container hover:opacity-90 cursor-pointer flex items-center justify-center disabled:opacity-50"
            >
              <span className="font-body text-label-lg">No ball</span>
            </button>
            <button
              type="button"
              disabled={paused}
              onClick={() => openExtrasSheetFor('Bye')}
              className="min-h-[52px] rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle cursor-pointer flex items-center justify-center disabled:opacity-50"
            >
              <span className="font-body text-label-lg">Bye</span>
            </button>
            <button
              type="button"
              disabled={paused}
              onClick={() => openExtrasSheetFor('Leg bye')}
              className="min-h-[52px] rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle cursor-pointer flex items-center justify-center disabled:opacity-50"
            >
              <span className="font-body text-label-lg">Leg bye</span>
            </button>
            <button
              type="button"
              disabled={paused}
              onClick={openWicketSheet}
              className="col-span-2 sm:col-span-1 min-h-[52px] rounded bg-wicket-red text-on-wicket-red hover:opacity-90 cursor-pointer flex items-center justify-center shadow-sm disabled:opacity-50"
            >
              <span className="font-body text-label-lg">Wicket</span>
            </button>
          </div>
        </section>

        {/* Secondary Actions */}
        <section aria-label="Match controls" className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleUndoLastBall}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle cursor-pointer"
          >
            <Icon name="undo" className="text-[18px]" />
            <span className="font-body text-label-md whitespace-nowrap">Undo last ball</span>
          </button>
          <button
            type="button"
            onClick={handleSwapStrike}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle cursor-pointer"
          >
            <Icon name="swap_horiz" className="text-[18px]" />
            <span className="font-body text-label-md whitespace-nowrap">Swap strike</span>
          </button>
          <button
            type="button"
            onClick={() => setChangeBowlerOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle cursor-pointer"
          >
            <Icon name="sports_baseball" className="text-[18px]" />
            <span className="font-body text-label-md whitespace-nowrap">Change bowler</span>
          </button>
          <button
            type="button"
            onClick={() => setRetireBatterOpen(true)}
            className="px-3.5 py-2 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle cursor-pointer"
          >
            <span className="font-body text-label-md whitespace-nowrap">Retire batter</span>
          </button>
          <button
            type="button"
            onClick={handlePenaltyRuns}
            className="px-3.5 py-2 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle cursor-pointer"
          >
            <span className="font-body text-label-md whitespace-nowrap">Penalty runs</span>
          </button>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="px-3.5 py-2 rounded bg-amber-container text-on-amber-container border border-amber-highlight cursor-pointer"
          >
            <span className="font-body text-label-md whitespace-nowrap">{paused ? 'Resume' : 'Pause'}</span>
          </button>
          <button
            type="button"
            onClick={handleEndInnings}
            className="px-3.5 py-2 rounded bg-red-container text-on-red-container border border-wicket-red cursor-pointer"
          >
            <span className="font-body text-label-md whitespace-nowrap">End innings</span>
          </button>
        </section>
      </main>

      {/* BOTTOM SHEET 1: EXTRAS */}
      {extrasSheetOpen && (
        <div className="fixed inset-0 z-40 flex flex-col justify-end">
          <div className="fixed inset-0 bg-on-surface/40" onClick={() => setExtrasSheetOpen(false)} />
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="extras-sheet-title"
            className="relative z-10 w-full max-w-3xl mx-auto bg-surface border-t border-x border-outline-variant rounded-t-lg shadow-xl p-6 flex flex-col gap-5 max-h-[90vh] overflow-y-auto"
          >
            <header className="flex items-center justify-between pb-3 border-b border-outline-variant">
              <div className="flex flex-col">
                <h2 id="extras-sheet-title" className="font-headline text-headline-md text-on-surface">
                  Record extras
                </h2>
                <span className="font-body text-body-sm text-on-surface-variant">
                  Select extra type and any additional runs scored on the delivery.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setExtrasSheetOpen(false)}
                aria-label="Close sheet"
                className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle cursor-pointer"
              >
                <Icon name="close" />
              </button>
            </header>

            <div className="flex flex-col gap-2">
              <span className="font-body text-label-md text-on-surface">Extra type</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {(['Wide', 'No ball', 'Bye', 'Leg bye'] as ExtraType[]).map((t) => {
                  const active = extraType === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setExtraType(t)}
                      className={`py-3 px-3 rounded cursor-pointer transition-colors duration-state-change ${
                        active
                          ? 'border-2 border-amber-highlight bg-amber-container text-on-amber-container'
                          : 'border border-outline-variant bg-surface text-on-surface hover:bg-surface-subtle'
                      }`}
                    >
                      <span className="font-body text-label-lg">{t}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="font-body text-label-md text-on-surface">Additional runs scored</span>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                {[0, 1, 2, 3, 4, 6].map((r) => {
                  const active = extraAddRuns === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setExtraAddRuns(r)}
                      className={`min-h-[52px] rounded font-headline text-headline-md tabular-nums cursor-pointer ${
                        active
                          ? 'border-2 border-primary bg-primary-container text-on-primary-container'
                          : 'border border-outline-variant bg-surface text-on-surface hover:bg-surface-subtle'
                      }`}
                    >
                      +{r}
                    </button>
                  );
                })}
              </div>
            </div>

            {(() => {
              const base = extraType === 'Wide' || extraType === 'No ball' ? 1 : 0;
              const total = base + extraAddRuns;
              return (
                <>
                  <div className="p-4 rounded bg-primary-container/50 border border-primary/30 flex flex-wrap items-center justify-between gap-3 tabular-nums">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-body text-label-md text-on-primary-container">Total added to score</span>
                      <span className="font-body text-body-sm text-on-surface-variant">
                        {base > 0 ? `${extraType} penalty (${base})` : extraType} + Additional runs ({extraAddRuns})
                      </span>
                    </div>
                    <span className="font-headline text-headline-lg text-primary">
                      +{total} {total === 1 ? 'run' : 'runs'}
                    </span>
                  </div>

                  <footer className="flex items-center justify-end gap-3 pt-2 border-t border-outline-variant">
                    <button
                      type="button"
                      onClick={() => setExtrasSheetOpen(false)}
                      className="px-4 py-2.5 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle cursor-pointer"
                    >
                      <span className="font-body text-label-md">Cancel</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmExtras}
                      className="px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-hover shadow-sm cursor-pointer"
                    >
                      <span className="font-body text-label-lg tabular-nums">
                        Add +{total} {total === 1 ? 'run' : 'runs'}
                      </span>
                    </button>
                  </footer>
                </>
              );
            })()}
          </section>
        </div>
      )}

      {/* BOTTOM SHEET 2: WICKET */}
      {wicketSheetOpen && (
        <div className="fixed inset-0 z-40 flex flex-col justify-end">
          <div className="fixed inset-0 bg-on-surface/40" onClick={() => setWicketSheetOpen(false)} />
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="wicket-sheet-title"
            className="relative z-10 w-full max-w-3xl mx-auto bg-surface border-t border-x border-outline-variant rounded-t-lg shadow-xl p-6 flex flex-col gap-5 max-h-[92vh] overflow-y-auto"
          >
            <header className="flex items-center justify-between pb-3 border-b border-outline-variant">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-full bg-red-container text-wicket-red flex items-center justify-center">
                  <Icon name="sports_cricket" />
                </span>
                <div className="flex flex-col">
                  <h2 id="wicket-sheet-title" className="font-headline text-headline-md text-on-surface">
                    Record wicket
                  </h2>
                  <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                    Over {formatOvers(inn.legalBalls + 1)} • Bowler: {currentBowler?.name}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setWicketSheetOpen(false)}
                aria-label="Close sheet"
                className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle cursor-pointer"
              >
                <Icon name="close" />
              </button>
            </header>

            {/* 1. Dismissal Type */}
            <div className="flex flex-col gap-2">
              <span className="font-body text-label-md text-on-surface">Dismissal type</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {DISMISSAL_TYPES.map((type) => {
                  const active = dismissalType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setDismissalType(type)}
                      className={`py-2.5 px-3 rounded border cursor-pointer transition-colors duration-state-change ${
                        active
                          ? 'border-wicket-red bg-wicket-red text-on-wicket-red'
                          : 'border-outline-variant bg-surface text-on-surface hover:bg-surface-subtle'
                      }`}
                    >
                      <span className="font-body text-label-md">{type}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Batter Out */}
            <div className="flex flex-col gap-2">
              <span className="font-body text-label-md text-on-surface">Batter out</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[striker, nonStriker]
                  .filter((b): b is BatterStats => Boolean(b))
                  .map((b) => {
                    const active = batterOutId === b.playerId;
                    return (
                      <button
                        key={b.playerId}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setBatterOutId(b.playerId)}
                        className={`p-3 rounded text-left flex items-center justify-between cursor-pointer ${
                          active
                            ? 'border-2 border-wicket-red bg-red-container/40'
                            : 'border border-outline-variant bg-surface hover:bg-surface-subtle'
                        }`}
                      >
                        <span className="font-body text-title-md text-on-surface">
                          {b.name}
                          {b.playerId === inn.strikerId ? ' *' : ''}
                        </span>
                        <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                          {b.runs} ({b.balls})
                        </span>
                      </button>
                    );
                  })}
              </div>
            </div>

            {/* 3. Fielder, Runs Completed, Crossed */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="fielder-select" className="font-body text-label-md text-on-surface">
                  Fielder
                </label>
                <select
                  id="fielder-select"
                  value={fielderName}
                  onChange={(e) => setFielderName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  {fielderOptions.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="font-body text-label-md text-on-surface">Runs completed</span>
                <div className="grid grid-cols-4 gap-2">
                  {[0, 1, 2, 3].map((r) => {
                    const active = wicketRunsCompleted === r;
                    return (
                      <button
                        key={r}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setWicketRunsCompleted(r)}
                        className={`py-2 rounded border font-body text-label-md tabular-nums cursor-pointer ${
                          active
                            ? 'border-primary bg-primary text-on-primary'
                            : 'border-outline-variant bg-surface text-on-surface hover:bg-surface-subtle'
                        }`}
                      >
                        {r}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={battersCrossed}
                onChange={(e) => setBattersCrossed(e.target.checked)}
                className="w-4 h-4 rounded-sm border-outline-variant text-primary focus:ring-primary"
              />
              <span className="font-body text-body-md text-on-surface">Batters crossed before dismissal</span>
            </label>

            {/* 4. Next Batter */}
            <div className="flex flex-col gap-1.5 pt-2 border-t border-outline-variant">
              <label htmlFor="next-batter-select" className="font-body text-label-md text-on-surface">
                Next batter
              </label>
              <select
                id="next-batter-select"
                value={nextBatterId}
                onChange={(e) => setNextBatterId(e.target.value)}
                className="w-full px-3 py-2.5 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              >
                {inn.benchBatters.length === 0 ? (
                  <option value="">All out / No bench batters left</option>
                ) : (
                  inn.benchBatters.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} • Avg {b.avg.toFixed(1)}
                    </option>
                  ))
                )}
              </select>
            </div>

            <footer className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setWicketSheetOpen(false)}
                className="px-4 py-2.5 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle cursor-pointer"
              >
                <span className="font-body text-label-md">Cancel</span>
              </button>
              <button
                type="button"
                onClick={handleConfirmWicket}
                className="px-5 py-2.5 rounded bg-wicket-red text-on-wicket-red hover:opacity-90 shadow-sm cursor-pointer"
              >
                <span className="font-body text-label-lg">Confirm wicket</span>
              </button>
            </footer>
          </section>
        </div>
      )}

      {/* BOTTOM SHEET 3: END OF OVER */}
      {endOverSheetOpen && (
        <div className="fixed inset-0 z-40 flex flex-col justify-end">
          <div className="fixed inset-0 bg-on-surface/40" />
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="end-over-title"
            className="relative z-10 w-full max-w-3xl mx-auto bg-surface border-t border-x border-outline-variant rounded-t-lg shadow-xl p-6 flex flex-col gap-5 max-h-[92vh] overflow-y-auto"
          >
            <header className="flex items-center justify-between pb-3 border-b border-outline-variant">
              <div className="flex flex-col">
                <h2 id="end-over-title" className="font-headline text-headline-md text-on-surface tabular-nums">
                  End of Over {Math.floor(inn.legalBalls / 6)}
                </h2>
                <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                  {inn.battingTeam}: {inn.runs}/{inn.wickets} • CRR {crr}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setEndOverSheetOpen(false)}
                aria-label="Close sheet"
                className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle cursor-pointer"
              >
                <Icon name="close" />
              </button>
            </header>

            <div className="p-4 rounded bg-surface-subtle border border-outline-variant flex flex-wrap items-center justify-between gap-3 tabular-nums">
              <div className="flex flex-col gap-1">
                <span className="font-body text-label-md text-on-surface">
                  Over {Math.floor(inn.legalBalls / 6)} summary ({currentBowler?.name})
                </span>
                <span className="font-body text-body-sm text-on-surface-variant">
                  {overRuns} {overRuns === 1 ? 'run' : 'runs'} • {overWickets}{' '}
                  {overWickets === 1 ? 'wicket' : 'wickets'} • {overBoundaries}{' '}
                  {overBoundaries === 1 ? 'boundary' : 'boundaries'}
                </span>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {inn.thisOverBalls.map((ball) => (
                  <span key={ball.id} className={getChipStyle(ball)}>
                    {ball.label}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="font-body text-label-md text-on-surface tabular-nums">
                  Select bowler for Over {Math.floor(inn.legalBalls / 6) + 1}
                </span>
                <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                  Max {maxOversPerBowler} overs per bowler
                </span>
              </div>

              <div className="flex flex-col gap-2 max-h-80 overflow-y-auto">
                {availableBowlers.map((bw) => {
                  const bowledPrev = bw.playerId === inn.currentBowlerId;
                  const maxReached = Math.floor(bw.oversBalls / 6) >= maxOversPerBowler;
                  const disabled = bowledPrev || maxReached;
                  const selected = !disabled && selectedNextBowlerId === bw.playerId;
                  const oversRemaining = Math.max(0, maxOversPerBowler - Math.floor(bw.oversBalls / 6));

                  return (
                    <button
                      key={bw.playerId}
                      type="button"
                      disabled={disabled}
                      aria-pressed={selected}
                      onClick={() => setSelectedNextBowlerId(bw.playerId)}
                      className={`p-3.5 rounded flex items-center justify-between text-left ${
                        disabled
                          ? 'border border-outline-variant bg-surface-subtle opacity-60 cursor-not-allowed'
                          : selected
                            ? 'border-2 border-primary bg-primary-container/30 cursor-pointer'
                            : 'border border-outline-variant bg-surface hover:bg-surface-subtle cursor-pointer'
                      }`}
                    >
                      <div className="flex flex-col">
                        <span
                          className={`font-body text-title-md ${
                            disabled ? 'text-on-surface-variant' : 'text-on-surface'
                          }`}
                        >
                          {bw.name}
                        </span>
                        <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                          {formatOvers(bw.oversBalls)} - {bw.maidens} - {bw.runs} - {bw.wickets}
                          {!disabled ? ` • ${oversRemaining} ${oversRemaining === 1 ? 'over' : 'overs'} remaining` : ''}
                        </span>
                      </div>

                      {bowledPrev ? (
                        <span className="px-2.5 py-1 rounded-full bg-surface border border-outline-variant text-on-surface-variant">
                          <span className="font-body text-label-sm">Bowled previous over</span>
                        </span>
                      ) : maxReached ? (
                        <span className="px-2.5 py-1 rounded-full bg-amber-container text-on-amber-container">
                          <span className="font-body text-label-sm">Max {maxOversPerBowler} overs reached</span>
                        </span>
                      ) : selected ? (
                        <span className="px-2.5 py-1 rounded-full bg-primary text-on-primary">
                          <span className="font-body text-label-sm">Selected</span>
                        </span>
                      ) : (
                        <span className="font-body text-label-md text-primary">Select</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <footer className="flex items-center justify-end gap-3 pt-2 border-t border-outline-variant">
              <button
                type="button"
                onClick={handleStartNextOver}
                className="px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-hover shadow-sm cursor-pointer"
              >
                <span className="font-body text-label-lg tabular-nums">
                  Start Over {Math.floor(inn.legalBalls / 6) + 1}
                </span>
              </button>
            </footer>
          </section>
        </div>
      )}

      {/* Change Bowler Modal */}
      {changeBowlerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/40">
          <div
            role="dialog"
            aria-modal="true"
            className="bg-surface border border-outline-variant rounded shadow-xl w-full max-w-md p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-on-surface">Change current bowler</h2>
              <button type="button" onClick={() => setChangeBowlerOpen(false)} className="cursor-pointer">
                <Icon name="close" />
              </button>
            </div>
            <div className="flex flex-col gap-2 max-h-80 overflow-y-auto">
              {availableBowlers.map((bw) => (
                <button
                  key={bw.playerId}
                  type="button"
                  onClick={() => {
                    applyUpdate((prev) => {
                      const exists = prev.innings2.bowlers.some((b) => b.playerId === bw.playerId);
                      const nextBowlers = exists ? prev.innings2.bowlers : [...prev.innings2.bowlers, bw];
                      return {
                        ...prev,
                        innings2: {
                          ...prev.innings2,
                          currentBowlerId: bw.playerId,
                          bowlers: nextBowlers,
                        },
                      };
                    });
                    setChangeBowlerOpen(false);
                    setStatusNotice(`Switched current bowler to ${bw.name}.`);
                  }}
                  className={`p-3 rounded border text-left flex items-center justify-between cursor-pointer ${
                    bw.playerId === inn.currentBowlerId
                      ? 'border-primary bg-primary-container/40'
                      : 'border-outline-variant hover:bg-surface-subtle'
                  }`}
                >
                  <span className="font-body text-title-md text-on-surface">{bw.name}</span>
                  <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                    {formatOvers(bw.oversBalls)}-{bw.maidens}-{bw.runs}-{bw.wickets}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Retire Batter Modal */}
      {retireBatterOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/40">
          <div
            role="dialog"
            aria-modal="true"
            className="bg-surface border border-outline-variant rounded shadow-xl w-full max-w-md p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-on-surface">Retire batter (hurt)</h2>
              <button type="button" onClick={() => setRetireBatterOpen(false)} className="cursor-pointer">
                <Icon name="close" />
              </button>
            </div>
            {inn.benchBatters.length === 0 ? (
              <p className="font-body text-body-md text-on-surface-variant">
                No bench batters remaining to replace a retired batter.
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {[striker, nonStriker]
                  .filter((b): b is BatterStats => Boolean(b))
                  .map((b) => (
                    <button
                      key={b.playerId}
                      type="button"
                      onClick={() => handleRetireBatter(b.playerId)}
                      className="p-3 rounded border border-outline-variant hover:bg-surface-subtle flex items-center justify-between cursor-pointer"
                    >
                      <span className="font-body text-title-md text-on-surface">{b.name}</span>
                      <span className="font-body text-label-sm text-primary">
                        Retire &amp; bring {inn.benchBatters[0].name}
                      </span>
                    </button>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
