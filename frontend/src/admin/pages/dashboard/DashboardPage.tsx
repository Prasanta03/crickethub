import React, { useMemo, useState } from 'react';
import { Shell } from '../../components/Shell';
import { Icon } from '../../components/Icon';
import { CreateTournamentModal } from '../../components/CreateTournamentModal';
import { useArena } from '../../context/ArenaContext';

type MatchFilter = 'all' | 'live' | 'upcoming' | 'completed';

export function DashboardPage() {
  const { tournaments, teams, players, matches, selectedTournamentScope, navigate } = useArena();
  const [filter, setFilter] = useState<MatchFilter>('all');
  const [createOpen, setCreateOpen] = useState(false);

  const scopedMatches = useMemo(() => {
    if (selectedTournamentScope === 'All Active Tournaments') return matches;
    return matches.filter((m) => m.tournamentName === selectedTournamentScope);
  }, [matches, selectedTournamentScope]);

  const counts = useMemo(() => {
    const live = scopedMatches.filter((m) => m.status === 'live' || m.status === 'innings-break').length;
    const upcoming = scopedMatches.filter((m) => m.status === 'upcoming' || m.status === 'delayed').length;
    const completed = scopedMatches.filter((m) => m.status === 'completed').length;
    return { all: scopedMatches.length, live, upcoming, completed };
  }, [scopedMatches]);

  const filteredMatches = useMemo(() => {
    if (filter === 'all') return scopedMatches;
    if (filter === 'live') return scopedMatches.filter((m) => m.status === 'live' || m.status === 'innings-break');
    if (filter === 'upcoming') return scopedMatches.filter((m) => m.status === 'upcoming' || m.status === 'delayed');
    return scopedMatches.filter((m) => m.status === 'completed');
  }, [scopedMatches, filter]);

  const activeTournamentsCount = tournaments.filter((t) => t.status === 'live' || t.status === 'upcoming').length;
  const firstUpcoming = scopedMatches.find((m) => m.status === 'upcoming') ?? scopedMatches[0];

  const formatOvers = (legalBalls: number) => `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`;

  return (
    <Shell activeNav="dashboard">
      {/* Page Title & Primary Action */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">Dashboard</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Overview of active cricket leagues, registered squads, and today&apos;s match schedule.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change shadow-sm cursor-pointer"
          >
            <Icon name="add" />
            <span className="font-body text-label-lg whitespace-nowrap">Create tournament</span>
          </button>
        </div>
      </section>

      {/* Stat Cards Grid */}
      <section aria-label="Tournament metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <article className="h-full bg-surface border border-outline-variant rounded p-5 flex flex-col justify-between gap-3 shadow-sm">
          <header className="flex items-center justify-between gap-2">
            <span className="font-body text-label-md text-on-surface-variant">Active tournaments</span>
            <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-primary-container text-on-primary-container">
              <Icon name="emoji_events" />
            </span>
          </header>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-headline text-display-lg text-on-surface tabular-nums">
              {activeTournamentsCount}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant tabular-nums">{tournaments.length} total</span>
          </div>
        </article>

        <article className="h-full bg-surface border border-outline-variant rounded p-5 flex flex-col justify-between gap-3 shadow-sm">
          <header className="flex items-center justify-between gap-2">
            <span className="font-body text-label-md text-on-surface-variant">Teams</span>
            <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-primary-container text-on-primary-container">
              <Icon name="groups" />
            </span>
          </header>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-headline text-display-lg text-on-surface tabular-nums">
              {teams.length}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
              {teams.filter((t) => t.tournamentId).length} assigned
            </span>
          </div>
        </article>

        <article className="h-full bg-surface border border-outline-variant rounded p-5 flex flex-col justify-between gap-3 shadow-sm">
          <header className="flex items-center justify-between gap-2">
            <span className="font-body text-label-md text-on-surface-variant">Players</span>
            <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-primary-container text-on-primary-container">
              <Icon name="person" />
            </span>
          </header>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-headline text-display-lg text-on-surface tabular-nums">
              {players.length}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant tabular-nums">Registered</span>
          </div>
        </article>

        <article className="h-full bg-surface border border-outline-variant rounded p-5 flex flex-col justify-between gap-3 shadow-sm">
          <header className="flex items-center justify-between gap-2">
            <span className="font-body text-label-md text-on-surface-variant">Matches today</span>
            <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-amber-container text-on-amber-container">
              <Icon name="sports_cricket" />
            </span>
          </header>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-headline text-display-lg text-on-surface tabular-nums">{counts.all}</span>
            <span className="font-body text-label-md text-wicket-red tabular-nums">{counts.live} live now</span>
          </div>
        </article>
      </section>

      {/* Today's Matches Section */}
      <section aria-labelledby="todays-matches-heading" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <h2 id="todays-matches-heading" className="font-headline text-headline-md text-on-surface">
              Today&apos;s matches
            </h2>
            <div
              className="inline-flex items-center gap-1 p-1 rounded bg-surface border border-outline-variant"
              role="tablist"
              aria-label="Filter today's matches"
            >
              {(
                [
                  { id: 'all', label: `All (${counts.all})` },
                  { id: 'live', label: `Live (${counts.live})` },
                  { id: 'upcoming', label: `Upcoming (${counts.upcoming})` },
                  { id: 'completed', label: `Completed (${counts.completed})` },
                ] as { id: MatchFilter; label: string }[]
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(tab.id)}
                    className={`px-3 py-1 rounded-sm transition-colors duration-state-change cursor-pointer whitespace-nowrap ${
                      active ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <span className="font-body text-label-md tabular-nums">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (firstUpcoming) navigate({ page: 'match-setup', matchId: firstUpcoming.id });
            }}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change shadow-sm cursor-pointer"
          >
            <Icon name="play_arrow" className="text-[18px]" />
            <span className="font-body text-label-lg whitespace-nowrap">Start match</span>
          </button>
        </div>

        {/* Matches Table */}
        <div className="bg-surface border border-outline-variant rounded overflow-x-auto shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-subtle border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-5 py-3.5 text-on-surface-variant">
                  <span className="font-body text-label-md">Fixture &amp; Ground</span>
                </th>
                <th scope="col" className="px-5 py-3.5 text-on-surface-variant">
                  <span className="font-body text-label-md">Tournament</span>
                </th>
                <th scope="col" className="px-5 py-3.5 text-on-surface-variant">
                  <span className="font-body text-label-md">Score / Time</span>
                </th>
                <th scope="col" className="px-5 py-3.5 text-on-surface-variant">
                  <span className="font-body text-label-md">Status</span>
                </th>
                <th scope="col" className="px-5 py-3.5 text-right text-on-surface-variant">
                  <span className="font-body text-label-md">Action</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filteredMatches.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-body-md text-on-surface-variant">
                    No matches found for this filter.
                  </td>
                </tr>
              ) : (
                filteredMatches.map((m) => (
                  <tr key={m.id} className="hover:bg-surface-subtle transition-colors duration-state-change">
                    <td className="px-5 py-4">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-body text-title-md text-on-surface">
                          {m.teamAName} vs {m.teamBName}
                        </span>
                        <span className="font-body text-body-sm text-on-surface-variant">
                          {m.ground} · {m.matchNumber}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-body text-body-md text-on-surface">{m.tournamentName}</span>
                    </td>
                    <td className="px-5 py-4">
                      {m.status === 'live' || m.status === 'innings-break' ? (
                        <div className="flex flex-col gap-0.5">
                          <span className="font-body text-title-md text-on-surface tabular-nums">
                            {m.innings2.runs}/<span className="text-wicket-red">{m.innings2.wickets}</span>{' '}
                            <span className="font-body text-body-sm text-on-surface-variant font-normal">
                              ({formatOvers(m.innings2.legalBalls)} ov)
                            </span>
                          </span>
                          <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                            {m.summaryNote}
                          </span>
                        </div>
                      ) : m.status === 'completed' ? (
                        <div className="flex flex-col gap-0.5">
                          <span className="font-body text-title-md text-on-surface tabular-nums">
                            {m.innings1.runs}/{m.innings1.wickets} vs {m.innings2.runs}/{m.innings2.wickets}
                          </span>
                          <span className="font-body text-body-sm text-primary tabular-nums">
                            {m.result?.headline ?? m.summaryNote}
                          </span>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-0.5">
                          <span className="font-body text-title-md text-on-surface tabular-nums">
                            {m.scheduledTime}
                          </span>
                          <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                            {m.summaryNote}
                          </span>
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      {m.status === 'live' ? (
                        <span
                          role="status"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-wicket-red text-on-wicket-red"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-on-wicket-red" aria-hidden="true" />
                          <span className="font-body text-label-sm uppercase">LIVE</span>
                        </span>
                      ) : m.status === 'innings-break' ? (
                        <span
                          role="status"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-container text-on-amber-container"
                        >
                          <span className="font-body text-label-sm">Innings Break</span>
                        </span>
                      ) : m.status === 'completed' ? (
                        <span
                          role="status"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container"
                        >
                          <span className="font-body text-label-sm">Completed</span>
                        </span>
                      ) : (
                        <span
                          role="status"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-container text-on-amber-container"
                        >
                          <span className="font-body text-label-sm">
                            {m.status === 'delayed' ? 'Delayed' : 'Upcoming'}
                          </span>
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      {m.status === 'live' ? (
                        <button
                          type="button"
                          onClick={() => navigate({ page: 'live-scoring', matchId: m.id })}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle transition-colors duration-state-change cursor-pointer whitespace-nowrap"
                        >
                          <Icon name="scoreboard" className="text-[18px] text-wicket-red" />
                          <span className="font-body text-label-md">Live console</span>
                        </button>
                      ) : m.status === 'innings-break' ? (
                        <button
                          type="button"
                          onClick={() => navigate({ page: 'innings-break', matchId: m.id })}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle transition-colors duration-state-change cursor-pointer whitespace-nowrap"
                        >
                          <Icon name="hourglass_top" className="text-[18px] text-on-amber-container" />
                          <span className="font-body text-label-md">Resume innings</span>
                        </button>
                      ) : m.status === 'completed' ? (
                        <button
                          type="button"
                          onClick={() => navigate({ page: 'match-result', matchId: m.id })}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle transition-colors duration-state-change cursor-pointer whitespace-nowrap"
                        >
                          <Icon name="summarize" className="text-[18px] text-on-surface-variant" />
                          <span className="font-body text-label-md">Scorecard</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => navigate({ page: 'match-setup', matchId: m.id })}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover transition-colors duration-state-change cursor-pointer whitespace-nowrap"
                        >
                          <Icon name="play_arrow" className="text-[18px]" />
                          <span className="font-body text-label-md">Start match</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <CreateTournamentModal open={createOpen} onClose={() => setCreateOpen(false)} />
    </Shell>
  );
}
