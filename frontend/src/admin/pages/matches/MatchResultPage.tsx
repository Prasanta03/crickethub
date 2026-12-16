import React, { useMemo, useState } from 'react';
import { Shell } from '../../components/Shell';
import { Icon } from '../../components/Icon';
import { PlayerAvatar } from '../../components/PlayerAvatar';
import { useArena } from '../../context/ArenaContext';
import { PLAYER_AVATARS } from '../../data/initialData';

interface MatchResultPageProps {
  matchId: string;
}

type OutcomeType = 'win' | 'tie' | 'super-over' | 'no-result';

function formatOvers(legalBalls: number): string {
  return `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`;
}

export function MatchResultPage({ matchId }: MatchResultPageProps) {
  const { matches, updateMatch, navigate } = useArena();
  const match = matches.find((m) => m.id === matchId) ?? matches[0];

  const [outcomeType, setOutcomeType] = useState<OutcomeType>(match.result?.outcomeType ?? 'win');
  const [winnerName, setWinnerName] = useState<string>(match.result?.winnerName || match.teamAName);
  const [marginValue, setMarginValue] = useState<number>(match.result?.marginValue || 4);
  const [marginUnit, setMarginUnit] = useState<'wickets' | 'runs'>(match.result?.marginUnit ?? 'wickets');
  const [potmName, setPotmName] = useState<string>(match.result?.potmName || 'Aditya Verma');
  const [activeInningsTab, setActiveInningsTab] = useState<1 | 2>(2);
  const [isEditingScorecard, setIsEditingScorecard] = useState(false);
  const [published, setPublished] = useState<boolean>(match.result?.published ?? false);

  const loserName = winnerName === match.teamAName ? match.teamBName : match.teamAName;

  const headline = useMemo(() => {
    if (outcomeType === 'win') {
      return `${winnerName} won by ${marginValue || 1} ${marginUnit}`;
    }
    if (outcomeType === 'tie') return 'Match tied';
    if (outcomeType === 'super-over') return 'Match tied — Super Over required';
    return 'No result (Match abandoned)';
  }, [outcomeType, winnerName, marginValue, marginUnit]);

  const pointsPreview = useMemo(() => {
    if (outcomeType === 'win') {
      return `${winnerName}: +2 pts (NRR +0.42) • ${loserName}: +0 pts`;
    }
    if (outcomeType === 'super-over') {
      return 'Points pending Super Over result';
    }
    return `${match.teamAName}: +1 pt • ${match.teamBName}: +1 pt`;
  }, [outcomeType, winnerName, loserName, match.teamAName, match.teamBName]);

  const potmCandidates = useMemo(() => {
    const b1 = match.innings2.batters[0];
    const bw1 = match.innings1.bowlers[0] ?? match.innings2.bowlers[0];
    const b2 = match.innings1.batters[0];
    return [
      {
        name: b1?.name || 'Aditya Verma',
        team: match.teamAName,
        stat: b1 ? `${b1.runs}${!b1.isOut ? '*' : ''} (${b1.balls})` : '68* (41)',
        avatar: PLAYER_AVATARS.p1,
      },
      {
        name: bw1?.name || 'Pranav Kulkarni',
        team: match.teamAName,
        stat: bw1 ? `${bw1.wickets}-${bw1.runs} (${formatOvers(bw1.oversBalls)})` : '2-28 (4.0)',
        avatar: PLAYER_AVATARS.p2,
      },
      {
        name: b2?.name || 'Siddharth Menon',
        team: match.teamBName,
        stat: b2 ? `${b2.runs} (${b2.balls})` : '54 (36)',
        avatar: PLAYER_AVATARS.p3,
      },
    ];
  }, [match]);

  const allPotmNames = useMemo(() => {
    const names = new Set<string>([
      ...potmCandidates.map((c) => c.name),
      ...match.innings2.batters.map((b) => b.name),
      ...match.innings1.batters.map((b) => b.name),
      ...match.innings2.bowlers.map((b) => b.name),
    ]);
    return Array.from(names);
  }, [potmCandidates, match]);

  const handleBatterStatChange = (
    inningsNum: 1 | 2,
    playerId: string,
    field: 'runs' | 'balls' | 'fours' | 'sixes',
    value: number,
  ) => {
    const clean = Math.max(0, value || 0);
    updateMatch(match.id, (prev) => {
      if (inningsNum === 2) {
        return {
          ...prev,
          innings2: {
            ...prev.innings2,
            batters: prev.innings2.batters.map((b) => (b.playerId === playerId ? { ...b, [field]: clean } : b)),
          },
        };
      }
      return {
        ...prev,
        innings1: {
          ...prev.innings1,
          batters: prev.innings1.batters.map((b) => (b.playerId === playerId ? { ...b, [field]: clean } : b)),
        },
      };
    });
  };

  const handleConfirmPublish = () => {
    updateMatch(match.id, (prev) => ({
      ...prev,
      status: 'completed',
      summaryNote: headline,
      result: {
        outcomeType,
        winnerName,
        marginValue,
        marginUnit,
        headline,
        potmName,
        published: true,
      },
    }));
    setPublished(true);
    setIsEditingScorecard(false);
  };

  const displayedBatters = activeInningsTab === 2 ? match.innings2.batters : match.innings1.batters;

  return (
    <Shell activeNav="live-scoring" tournamentLabelOverride={match.tournamentName}>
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
            Match Result: {match.teamAName} vs {match.teamBName}
          </h1>
          <p className="font-body text-body-md text-on-surface-variant tabular-nums">
            {match.tournamentName} • {match.matchNumber} • {match.ground} • {match.oversLimit} Overs
          </p>
        </div>

        {published ? (
          <span
            role="status"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary-container text-on-primary-container border border-primary shrink-0"
          >
            <Icon name="verified" className="text-[16px]" />
            <span className="font-body text-label-md">Published &amp; Points Updated</span>
          </span>
        ) : (
          <span
            role="status"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-container text-on-amber-container border border-amber-highlight shrink-0"
          >
            <Icon name="pending" className="text-[16px]" />
            <span className="font-body text-label-md">Pending Confirmation</span>
          </span>
        )}
      </section>

      {/* Result Outcome & Margin Card */}
      <section className="bg-surface border border-outline-variant rounded p-5 shadow-sm flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-outline-variant">
          <div className="flex flex-col gap-1">
            <span className="font-body text-label-md text-on-surface-variant">Official Match Outcome</span>
            <h2 className="font-headline text-headline-md text-primary">{headline}</h2>
          </div>

          <div role="radiogroup" aria-label="Match outcome type" className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'win', label: 'Win' },
                { id: 'tie', label: 'Tie' },
                { id: 'super-over', label: 'Super Over' },
                { id: 'no-result', label: 'No Result' },
              ] as { id: OutcomeType; label: string }[]
            ).map((opt) => {
              const active = outcomeType === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setOutcomeType(opt.id);
                    setPublished(false);
                  }}
                  className={`px-3.5 py-2 rounded cursor-pointer transition-colors duration-state-change ${
                    active
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle'
                  }`}
                >
                  <span className="font-body text-label-md whitespace-nowrap">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Team Score Summary Strip */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 tabular-nums">
          <div className="bg-surface-subtle border border-outline-variant rounded p-4 flex items-center justify-between gap-3">
            <div className="flex flex-col">
              <span className="font-body text-label-sm text-on-surface-variant">1st Innings</span>
              <span className="font-body text-title-md text-on-surface">{match.innings1.battingTeam}</span>
            </div>
            <div className="text-right">
              <span className="font-headline text-headline-md text-on-surface">
                {match.innings1.runs}/{match.innings1.wickets}
              </span>
              <span className="font-body text-body-sm text-on-surface-variant block">
                {formatOvers(match.innings1.legalBalls)} ov
              </span>
            </div>
          </div>

          <div className="bg-primary-container border border-primary/25 rounded p-4 flex items-center justify-between gap-3">
            <div className="flex flex-col">
              <span className="font-body text-label-sm text-on-primary-container">2nd Innings</span>
              <span className="font-body text-title-md text-on-primary-container">{match.innings2.battingTeam}</span>
            </div>
            <div className="text-right">
              <span className="font-headline text-headline-md text-on-primary-container">
                {match.innings2.runs}/{match.innings2.wickets}
              </span>
              <span className="font-body text-body-sm text-on-primary-container block">
                {formatOvers(match.innings2.legalBalls)} ov
              </span>
            </div>
          </div>
        </div>

        {/* Win Margin Controls OR Alternate Outcome Note */}
        {outcomeType === 'win' ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="winner-select" className="font-body text-label-md text-on-surface">
                Winning team
              </label>
              <select
                id="winner-select"
                value={winnerName}
                onChange={(e) => {
                  setWinnerName(e.target.value);
                  setPublished(false);
                }}
                className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              >
                <option value={match.teamAName}>{match.teamAName}</option>
                <option value={match.teamBName}>{match.teamBName}</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="margin-value" className="font-body text-label-md text-on-surface">
                Margin
              </label>
              <input
                id="margin-value"
                type="number"
                min={1}
                max={300}
                value={marginValue}
                onChange={(e) => {
                  setMarginValue(Math.max(1, Number(e.target.value) || 1));
                  setPublished(false);
                }}
                className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md font-body text-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="margin-unit" className="font-body text-label-md text-on-surface">
                By
              </label>
              <select
                id="margin-unit"
                value={marginUnit}
                onChange={(e) => {
                  setMarginUnit(e.target.value as 'wickets' | 'runs');
                  setPublished(false);
                }}
                className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              >
                <option value="wickets">wickets</option>
                <option value="runs">runs</option>
              </select>
            </div>
          </div>
        ) : (
          <div className="bg-amber-container border border-amber-highlight rounded p-3.5 flex items-center justify-between gap-3">
            <span className="font-body text-body-md text-on-amber-container">
              {outcomeType === 'tie'
                ? 'Match ended in a tie. Each team receives 1 point.'
                : outcomeType === 'super-over'
                  ? `Scores level after ${match.oversLimit} overs. Proceed to Super Over to decide the winner.`
                  : 'Match abandoned due to weather/unplayable conditions. 1 point awarded to each team.'}
            </span>
          </div>
        )}
      </section>

      {/* Player of the Match Picker */}
      <section className="bg-surface border border-outline-variant rounded p-5 shadow-sm flex flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-headline text-headline-md text-on-surface">Player of the Match</h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Select from top match performers or pick any player from either XI.
            </p>
          </div>
          <div className="w-full sm:w-64">
            <label htmlFor="potm-select" className="sr-only">
              Or choose any player
            </label>
            <select
              id="potm-select"
              value={potmName}
              onChange={(e) => {
                setPotmName(e.target.value);
                setPublished(false);
              }}
              className="w-full px-3 py-2 rounded bg-surface border border-outline-variant text-body-md font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            >
              {allPotmNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {potmCandidates.map((cand) => {
            const selected = potmName === cand.name;
            return (
              <button
                key={cand.name}
                type="button"
                onClick={() => {
                  setPotmName(cand.name);
                  setPublished(false);
                }}
                className={`text-left p-4 rounded flex items-center gap-3.5 cursor-pointer transition-colors duration-state-change ${
                  selected
                    ? 'bg-primary-container border-2 border-primary'
                    : 'bg-surface border border-outline-variant hover:bg-surface-subtle'
                }`}
              >
                <PlayerAvatar src={cand.avatar} name={cand.name} size="lg" />
                <div className="flex flex-col min-w-0">
                  <span
                    className={`font-body text-title-md ${
                      selected ? 'text-on-primary-container' : 'text-on-surface'
                    }`}
                  >
                    {cand.name}
                  </span>
                  <span
                    className={`font-body text-body-sm tabular-nums ${
                      selected ? 'text-on-primary-container' : 'text-on-surface-variant'
                    }`}
                  >
                    {cand.team} • {cand.stat}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Editable Scorecard */}
      <section className="bg-surface border border-outline-variant rounded shadow-sm overflow-hidden flex flex-col">
        <header className="px-5 py-4 border-b border-outline-variant flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveInningsTab(2)}
              className={`px-3.5 py-2 rounded cursor-pointer ${
                activeInningsTab === 2
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle'
              }`}
            >
              <span className="font-body text-label-md tabular-nums">
                2nd Innings ({match.innings2.runs}/{match.innings2.wickets})
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveInningsTab(1)}
              className={`px-3.5 py-2 rounded cursor-pointer ${
                activeInningsTab === 1
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle'
              }`}
            >
              <span className="font-body text-label-md tabular-nums">
                1st Innings ({match.innings1.runs}/{match.innings1.wickets})
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsEditingScorecard((e) => !e)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-surface border border-outline-variant hover:bg-surface-subtle text-on-surface cursor-pointer"
          >
            <Icon name={isEditingScorecard ? 'check' : 'edit'} className="text-[18px]" />
            <span className="font-body text-label-md whitespace-nowrap">
              {isEditingScorecard ? 'Save scorecard edits' : 'Edit scorecard'}
            </span>
          </button>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-subtle border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-5 py-3 text-on-surface-variant">
                  <span className="font-body text-label-sm">Batter</span>
                </th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant">
                  <span className="font-body text-label-sm">Dismissal</span>
                </th>
                <th scope="col" className="px-3 py-3 text-right text-on-surface-variant">
                  <span className="font-body text-label-sm">R</span>
                </th>
                <th scope="col" className="px-3 py-3 text-right text-on-surface-variant">
                  <span className="font-body text-label-sm">B</span>
                </th>
                <th scope="col" className="px-3 py-3 text-right text-on-surface-variant">
                  <span className="font-body text-label-sm">4s</span>
                </th>
                <th scope="col" className="px-5 py-3 text-right text-on-surface-variant">
                  <span className="font-body text-label-sm">6s</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant tabular-nums">
              {displayedBatters.map((b) => (
                <tr key={b.playerId}>
                  <td className="px-5 py-3 font-body text-label-lg text-on-surface">
                    {b.name}
                    {!b.isOut ? ' *' : ''}
                  </td>
                  <td className={`px-4 py-3 font-body text-body-md ${b.isOut ? 'text-on-surface-variant' : 'text-primary'}`}>
                    {b.dismissal}
                  </td>
                  <td className="px-3 py-3 text-right">
                    <input
                      type="number"
                      min={0}
                      value={b.runs}
                      readOnly={!isEditingScorecard}
                      onChange={(e) =>
                        handleBatterStatChange(activeInningsTab, b.playerId, 'runs', Number(e.target.value))
                      }
                      className={`w-16 text-right px-2 py-1 rounded font-body text-title-md text-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                        isEditingScorecard
                          ? 'border border-outline-variant bg-surface-subtle'
                          : 'border border-transparent bg-transparent'
                      }`}
                    />
                  </td>
                  <td className="px-3 py-3 text-right">
                    <input
                      type="number"
                      min={0}
                      value={b.balls}
                      readOnly={!isEditingScorecard}
                      onChange={(e) =>
                        handleBatterStatChange(activeInningsTab, b.playerId, 'balls', Number(e.target.value))
                      }
                      className={`w-16 text-right px-2 py-1 rounded font-body text-body-md text-on-surface-variant focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                        isEditingScorecard
                          ? 'border border-outline-variant bg-surface-subtle'
                          : 'border border-transparent bg-transparent'
                      }`}
                    />
                  </td>
                  <td className="px-3 py-3 text-right">
                    <input
                      type="number"
                      min={0}
                      value={b.fours}
                      readOnly={!isEditingScorecard}
                      onChange={(e) =>
                        handleBatterStatChange(activeInningsTab, b.playerId, 'fours', Number(e.target.value))
                      }
                      className={`w-14 text-right px-2 py-1 rounded font-body text-body-md text-on-surface-variant focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                        isEditingScorecard
                          ? 'border border-outline-variant bg-surface-subtle'
                          : 'border border-transparent bg-transparent'
                      }`}
                    />
                  </td>
                  <td className="px-5 py-3 text-right">
                    <input
                      type="number"
                      min={0}
                      value={b.sixes}
                      readOnly={!isEditingScorecard}
                      onChange={(e) =>
                        handleBatterStatChange(activeInningsTab, b.playerId, 'sixes', Number(e.target.value))
                      }
                      className={`w-14 text-right px-2 py-1 rounded font-body text-body-md text-on-surface-variant focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                        isEditingScorecard
                          ? 'border border-outline-variant bg-surface-subtle'
                          : 'border border-transparent bg-transparent'
                      }`}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Confirm & Publish Bar */}
      <section className="bg-surface border border-outline-variant rounded p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <span className="font-body text-title-md text-on-surface">Points table update preview</span>
          <span className="font-body text-body-md text-on-surface-variant tabular-nums">{pointsPreview}</span>
        </div>

        <button
          type="button"
          onClick={handleConfirmPublish}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change shadow-sm cursor-pointer"
        >
          <Icon name="check_circle" />
          <span className="font-body text-label-lg whitespace-nowrap">
            {published ? 'Result published' : 'Confirm and publish result'}
          </span>
        </button>
      </section>
    </Shell>
  );
}
