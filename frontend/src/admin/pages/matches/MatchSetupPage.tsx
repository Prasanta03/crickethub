import React, { useMemo, useState } from 'react';
import { Shell } from '../../components/Shell';
import { Icon } from '../../components/Icon';
import { useArena } from '../../context/ArenaContext';

interface MatchSetupPageProps {
  matchId: string;
}

interface SquadOption {
  id: string;
  name: string;
  role: string;
  isCaptain?: boolean;
  isWK?: boolean;
  avg: number;
}

export function MatchSetupPage({ matchId }: MatchSetupPageProps) {
  const { matches, players, updateMatch, navigate } = useArena();
  const match = matches.find((m) => m.id === matchId) ?? matches[0];

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [tossWinner, setTossWinner] = useState<string>(match.tossWinner ?? match.teamAName);
  const [tossDecision, setTossDecision] = useState<'Bat' | 'Bowl'>(match.tossDecision ?? 'Bat');
  const [delayNotice, setDelayNotice] = useState<string | null>(
    match.status === 'delayed' ? 'Match delayed due to wet outfield. Revised start pending inspection.' : null,
  );
  const [abandonOpen, setAbandonOpen] = useState(false);

  const teamASquad: SquadOption[] = useMemo(() => {
    const teamPlayers = players.filter((p) => p.teamId === match.teamAId);
    const source = teamPlayers.length >= 8 ? teamPlayers : players.filter((p) => p.teamId === 'team-ef');
    return source.slice(0, 11).map((p) => ({
      id: p.id,
      name: p.name,
      role: p.role,
      isCaptain: p.isCaptain,
      isWK: p.role === 'Wicket-keeper',
      avg: p.avg ?? 26.5,
    }));
  }, [players, match.teamAId]);

  const teamBSquad: SquadOption[] = useMemo(() => {
    const teamPlayers = players.filter((p) => p.teamId === match.teamBId);
    const source = teamPlayers.length >= 8 ? teamPlayers : players.filter((p) => p.teamId === 'team-vc');
    return source.slice(0, 11).map((p) => ({
      id: p.id,
      name: p.name,
      role: p.role,
      isCaptain: p.isCaptain,
      isWK: p.role === 'Wicket-keeper',
      avg: p.avg ?? 25.0,
    }));
  }, [players, match.teamBId]);

  const [selectedAIds, setSelectedAIds] = useState<string[]>(() => teamASquad.map((p) => p.id));
  const [selectedBIds, setSelectedBIds] = useState<string[]>(() => teamBSquad.map((p) => p.id));

  const battingFirstTeam = useMemo(() => {
    if (tossWinner === match.teamAName) {
      return tossDecision === 'Bat' ? match.teamAName : match.teamBName;
    }
    return tossDecision === 'Bat' ? match.teamBName : match.teamAName;
  }, [tossWinner, tossDecision, match.teamAName, match.teamBName]);

  const bowlingFirstTeam = battingFirstTeam === match.teamAName ? match.teamBName : match.teamAName;

  const battingXI = useMemo(() => {
    const list = battingFirstTeam === match.teamAName ? teamASquad : teamBSquad;
    const selectedSet = new Set(battingFirstTeam === match.teamAName ? selectedAIds : selectedBIds);
    const filtered = list.filter((p) => selectedSet.has(p.id));
    return filtered.length >= 2 ? filtered : list;
  }, [battingFirstTeam, match.teamAName, teamASquad, teamBSquad, selectedAIds, selectedBIds]);

  const bowlingXI = useMemo(() => {
    const list = bowlingFirstTeam === match.teamAName ? teamASquad : teamBSquad;
    const selectedSet = new Set(bowlingFirstTeam === match.teamAName ? selectedAIds : selectedBIds);
    const filtered = list.filter((p) => selectedSet.has(p.id));
    return filtered.length >= 1 ? filtered : list;
  }, [bowlingFirstTeam, match.teamAName, teamASquad, teamBSquad, selectedAIds, selectedBIds]);

  const [strikerId, setStrikerId] = useState<string>(battingXI[0]?.id ?? '');
  const [nonStrikerId, setNonStrikerId] = useState<string>(battingXI[2]?.id ?? battingXI[1]?.id ?? '');
  const [bowlerId, setBowlerId] = useState<string>(
    bowlingXI.find((p) => p.role === 'Bowler')?.id ?? bowlingXI[0]?.id ?? '',
  );

  // Keep valid opener selections if toss decision flips
  const activeStriker = battingXI.find((p) => p.id === strikerId) ?? battingXI[0];
  const activeNonStriker =
    battingXI.find((p) => p.id === nonStrikerId && p.id !== activeStriker?.id) ??
    battingXI.find((p) => p.id !== activeStriker?.id) ??
    battingXI[1] ??
    battingXI[0];
  const activeBowler = bowlingXI.find((p) => p.id === bowlerId) ?? bowlingXI[0];

  const togglePlayerA = (id: string) => {
    setSelectedAIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const togglePlayerB = (id: string) => {
    setSelectedBIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleDelayMatch = () => {
    updateMatch(match.id, (prev) => ({
      ...prev,
      status: 'delayed',
      summaryNote: 'Delayed — pitch inspection scheduled',
    }));
    setDelayNotice('Match marked as Delayed. Scorers notified.');
  };

  const handleAbandonMatch = () => {
    updateMatch(match.id, (prev) => ({
      ...prev,
      status: 'completed',
      summaryNote: 'Match abandoned — No Result',
      result: {
        outcomeType: 'no-result',
        winnerName: '',
        marginValue: 0,
        marginUnit: 'runs',
        headline: 'No result (Match abandoned)',
        potmName: '',
        published: false,
      },
    }));
    setAbandonOpen(false);
    navigate({ page: 'match-result', matchId: match.id });
  };

  const handleStartMatch = () => {
    const primaryBowlers = bowlingXI.filter((p) => p.role === 'Bowler' || p.role === 'All-rounder');
    const otherFielders = bowlingXI.filter((p) => p.role !== 'Bowler' && p.role !== 'All-rounder');
    const orderedBowlers = [...primaryBowlers, ...otherFielders];
    const ensureBowlers = orderedBowlers.some((b) => b.id === activeBowler.id)
      ? orderedBowlers
      : [activeBowler, ...orderedBowlers];

    const bench = battingXI
      .filter((p) => p.id !== activeStriker.id && p.id !== activeNonStriker.id)
      .map((p) => ({
        id: p.id,
        name: p.isWK ? `${p.name} (WK)` : p.name,
        avg: p.avg,
      }));

    updateMatch(match.id, (prev) => ({
      ...prev,
      status: 'live',
      currentInnings: 1,
      tossWinner,
      tossDecision,
      summaryNote: `1st Innings • ${battingFirstTeam} won toss`,
      innings1: {
        ...prev.innings1,
        battingTeam: battingFirstTeam,
        runs: 0,
        wickets: 0,
        legalBalls: 0,
      },
      innings2: {
        battingTeam: battingFirstTeam,
        bowlingTeam: bowlingFirstTeam,
        runs: 0,
        wickets: 0,
        legalBalls: 0,
        target: 0,
        dlsRevised: false,
        strikerId: activeStriker.id,
        nonStrikerId: activeNonStriker.id,
        currentBowlerId: activeBowler.id,
        prevOverBowlerId: '',
        isFreeHit: false,
        thisOverBalls: [],
        history: [],
        batters: [
          {
            playerId: activeStriker.id,
            name: activeStriker.name,
            runs: 0,
            balls: 0,
            fours: 0,
            sixes: 0,
            dismissal: 'not out',
            isOut: false,
          },
          {
            playerId: activeNonStriker.id,
            name: activeNonStriker.name,
            runs: 0,
            balls: 0,
            fours: 0,
            sixes: 0,
            dismissal: 'not out',
            isOut: false,
          },
        ],
        bowlers: ensureBowlers.map((b) => ({
          playerId: b.id,
          name: b.name,
          style: b.role,
          oversBalls: 0,
          maidens: 0,
          runs: 0,
          wickets: 0,
        })),
        benchBatters: bench,
      },
    }));

    navigate({ page: 'live-scoring', matchId: match.id });
  };

  const captainA = teamASquad.find((p) => p.isCaptain)?.name ?? teamASquad[0]?.name ?? 'Captain';
  const captainB = teamBSquad.find((p) => p.isCaptain)?.name ?? teamBSquad[0]?.name ?? 'Captain';

  return (
    <Shell activeNav="tournaments" tournamentLabelOverride={match.tournamentName}>
      {/* Match Header & Delay / Abandon Controls */}
      <section className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => navigate({ page: 'dashboard' })}
            className="inline-flex items-center gap-1.5 text-on-surface-variant hover:text-on-surface transition-colors duration-state-change w-fit mb-1 cursor-pointer"
          >
            <Icon name="arrow_back" className="text-[18px]" />
            <span className="font-body text-label-md">Back to Today&apos;s matches</span>
          </button>
          <h1 className="font-headline text-headline-lg text-on-surface">
            Match Setup: {match.teamAName} vs {match.teamBName}
          </h1>
          <p className="font-body text-body-md text-on-surface-variant tabular-nums">
            {match.tournamentName} • {match.matchNumber} • {match.ground} • {match.scheduledTime}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleDelayMatch}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded bg-amber-container text-on-amber-container border border-amber-highlight hover:opacity-90 transition-opacity duration-state-change cursor-pointer"
          >
            <Icon name="schedule" className="text-[18px]" />
            <span className="font-body text-label-md whitespace-nowrap">Delay</span>
          </button>
          <button
            type="button"
            onClick={() => setAbandonOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded bg-red-container text-on-red-container border border-wicket-red hover:opacity-90 transition-opacity duration-state-change cursor-pointer"
          >
            <Icon name="cancel" className="text-[18px]" />
            <span className="font-body text-label-md whitespace-nowrap">Abandon match</span>
          </button>
        </div>
      </section>

      {delayNotice && (
        <div
          role="status"
          className="bg-amber-container border border-amber-highlight text-on-amber-container rounded px-4 py-2.5 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2">
            <Icon name="schedule" className="text-[18px]" />
            <span className="font-body text-body-md">{delayNotice}</span>
          </div>
          <button type="button" onClick={() => setDelayNotice(null)} className="cursor-pointer">
            <Icon name="close" className="text-[18px]" />
          </button>
        </div>
      )}

      {/* 3-Step Stepper */}
      <nav
        aria-label="Match setup steps"
        className="bg-surface border border-outline-variant rounded p-2 grid grid-cols-1 sm:grid-cols-3 gap-2 shadow-sm"
      >
        {[
          { num: 1 as const, title: 'Playing XI', sub: 'Select 11, Captain & WK' },
          { num: 2 as const, title: 'Toss', sub: 'Winner & Bat / Bowl' },
          { num: 3 as const, title: 'Openers', sub: 'Striker, Non-striker & Bowler' },
        ].map((item) => {
          const active = step === item.num;
          return (
            <button
              key={item.num}
              type="button"
              onClick={() => setStep(item.num)}
              aria-current={active ? 'step' : undefined}
              className={`flex items-center gap-3 px-4 py-3 rounded transition-colors duration-state-change cursor-pointer ${
                active ? 'bg-primary text-on-primary' : 'bg-surface text-on-surface-variant hover:bg-surface-subtle'
              }`}
            >
              <span
                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                  active ? 'bg-on-primary text-primary' : 'bg-surface-subtle text-on-surface'
                }`}
              >
                <span className="font-body text-label-md tabular-nums">{item.num}</span>
              </span>
              <div className="flex flex-col items-start text-left">
                <span className="font-body text-label-lg">{item.title}</span>
                <span className="font-body text-body-sm opacity-90">{item.sub}</span>
              </div>
            </button>
          );
        })}
      </nav>

      {/* STEP 1: PLAYING XI */}
      {step === 1 && (
        <section className="flex flex-col gap-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
            {/* Team A */}
            <div className="bg-surface border border-outline-variant rounded p-5 flex flex-col gap-4 shadow-sm">
              <header className="flex items-center justify-between gap-2 pb-3 border-b border-outline-variant">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center">
                    <span className="font-body text-label-md">{match.teamACode}</span>
                  </div>
                  <div className="flex flex-col">
                    <h2 className="font-body text-title-lg text-on-surface">{match.teamAName}</h2>
                    <span className="font-body text-body-sm text-on-surface-variant">15-player squad</span>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full tabular-nums ${
                    selectedAIds.length === 11
                      ? 'bg-primary-container text-on-primary-container'
                      : 'bg-amber-container text-on-amber-container'
                  }`}
                >
                  <span className="font-body text-label-md whitespace-nowrap">
                    {selectedAIds.length} / 11 selected
                  </span>
                </span>
              </header>

              <div className="flex flex-col divide-y divide-outline-variant">
                {teamASquad.map((pl) => {
                  const checked = selectedAIds.includes(pl.id);
                  return (
                    <label key={pl.id} className="py-2.5 flex items-center justify-between gap-2 cursor-pointer">
                      <span className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePlayerA(pl.id)}
                          className="w-4 h-4 rounded-sm border-outline-variant text-primary focus:ring-primary"
                        />
                        <span
                          className={`font-body ${
                            pl.isCaptain || pl.isWK ? 'text-title-md' : 'text-body-md'
                          } text-on-surface`}
                        >
                          {pl.name}
                        </span>
                      </span>
                      <span className="flex items-center gap-1.5">
                        {pl.isCaptain && (
                          <span className="px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container font-body text-label-sm">
                            C
                          </span>
                        )}
                        {pl.isWK && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-container text-on-amber-container font-body text-label-sm">
                            WK
                          </span>
                        )}
                        <span className="font-body text-body-sm text-on-surface-variant">{pl.role}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Team B */}
            <div className="bg-surface border border-outline-variant rounded p-5 flex flex-col gap-4 shadow-sm">
              <header className="flex items-center justify-between gap-2 pb-3 border-b border-outline-variant">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-amber-container text-on-amber-container flex items-center justify-center">
                    <span className="font-body text-label-md">{match.teamBCode}</span>
                  </div>
                  <div className="flex flex-col">
                    <h2 className="font-body text-title-lg text-on-surface">{match.teamBName}</h2>
                    <span className="font-body text-body-sm text-on-surface-variant">15-player squad</span>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full tabular-nums ${
                    selectedBIds.length === 11
                      ? 'bg-primary-container text-on-primary-container'
                      : 'bg-amber-container text-on-amber-container'
                  }`}
                >
                  <span className="font-body text-label-md whitespace-nowrap">
                    {selectedBIds.length} / 11 selected
                  </span>
                </span>
              </header>

              <div className="flex flex-col divide-y divide-outline-variant">
                {teamBSquad.map((pl) => {
                  const checked = selectedBIds.includes(pl.id);
                  return (
                    <label key={pl.id} className="py-2.5 flex items-center justify-between gap-2 cursor-pointer">
                      <span className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePlayerB(pl.id)}
                          className="w-4 h-4 rounded-sm border-outline-variant text-primary focus:ring-primary"
                        />
                        <span
                          className={`font-body ${
                            pl.isCaptain || pl.isWK ? 'text-title-md' : 'text-body-md'
                          } text-on-surface`}
                        >
                          {pl.name}
                        </span>
                      </span>
                      <span className="flex items-center gap-1.5">
                        {pl.isCaptain && (
                          <span className="px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container font-body text-label-sm">
                            C
                          </span>
                        )}
                        {pl.isWK && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-container text-on-amber-container font-body text-label-sm">
                            WK
                          </span>
                        )}
                        <span className="font-body text-body-sm text-on-surface-variant">{pl.role}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded bg-primary text-on-primary hover:bg-primary-hover transition-colors duration-state-change shadow-sm cursor-pointer"
            >
              <span className="font-body text-label-lg whitespace-nowrap">Continue to Toss</span>
              <Icon name="arrow_forward" />
            </button>
          </div>
        </section>
      )}

      {/* STEP 2: TOSS */}
      {step === 2 && (
        <section className="bg-surface border border-outline-variant rounded p-6 flex flex-col gap-6 shadow-sm">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-headline-md text-on-surface">Toss result</h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Select the team that won the coin toss and their elected decision.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              aria-pressed={tossWinner === match.teamAName}
              onClick={() => setTossWinner(match.teamAName)}
              className={`p-6 rounded flex items-center gap-4 text-left cursor-pointer transition-colors duration-state-change ${
                tossWinner === match.teamAName
                  ? 'border-2 border-primary bg-primary-container/40'
                  : 'border border-outline-variant bg-surface hover:bg-surface-subtle'
              }`}
            >
              <div className="w-14 h-14 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
                <span className="font-body text-title-lg">{match.teamACode}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-body text-title-lg text-on-surface">{match.teamAName}</span>
                <span className="font-body text-body-sm text-on-surface-variant">Captain: {captainA}</span>
              </div>
            </button>

            <button
              type="button"
              aria-pressed={tossWinner === match.teamBName}
              onClick={() => setTossWinner(match.teamBName)}
              className={`p-6 rounded flex items-center gap-4 text-left cursor-pointer transition-colors duration-state-change ${
                tossWinner === match.teamBName
                  ? 'border-2 border-primary bg-primary-container/40'
                  : 'border border-outline-variant bg-surface hover:bg-surface-subtle'
              }`}
            >
              <div className="w-14 h-14 rounded-full bg-amber-container text-on-amber-container flex items-center justify-center shrink-0">
                <span className="font-body text-title-lg">{match.teamBCode}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-body text-title-lg text-on-surface">{match.teamBName}</span>
                <span className="font-body text-body-sm text-on-surface-variant">Captain: {captainB}</span>
              </div>
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-body text-label-md text-on-surface">Elected to</span>
            <div className="grid grid-cols-2 gap-4 max-w-md">
              {(['Bat', 'Bowl'] as const).map((choice) => {
                const active = tossDecision === choice;
                return (
                  <button
                    key={choice}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTossDecision(choice)}
                    className={`py-3 px-4 rounded cursor-pointer transition-colors duration-state-change ${
                      active
                        ? 'border-2 border-primary bg-primary text-on-primary'
                        : 'border border-outline-variant bg-surface text-on-surface hover:bg-surface-subtle'
                    }`}
                  >
                    <span className="font-body text-label-lg">{choice} first</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-outline-variant">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-4 py-2.5 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle cursor-pointer"
            >
              <span className="font-body text-label-md">Back to Playing XI</span>
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded bg-primary text-on-primary hover:bg-primary-hover shadow-sm cursor-pointer"
            >
              <span className="font-body text-label-lg whitespace-nowrap">Continue to Openers</span>
              <Icon name="arrow_forward" />
            </button>
          </div>
        </section>
      )}

      {/* STEP 3: OPENERS */}
      {step === 3 && (
        <section className="bg-surface border border-outline-variant rounded p-6 flex flex-col gap-6 shadow-sm">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-headline-md text-on-surface">Select opening players</h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Confirm the opening batters and the first over bowler.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="striker-select" className="font-body text-label-md text-on-surface">
                Striker ({battingFirstTeam})
              </label>
              <select
                id="striker-select"
                value={activeStriker?.id}
                onChange={(e) => setStrikerId(e.target.value)}
                className="w-full px-3 py-2.5 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              >
                {battingXI.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                    {p.isCaptain ? ' (C)' : p.isWK ? ' (WK)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="non-striker-select" className="font-body text-label-md text-on-surface">
                Non-striker ({battingFirstTeam})
              </label>
              <select
                id="non-striker-select"
                value={activeNonStriker?.id}
                onChange={(e) => setNonStrikerId(e.target.value)}
                className="w-full px-3 py-2.5 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              >
                {battingXI
                  .filter((p) => p.id !== activeStriker?.id)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                      {p.isCaptain ? ' (C)' : p.isWK ? ' (WK)' : ''}
                    </option>
                  ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="bowler-select" className="font-body text-label-md text-on-surface">
                Opening bowler ({bowlingFirstTeam})
              </label>
              <select
                id="bowler-select"
                value={activeBowler?.id}
                onChange={(e) => setBowlerId(e.target.value)}
                className="w-full px-3 py-2.5 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              >
                {bowlingXI.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} • {p.role}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="p-4 rounded bg-primary-container/50 border border-primary/30 flex flex-col gap-2">
            <span className="font-body text-label-md text-on-primary-container">Match confirmation summary</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-body-sm font-body text-on-surface tabular-nums">
              <div>
                <strong className="font-semibold">Playing XI:</strong> {selectedAIds.length} vs {selectedBIds.length}{' '}
                verified
              </div>
              <div>
                <strong className="font-semibold">Toss:</strong> {tossWinner} won &amp; chose to {tossDecision}
              </div>
              <div>
                <strong className="font-semibold">Openers:</strong> {activeStriker?.name}, {activeNonStriker?.name} vs{' '}
                {activeBowler?.name}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-outline-variant">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="px-4 py-2.5 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle cursor-pointer"
            >
              <span className="font-body text-label-md">Back to Toss</span>
            </button>
            <button
              type="button"
              onClick={handleStartMatch}
              className="inline-flex items-center gap-2 px-6 py-3 rounded bg-primary text-on-primary hover:bg-primary-hover shadow-sm cursor-pointer"
            >
              <Icon name="play_arrow" />
              <span className="font-body text-label-lg whitespace-nowrap">Start match</span>
            </button>
          </div>
        </section>
      )}

      {/* Abandon Match Dialog */}
      {abandonOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/40">
          <div
            role="alertdialog"
            aria-modal="true"
            className="bg-surface border border-outline-variant rounded shadow-xl w-full max-w-md p-6 flex flex-col gap-4"
          >
            <h2 className="font-body text-title-lg text-on-surface">Abandon match?</h2>
            <p className="font-body text-body-md text-on-surface-variant">
              This will mark {match.teamAName} vs {match.teamBName} as No Result and proceed to the match result summary.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setAbandonOpen(false)}
                className="px-4 py-2 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAbandonMatch}
                className="px-4 py-2 rounded bg-wicket-red text-on-wicket-red hover:opacity-90 cursor-pointer"
              >
                Abandon match
              </button>
            </div>
          </div>
        </div>
      )}
    </Shell>
  );
}
