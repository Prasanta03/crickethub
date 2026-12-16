import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { TEAMS, TOURNAMENTS } from '../data/cricketData';

type TournamentTab = 'fixtures' | 'points' | 'stats' | 'teams';

export const TournamentDetailScreen: React.FC = () => {
  const { route, prefs, toggleDarkMode, goBack, openTeam, openMatch, navigate } = useApp();
  const [activeTab, setActiveTab] = useState<TournamentTab>('points');

  const tournament = TOURNAMENTS[route.tournamentId] || TOURNAMENTS.premier;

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
                  {tournament.name}
                </h1>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                  {tournament.subtitle}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label="Toggle dark mode"
              className="w-9 h-9 rounded-full bg-light-surface-subtle dark:bg-dark-surface-subtle text-light-on-surface dark:text-dark-on-surface flex items-center justify-center shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {prefs.darkMode ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
          </div>

          <nav
            aria-label="Tournament sections"
            className="grid grid-cols-4 border-t border-light-outline-variant dark:border-dark-outline-variant"
          >
            {(['fixtures', 'points', 'stats', 'teams'] as TournamentTab[]).map((tab) => {
              const selected = activeTab === tab;
              const label =
                tab === 'fixtures' ? 'Fixtures' : tab === 'points' ? 'Points Table' : tab === 'stats' ? 'Stats' : 'Teams';
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  aria-selected={selected}
                  className={`py-2.5 px-2 border-b-2 cursor-pointer transition-colors ${
                    selected
                      ? 'border-primary text-primary dark:text-dark-on-primary-container'
                      : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  <span className="font-body text-label-md whitespace-nowrap">{label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 pt-4 pb-10 flex flex-col gap-5">
        {/* POINTS TABLE TAB */}
        {activeTab === 'points' && (
          <div className="flex flex-col gap-5">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {tournament.groups.map((group) => (
                <article
                  key={group.name}
                  className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-hidden shadow-sm"
                >
                  <header className="px-3.5 py-2.5 bg-light-surface-subtle dark:bg-dark-surface-subtle border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
                    <h2 className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">{group.name}</h2>
                    <span className="font-body text-label-sm text-primary dark:text-dark-on-primary-container">
                      {group.qualifyNote}
                    </span>
                  </header>

                  <div className="overflow-x-auto no-scrollbar">
                    <table className="w-full text-left border-collapse min-w-[460px] tabular-nums">
                      <thead className="bg-light-surface-subtle/60 dark:bg-dark-surface-subtle/60 border-b border-light-outline-variant dark:border-dark-outline-variant">
                        <tr>
                          <th scope="col" className="px-2.5 py-2 text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                            #
                          </th>
                          <th scope="col" className="px-2 py-2 text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                            Team
                          </th>
                          <th scope="col" className="px-1.5 py-2 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                            P
                          </th>
                          <th scope="col" className="px-1.5 py-2 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                            W
                          </th>
                          <th scope="col" className="px-1.5 py-2 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                            L
                          </th>
                          <th scope="col" className="px-1.5 py-2 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                            T
                          </th>
                          <th scope="col" className="px-1.5 py-2 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                            NR
                          </th>
                          <th scope="col" className="px-1.5 py-2 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                            Pts
                          </th>
                          <th scope="col" className="px-2 py-2 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                            NRR
                          </th>
                          <th scope="col" className="px-2.5 py-2 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                            Last 5
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                        {group.rows.map((row) => (
                          <tr
                            key={row.teamId}
                            className={row.qualified ? 'bg-light-primary-container/45 dark:bg-dark-primary-container/30' : ''}
                          >
                            <td
                              className={`px-2.5 py-2.5 font-body text-label-md ${
                                row.qualified
                                  ? 'text-primary dark:text-dark-on-primary-container'
                                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                              }`}
                            >
                              {row.rank}
                            </td>
                            <td className="px-2 py-2.5 font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                              <button
                                type="button"
                                onClick={() => openTeam(row.teamId)}
                                className="flex items-center gap-1.5 hover:text-primary hover:underline cursor-pointer text-left"
                              >
                                <span>{row.teamName}</span>
                                {row.qualified && (
                                  <span className="px-1 rounded bg-primary text-on-primary font-body text-label-sm">Q</span>
                                )}
                              </button>
                            </td>
                            <td className="px-1.5 py-2.5 text-right font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                              {row.played}
                            </td>
                            <td className="px-1.5 py-2.5 text-right font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                              {row.won}
                            </td>
                            <td className="px-1.5 py-2.5 text-right font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              {row.lost}
                            </td>
                            <td className="px-1.5 py-2.5 text-right font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              {row.tied}
                            </td>
                            <td className="px-1.5 py-2.5 text-right font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              {row.nr}
                            </td>
                            <td className="px-1.5 py-2.5 text-right font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                              {row.points}
                            </td>
                            <td
                              className={`px-2 py-2.5 text-right font-body text-body-sm ${
                                row.nrr.startsWith('+')
                                  ? 'text-primary dark:text-dark-on-primary-container'
                                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                              }`}
                            >
                              {row.nrr}
                            </td>
                            <td className="px-2.5 py-2.5">
                              <div className="flex items-center justify-end gap-1">
                                {row.last5.map((res, i) => (
                                  <span
                                    key={i}
                                    className={`w-4 h-4 rounded-full text-[10px] font-body font-semibold flex items-center justify-center ${
                                      res === 'W'
                                        ? 'bg-primary text-on-primary'
                                        : res === 'L'
                                          ? 'bg-wicket-red text-on-wicket-red'
                                          : res === 'T'
                                            ? 'bg-amber-highlight text-on-amber-highlight'
                                            : 'bg-light-surface-subtle dark:bg-dark-surface-subtle text-light-on-surface-variant dark:text-dark-on-surface-variant'
                                    }`}
                                  >
                                    {res}
                                  </span>
                                ))}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </article>
              ))}
            </div>

            {/* Knockout Bracket */}
            <section
              aria-labelledby="bracket-heading"
              className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 flex flex-col gap-4 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <h2 id="bracket-heading" className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Knockout bracket
                </h2>
                <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {tournament.knockouts.dates}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 items-center max-w-2xl">
                <div className="flex flex-col gap-3">
                  {tournament.knockouts.semifinals.map((sf) => (
                    <div
                      key={sf.label}
                      className="p-3 rounded bg-light-surface-subtle dark:bg-dark-surface-subtle border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1.5"
                    >
                      <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {sf.label}
                      </span>
                      <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                        {sf.team1}
                      </span>
                      <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                        {sf.team2}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-3 h-24 border-y-2 border-r-2 border-light-outline dark:border-dark-outline rounded-r shrink-0" aria-hidden="true" />
                  <div className="flex-1 p-3 rounded bg-light-primary-container dark:bg-dark-primary-container border border-primary/30 flex flex-col gap-1.5">
                    <div className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[15px] text-primary" aria-hidden="true">
                        emoji_events
                      </span>
                      <span className="font-body text-label-sm text-light-on-primary-container dark:text-dark-on-primary-container">
                        {tournament.knockouts.final.label}
                      </span>
                    </div>
                    <span className="font-body text-label-md text-light-on-primary-container dark:text-dark-on-primary-container">
                      {tournament.knockouts.final.team1}
                    </span>
                    <span className="font-body text-label-md text-light-on-primary-container dark:text-dark-on-primary-container">
                      {tournament.knockouts.final.team2}
                    </span>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* FIXTURES TAB */}
        {activeTab === 'fixtures' && (
          <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 flex flex-col gap-3 shadow-sm max-w-2xl">
            <h2 className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">Upcoming fixtures</h2>
            <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {tournament.upcomingFixtures.map((fix, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => fix.matchId && openMatch(fix.matchId)}
                  className="w-full py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3 text-left cursor-pointer hover:text-primary"
                >
                  <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {fix.text}
                  </span>
                  <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
                    chevron_right
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* STATS TAB */}
        {activeTab === 'stats' && (
          <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 flex flex-col gap-4 shadow-sm max-w-2xl">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
                Tournament leaders
              </h2>
              <button
                type="button"
                onClick={() => navigate({ screen: 'stats' })}
                className="px-3.5 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-body text-label-md cursor-pointer"
              >
                Open full leaderboards
              </button>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {tournament.leadersSummary}
            </p>
          </section>
        )}

        {/* TEAMS TAB */}
        {activeTab === 'teams' && (
          <section className="flex flex-col gap-3">
            <h2 className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
              {tournament.participatingTeamIds.length} Participating teams
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {tournament.participatingTeamIds.map((tid) => {
                const t = TEAMS[tid];
                if (!t) return null;
                return (
                  <button
                    key={tid}
                    type="button"
                    onClick={() => openTeam(tid)}
                    className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary rounded-md p-3.5 flex items-center justify-between gap-3 text-left shadow-sm cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center font-body text-label-sm shrink-0">
                        {t.shortCode}
                      </span>
                      <div className="flex flex-col min-w-0">
                        <span className="font-body text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">
                          {t.name}
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                          {t.groupName} • {t.captain}
                        </span>
                      </div>
                    </div>
                    <span className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true">
                      chevron_right
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
