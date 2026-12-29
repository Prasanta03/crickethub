import React, { useMemo, useState } from 'react';
import { Shell } from '../../components/Shell';
import { Icon } from '../../components/Icon';
import { useArena } from '../../context/ArenaContext';

interface InningsBreakPageProps {
  matchId: string;
}

function formatOvers(legalBalls: number): string {
  return `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`;
}

export function InningsBreakPage({ matchId }: InningsBreakPageProps) {
  const { matches, players, updateMatch, navigate } = useArena();
  const match = matches.find((m) => m.id === matchId) ?? matches[0];

  const [reviseOpen, setReviseOpen] = useState(false);
  const [revisedOvers, setRevisedOvers] = useState(Math.min(15, match.oversLimit));
  const [revisedTarget, setRevisedTarget] = useState(Math.max(1, Math.round((match.innings1.runs + 1) * 0.8)));

  const chasingTeam = match.innings2.battingTeam;
  const bowlingTeam = match.innings2.bowlingTeam;

  const chasingSquad = useMemo(() => {
    const teamId = chasingTeam === match.teamAName ? match.teamAId : match.teamBId;
    return players.filter((p) => p.teamId === teamId);
  }, [players, chasingTeam, match.teamAId, match.teamAName, match.teamBId]);

  const bowlingSquad = useMemo(() => {
    const teamId = bowlingTeam === match.teamAName ? match.teamAId : match.teamBId;
    const owned = players.filter((p) => p.teamId === teamId);
    const rolePriority = (role: string) => (role === 'Bowler' ? 0 : role === 'All-rounder' ? 1 : role === 'Batter' ? 2 : 3);
    return [...owned].sort((a, b) => rolePriority(a.role) - rolePriority(b.role));
  }, [players, bowlingTeam, match.teamAId, match.teamAName, match.teamBId]);

  const [strikerId, setStrikerId] = useState('');
  const [nonStrikerId, setNonStrikerId] = useState('');
  const [bowlerId, setBowlerId] = useState('');
  const [pausedSaved, setPausedSaved] = useState(false);

  const activeStriker = chasingSquad.find((p) => p.id === strikerId) ?? chasingSquad[0];
  const activeNonStriker =
    chasingSquad.find((p) => p.id === nonStrikerId && p.id !== activeStriker?.id) ??
    chasingSquad.find((p) => p.id !== activeStriker?.id) ??
    chasingSquad[1];
  const activeBowler = bowlingSquad.find((p) => p.id === bowlerId) ?? bowlingSquad[0];

  const inn1Overs = match.innings1.legalBalls > 0 ? match.innings1.legalBalls : 120;
  const inn1RunRate = ((match.innings1.runs * 6) / inn1Overs).toFixed(2);
  const targetScore = match.innings2.target > 0 ? match.innings2.target : match.innings1.runs + 1;
  const targetRrr = (targetScore / match.oversLimit).toFixed(2);

  const handleApplyDls = () => {
    const cleanOvers = Math.max(5, Math.min(match.oversLimit, Number(revisedOvers) || match.oversLimit));
    const cleanTarget = Math.max(1, Number(revisedTarget) || targetScore);
    updateMatch(match.id, (prev) => ({
      ...prev,
      oversLimit: cleanOvers,
      innings2: {
        ...prev.innings2,
        target: cleanTarget,
        dlsRevised: true,
      },
    }));
    setReviseOpen(false);
  };

  const handleStartSecondInnings = () => {
    const sObj = activeStriker;
    const nsObj = activeNonStriker;
    const bwObj = activeBowler;
    if (!sObj || !nsObj || !bwObj) return;

    const bench = chasingSquad
      .filter((p) => p.id !== sObj.id && p.id !== nsObj.id)
      .map((p) => ({
        id: p.id,
        name: p.role === 'Wicket-keeper' ? `${p.name} (WK)` : p.name,
        avg: p.avg ?? 26.0,
      }));

    updateMatch(match.id, (prev) => ({
      ...prev,
      status: 'live',
      currentInnings: 2,
      summaryNote: `${chasingTeam} need ${targetScore} runs in ${prev.oversLimit} overs`,
      innings2: {
        ...prev.innings2,
        runs: 0,
        wickets: 0,
        legalBalls: 0,
        target: targetScore,
        strikerId: sObj.id,
        nonStrikerId: nsObj.id,
        currentBowlerId: bwObj.id,
        prevOverBowlerId: '',
        isFreeHit: false,
        thisOverBalls: [],
        history: [],
        batters: [
          {
            playerId: sObj.id,
            name: sObj.name,
            runs: 0,
            balls: 0,
            fours: 0,
            sixes: 0,
            dismissal: 'not out',
            isOut: false,
          },
          {
            playerId: nsObj.id,
            name: nsObj.name,
            runs: 0,
            balls: 0,
            fours: 0,
            sixes: 0,
            dismissal: 'not out',
            isOut: false,
          },
        ],
        bowlers: bowlingSquad.slice(0, 11).map((b) => ({
          playerId: b.id,
          name: b.name,
          style: b.bowlingStyle !== '—' ? b.bowlingStyle : b.role,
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

  return (
    <Shell activeNav="tournaments" tournamentLabelOverride={match.tournamentName}>
      {/* Page Header */}
      <section className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => navigate({ page: 'live-scoring', matchId: match.id })}
            className="inline-flex items-center gap-1.5 text-on-surface-variant hover:text-on-surface transition-colors duration-state-change w-fit mb-1 cursor-pointer"
          >
            <Icon name="arrow_back" className="text-[18px]" />
            <span className="font-body text-label-md">Back to Live Scoring</span>
          </button>
          <h1 className="font-headline text-headline-lg text-on-surface">
            Innings Break: {match.innings1.battingTeam} vs {chasingTeam}
          </h1>
          <p className="font-body text-body-md text-on-surface-variant tabular-nums">
            {match.tournamentName} • {match.matchNumber} • {match.ground} • {match.oversLimit} Overs
          </p>
        </div>

        <span
          role="status"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-container text-on-amber-container border border-amber-highlight shrink-0"
        >
          <Icon name="hourglass_top" className="text-[16px]" />
          <span className="font-body text-label-md">Innings Break</span>
        </span>
      </section>

      {pausedSaved && (
        <div
          role="status"
          className="bg-primary-container border border-primary/30 text-on-primary-container rounded px-4 py-2.5 flex items-center justify-between"
        >
          <span className="font-body text-body-md">
            Innings break state saved. You can resume the 2nd innings anytime from Today&apos;s matches.
          </span>
          <button type="button" onClick={() => navigate({ page: 'dashboard' })} className="font-body text-label-md underline cursor-pointer">
            Go to Dashboard
          </button>
        </div>
      )}

      {/* First Innings Scorecard Summary + Target & Rain Revision */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* First Innings Summary Card */}
        <article className="lg:col-span-7 bg-surface border border-outline-variant rounded p-5 shadow-sm flex flex-col gap-4">
          <header className="flex flex-wrap items-baseline justify-between gap-3 pb-4 border-b border-outline-variant">
            <div className="flex flex-col gap-1">
              <span className="font-body text-label-md text-on-surface-variant">1st Innings Summary</span>
              <h2 className="font-headline text-headline-md text-on-surface">{match.innings1.battingTeam}</h2>
            </div>
            <div className="flex items-baseline gap-2.5 tabular-nums">
              <span className="font-headline text-display-lg text-on-surface">
                {match.innings1.runs}/{match.innings1.wickets}
              </span>
              <span className="font-body text-title-md text-on-surface-variant">
                ({formatOvers(inn1Overs)} ov)
              </span>
            </div>
          </header>

          <div className="flex flex-wrap items-center gap-4 text-on-surface-variant tabular-nums">
            <span className="font-body text-body-md">
              Run rate: <strong className="text-on-surface font-semibold">{inn1RunRate}</strong>
            </span>
            <span aria-hidden="true">•</span>
            <span className="font-body text-body-md">
              Extras: <strong className="text-on-surface font-semibold">{match.innings1.extrasText}</strong>
            </span>
            <span aria-hidden="true">•</span>
            <span className="font-body text-body-md">
              Powerplay: <strong className="text-on-surface font-semibold">{match.innings1.powerplayText}</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Top Batters */}
            <div className="border border-outline-variant rounded overflow-hidden">
              <div className="bg-surface-subtle px-3.5 py-2 border-b border-outline-variant flex items-center justify-between">
                <span className="font-body text-label-md text-on-surface">Top Batters</span>
                <span className="font-body text-label-sm text-on-surface-variant">R (B)</span>
              </div>
              <div className="divide-y divide-outline-variant tabular-nums">
                {match.innings1.batters.slice(0, 3).map((b) => (
                  <div key={b.playerId} className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <div className="flex flex-col">
                      <span className="font-body text-label-lg text-on-surface">
                        {b.name}
                        {!b.isOut ? ' *' : ''}
                      </span>
                      <span className={`font-body text-body-sm ${b.isOut ? 'text-on-surface-variant' : 'text-primary'}`}>
                        {b.dismissal}
                      </span>
                    </div>
                    <span className="font-body text-title-md text-on-surface shrink-0">
                      {b.runs} <span className="text-body-sm text-on-surface-variant">({b.balls})</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Bowlers */}
            <div className="border border-outline-variant rounded overflow-hidden">
              <div className="bg-surface-subtle px-3.5 py-2 border-b border-outline-variant flex items-center justify-between">
                <span className="font-body text-label-md text-on-surface">Top Bowlers</span>
                <span className="font-body text-label-sm text-on-surface-variant">W-R (O)</span>
              </div>
              <div className="divide-y divide-outline-variant tabular-nums">
                {match.innings1.bowlers.slice(0, 3).map((bw) => {
                  const econ = bw.oversBalls > 0 ? ((bw.runs * 6) / bw.oversBalls).toFixed(2) : '0.00';
                  return (
                    <div key={bw.playerId} className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                      <div className="flex flex-col">
                        <span className="font-body text-label-lg text-on-surface">{bw.name}</span>
                        <span className="font-body text-body-sm text-on-surface-variant">Econ {econ}</span>
                      </div>
                      <span className="font-body text-title-md text-on-surface shrink-0">
                        {bw.wickets}-{bw.runs}{' '}
                        <span className="text-body-sm text-on-surface-variant">({formatOvers(bw.oversBalls)})</span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </article>

        {/* Target & Rain Revision Card */}
        <article className="lg:col-span-5 bg-surface border border-outline-variant rounded p-5 shadow-sm flex flex-col gap-4">
          <header className="flex items-center justify-between gap-2">
            <span className="font-body text-label-md text-on-surface-variant">2nd Innings Target</span>
            {match.innings2.dlsRevised && (
              <span className="px-2.5 py-0.5 rounded-full bg-amber-container text-on-amber-container border border-amber-highlight">
                <span className="font-body text-label-sm">DLS Revised</span>
              </span>
            )}
          </header>

          <div className="bg-primary-container border border-primary/20 rounded p-4 flex items-center justify-between gap-4 tabular-nums">
            <div className="flex flex-col gap-1">
              <span className="font-body text-label-md text-on-primary-container">{chasingTeam} target</span>
              <span className="font-body text-body-md text-on-primary-container">
                Need {targetScore} runs in {match.oversLimit.toFixed(1)} overs • RRR {targetRrr}
              </span>
            </div>
            <span className="font-headline text-display-lg text-on-primary-container shrink-0">{targetScore}</span>
          </div>

          <div className="pt-2 border-t border-outline-variant flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Icon name="water_drop" className="text-[18px] text-on-surface-variant" />
                <span className="font-body text-body-md text-on-surface-variant">Weather or rain delay?</span>
              </div>
              <button
                type="button"
                aria-expanded={reviseOpen}
                onClick={() => setReviseOpen((o) => !o)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-surface border border-outline-variant hover:bg-surface-subtle text-on-surface transition-colors duration-state-change cursor-pointer"
              >
                <Icon name="tune" className="text-[16px]" />
                <span className="font-body text-label-md">Revise overs or target</span>
              </button>
            </div>

            {reviseOpen && (
              <div className="bg-surface-subtle border border-outline-variant rounded p-4 flex flex-col gap-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label htmlFor="revised-overs" className="font-body text-label-sm text-on-surface-variant">
                      Revised overs
                    </label>
                    <input
                      id="revised-overs"
                      type="number"
                      min={5}
                      max={50}
                      value={revisedOvers}
                      onChange={(e) => setRevisedOvers(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded bg-surface border border-outline-variant text-body-md font-body text-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor="revised-target" className="font-body text-label-sm text-on-surface-variant">
                      Revised target (DLS)
                    </label>
                    <input
                      id="revised-target"
                      type="number"
                      min={1}
                      max={500}
                      value={revisedTarget}
                      onChange={(e) => setRevisedTarget(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded bg-surface border border-outline-variant text-body-md font-body text-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setReviseOpen(false)}
                    className="px-3 py-1.5 rounded bg-surface border border-outline-variant hover:bg-surface-subtle text-on-surface cursor-pointer"
                  >
                    <span className="font-body text-label-md">Cancel</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleApplyDls}
                    className="px-3.5 py-1.5 rounded bg-primary text-on-primary hover:bg-primary-hover cursor-pointer"
                  >
                    <span className="font-body text-label-md">Apply DLS target</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </article>
      </section>

      {/* Start Second Innings */}
      <section className="bg-surface border border-outline-variant rounded p-6 shadow-sm flex flex-col gap-5">
        <header className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-outline-variant">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-headline text-headline-md text-on-surface">Start second innings</h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Confirm opening batters for {chasingTeam} and the opening bowler for {bowlingTeam}.
            </p>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="inn2-striker" className="font-body text-label-md text-on-surface">
              Striker ({chasingTeam})
            </label>
            <select
              id="inn2-striker"
              value={activeStriker?.id ?? ''}
              onChange={(e) => setStrikerId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            >
              {chasingSquad.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                  {p.role === 'Wicket-keeper' ? ' (WK)' : ''} • {p.battingStyle === 'Left-hand bat' ? 'LHB' : 'RHB'}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="inn2-non-striker" className="font-body text-label-md text-on-surface">
              Non-striker ({chasingTeam})
            </label>
            <select
              id="inn2-non-striker"
              value={activeNonStriker?.id ?? ''}
              onChange={(e) => setNonStrikerId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            >
              {chasingSquad
                .filter((p) => p.id !== (activeStriker?.id ?? ''))
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                    {p.role === 'Wicket-keeper' ? ' (WK)' : ''} • {p.battingStyle === 'Left-hand bat' ? 'LHB' : 'RHB'}
                  </option>
                ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="inn2-bowler" className="font-body text-label-md text-on-surface">
              Opening bowler ({bowlingTeam})
            </label>
            <select
              id="inn2-bowler"
              value={activeBowler?.id ?? ''}
              onChange={(e) => setBowlerId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            >
              {bowlingSquad.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} • {p.bowlingStyle !== '—' ? p.bowlingStyle : p.role}
                </option>
              ))}
            </select>
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-outline-variant">
          <button
            type="button"
            onClick={() => {
              updateMatch(match.id, (prev) => ({ ...prev, status: 'innings-break' }));
              setPausedSaved(true);
            }}
            className="px-4 py-2.5 rounded bg-surface border border-outline-variant hover:bg-surface-subtle text-on-surface transition-colors duration-state-change cursor-pointer"
          >
            <span className="font-body text-label-lg whitespace-nowrap">Save &amp; pause</span>
          </button>
          <button
            type="button"
            onClick={handleStartSecondInnings}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change shadow-sm cursor-pointer"
          >
            <Icon name="play_arrow" />
            <span className="font-body text-label-lg whitespace-nowrap">Start second innings</span>
          </button>
        </footer>
      </section>
    </Shell>
  );
}
