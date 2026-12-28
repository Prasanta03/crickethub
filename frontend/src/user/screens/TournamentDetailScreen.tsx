import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';

type TournamentTab = 'fixtures' | 'points' | 'stats' | 'teams';

export const TournamentDetailScreen: React.FC = () => {
  const {
    route,
    prefs,
    toggleDarkMode,
    goBack,
    openTeam,
    openMatch,
    navigate,
    liveTournaments,
    liveTeams,
    liveLeaderboards,
    matches,
  } = useApp();
  const [activeTab, setActiveTab] = useState<TournamentTab>('points');

  const tournament = liveTournaments.find((t) => t.id === route.tournamentId);
  const tournamentTeams = useMemo(
    () => liveTeams.filter((tm) => tm.tournamentId === route.tournamentId),
    [liveTeams, route.tournamentId],
  );
  const tournamentMatches = useMemo(
    () => matches.filter((m) => m.tournamentId === route.tournamentId),
    [matches, route.tournamentId],
  );

  const groupRows = useMemo(() => {
    const completed = tournamentMatches.filter((m) => m.status === 'completed');
    const buildRowsFor = (groupName: string) =>
      tournamentTeams
        .filter((tm) => (tm.groupName || 'Group A') === groupName)
        .map((tm) => {
          let played = 0;
          let won = 0;
          let lost = 0;
          let tied = 0;
          for (const m of completed) {
            if (m.teamAId !== tm.id && m.teamBId !== tm.id) continue;
            played += 1;
            const winText = (m.statusText || '').toLowerCase();
            if (winText.includes('tie') || winText.includes('no result')) {
              tied += 1;
            } else if (winText.includes(tm.name.toLowerCase())) {
              won += 1;
            } else {
              lost += 1;
            }
          }
          return {
            teamId: tm.id,
            teamName: tm.name,
            played,
            won,
            lost,
            tied,
            points: won * 2 + tied,
          };
        })
        .sort((a, b) => b.points - a.points || b.won - a.won);

    return [
      { name: 'Group A', rows: buildRowsFor('Group A') },
      { name: 'Group B', rows: buildRowsFor('Group B') },
    ].filter((g) => g.rows.length > 0);
  }, [tournamentMatches, tournamentTeams]);

  const subtitle = tournament
    ? `${tournamentTeams.length} Teams • ${tournament.format} • ${tournament.dateRange}`
    : 'Tournament';

  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
      {/* Sticky Tournament Header + Tabs */}
      <header className="sticky top-0 z-20 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant shadow-sm">
        <div className="max-w-5xl mx-auto">
          <div className="px-4 md:px-6 pt-3 pb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={goBack}
                aria-label="Back to Tournaments"
                className="w-9 h-9 rounded-full bg-light-surface-subtle dark:bg-dark-surface-subtle text-light-on-surface dark:text-dark-on-surface flex items-center justify-center shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_back
                </span>
              </button>
              <div className="flex flex-col min-w-0">
                <h1 className="font-body text-title-lg text-light-on-surface dark:text-dark-on-surface leading-tight truncate">
                  {tournament?.name ?? 'Tournament Not Found'}
                </h1>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                  {subtitle}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label="Toggle dark mode"
              className="w-9 h-9 rounded-full bg-light-surface-subtle dark:bg-dark-surface-subtle text-light-on-surface dark:text-dark-on-surface flex items-center justify-center shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                {prefs.darkMode ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
          </div>

          <div role="tablist" aria-label="Tournament sections" className="px-4 md:px-6 flex items-center gap-6 overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'fixtures', label: 'Fixtures' },
                { id: 'points', label: 'Points Table' },
                { id: 'stats', label: 'Stats' },
                { id: 'teams', label: 'Teams' },
              ] as { id: TournamentTab; label: string }[]
            ).map((t) => {
              const selected = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(t.id)}
                  className={`py-2.5 text-body-md font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    selected
                      ? 'border-primary text-primary dark:text-dark-on-primary-container font-semibold'
                      : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 md:px-6 py-5 flex flex-col gap-5">
        {!tournament ? (
          <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-8 text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            This tournament does not exist or has not been published yet.
          </div>
        ) : (
          <>
            {/* POINTS TABLE */}
            {activeTab === 'points' && (
              <div className="flex flex-col gap-5">
                {groupRows.length === 0 ? (
                  <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-8 text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    No teams or standings available for {tournament.name} yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {groupRows.map((group) => (
                      <section
                        key={group.name}
                        aria-label={group.name}
                        className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-hidden shadow-sm"
                      >
                        <header className="px-4 py-3 bg-light-surface-subtle dark:bg-dark-surface-subtle border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
                          <h2 className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
                            {group.name}
                          </h2>
                          <span className="font-body text-label-sm text-primary dark:text-dark-on-primary-container">
                            Top 2 qualify
                          </span>
                        </header>

                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse tabular-nums">
                            <thead>
                              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                <th className="py-2.5 pl-4 pr-2">#</th>
                                <th className="py-2.5 px-2">Team</th>
                                <th className="py-2.5 px-2 text-center">P</th>
                                <th className="py-2.5 px-2 text-center">W</th>
                                <th className="py-2.5 px-2 text-center">L</th>
                                <th className="py-2.5 px-2 text-center">T</th>
                                <th className="py-2.5 pl-2 pr-4 text-right">Pts</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant font-body text-body-md">
                              {group.rows.map((row, idx) => (
                                <tr
                                  key={row.teamId}
                                  onClick={() => openTeam(row.teamId)}
                                  className="hover:bg-light-surface-subtle/50 dark:hover:bg-dark-surface-subtle/50 cursor-pointer"
                                >
                                  <td className="py-2.5 pl-4 pr-2 font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                    {idx + 1}
                                  </td>
                                  <td className="py-2.5 px-2 font-body text-label-lg text-light-on-surface dark:text-dark-on-surface">
                                    {row.teamName}
                                  </td>
                                  <td className="py-2.5 px-2 text-center">{row.played}</td>
                                  <td className="py-2.5 px-2 text-center">{row.won}</td>
                                  <td className="py-2.5 px-2 text-center">{row.lost}</td>
                                  <td className="py-2.5 px-2 text-center">{row.tied}</td>
                                  <td className="py-2.5 pl-2 pr-4 text-right font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
                                    {row.points}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </section>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* FIXTURES */}
            {activeTab === 'fixtures' && (
              <section className="flex flex-col gap-3">
                {tournamentMatches.length === 0 ? (
                  <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-8 text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    No matches scheduled for {tournament.name} yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {tournamentMatches.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => openMatch(m.id)}
                        className="text-left bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 flex flex-col gap-2 hover:border-primary transition-colors cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {m.stageLabel} • {m.venue}
                          </span>
                          <span className="font-body text-label-sm text-primary uppercase">{m.status}</span>
                        </div>
                        <span className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
                          {m.teamAName} vs {m.teamBName}
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {m.statusText}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* STATS */}
            {activeTab === 'stats' && (
              <section className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-body text-title-lg text-light-on-surface dark:text-dark-on-surface">
                    Tournament leaders
                  </h2>
                  <button
                    type="button"
                    onClick={() => navigate({ screen: 'stats' })}
                    className="px-3.5 py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-body text-label-md cursor-pointer"
                  >
                    Open full leaderboards
                  </button>
                </div>

                {liveLeaderboards.orangeCap.length === 0 && liveLeaderboards.purpleCap.length === 0 ? (
                  <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-8 text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    No player stats recorded for {tournament.name} yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {liveLeaderboards.orangeCap[0] && (
                      <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 flex items-center justify-between">
                        <div>
                          <span className="font-body text-label-sm text-primary">TOP RUNS</span>
                          <p className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
                            {liveLeaderboards.orangeCap[0].name}
                          </p>
                        </div>
                        <span className="font-headline text-headline-lg text-primary tabular-nums">
                          {liveLeaderboards.orangeCap[0].runs}
                        </span>
                      </div>
                    )}
                    {liveLeaderboards.purpleCap[0] && (
                      <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 flex items-center justify-between">
                        <div>
                          <span className="font-body text-label-sm text-primary">TOP WICKETS</span>
                          <p className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
                            {liveLeaderboards.purpleCap[0].name}
                          </p>
                        </div>
                        <span className="font-headline text-headline-lg text-primary tabular-nums">
                          {liveLeaderboards.purpleCap[0].wickets}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </section>
            )}

            {/* TEAMS */}
            {activeTab === 'teams' && (
              <section className="flex flex-col gap-3">
                {tournamentTeams.length === 0 ? (
                  <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-8 text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    No teams assigned to {tournament.name} yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {tournamentTeams.map((team) => (
                      <button
                        key={team.id}
                        type="button"
                        onClick={() => openTeam(team.id)}
                        className="text-left bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 flex items-center justify-between gap-3 shadow-sm hover:border-primary transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-11 h-11 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center font-headline text-title-md shrink-0">
                            {team.shortCode}
                          </span>
                          <div className="flex flex-col min-w-0">
                            <span className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                              {team.name}
                            </span>
                            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                              {team.groupName} • {team.squadCount} Players • Capt: {team.captain}
                            </span>
                          </div>
                        </div>
                        <span className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" aria-hidden="true">
                          chevron_right
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
};
