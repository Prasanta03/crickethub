import React from 'react';
import { AppShell } from '../components/AppShell';
import { MatchCard } from '../components/MatchCard';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { useApp } from '../context/AppContext';

export const HomeScreen: React.FC = () => {
  const { matches, prefs, navigate, openTournament, openTeam, openPlayer, liveTeams, liveTournaments, liveLeaderboards } = useApp();

  const liveMatches = matches.filter((m) => m.status === 'live');
  const upcomingMatches = matches.filter((m) => m.status === 'upcoming');
  const recentResults = matches.filter((m) => m.status === 'completed');

  const topBatter = liveLeaderboards.orangeCap[0];
  const topBowler = liveLeaderboards.purpleCap[0];
  const activeTournament = liveTournaments[0];

  return (
    <AppShell activeTab="home">
      <div className="flex flex-col gap-6">
        {/* Top Greeting & Quick Personalise Action */}
        <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              Matchday Hub
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Following {prefs.followedTeamIds.length} teams · {prefs.followedTournamentIds.length} tournament
              {prefs.followedTournamentIds.length === 1 ? '' : 's'}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate({ screen: 'onboarding' })}
              className="px-3.5 py-2 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary text-light-on-surface dark:text-dark-on-surface font-body text-label-md transition-colors cursor-pointer whitespace-nowrap"
            >
              Edit favourites
            </button>
            {!prefs.signedInPhone && (
              <button
                type="button"
                onClick={() => navigate({ screen: 'signin' })}
                className="px-3.5 py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-body text-label-md transition-colors cursor-pointer whitespace-nowrap"
              >
                Sign in
              </button>
            )}
          </div>
        </section>

        {/* Followed Teams Strip */}
        {prefs.followedTeamIds.length > 0 && (
          <section aria-label="Followed teams" className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
            {prefs.followedTeamIds.map((tid) => {
              const t = liveTeams.find((tm) => tm.id === tid);
              if (!t) return null;
              return (
                <button
                  key={tid}
                  type="button"
                  onClick={() => openTeam(tid)}
                  className="shrink-0 px-3.5 py-2 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary flex items-center gap-2.5 shadow-sm transition-colors cursor-pointer"
                >
                  <span className="w-7 h-7 rounded-full bg-primary text-on-primary flex items-center justify-center font-body text-label-sm shrink-0">
                    {t.shortCode}
                  </span>
                  <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                    {t.name}
                  </span>
                </button>
              );
            })}
          </section>
        )}

        {/* Main 2-Column Desktop Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Live & Upcoming Fixtures */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            <section aria-labelledby="home-live-heading" className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 id="home-live-heading" className="font-body text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  Live now
                </h2>
                <button
                  type="button"
                  onClick={() => navigate({ screen: 'matches' })}
                  className="font-body text-label-md text-primary dark:text-dark-on-primary-container hover:underline cursor-pointer"
                >
                  All matches
                </button>
              </div>
              <div className="flex flex-col gap-3">
                {liveMatches.map((m) => (
                  <MatchCard key={m.id} match={m} />
                ))}
              </div>
            </section>

            <section aria-labelledby="home-upcoming-heading" className="flex flex-col gap-3">
              <h2 id="home-upcoming-heading" className="font-body text-title-lg text-light-on-surface dark:text-dark-on-surface">
                Upcoming &amp; Recent
              </h2>
              <div className="flex flex-col gap-3">
                {upcomingMatches.slice(0, 1).map((m) => (
                  <MatchCard key={m.id} match={m} />
                ))}
                {recentResults.slice(0, 1).map((m) => (
                  <MatchCard key={m.id} match={m} />
                ))}
              </div>
            </section>
          </div>

          {/* Right Column: Leaderboards & Tournament Snapshot */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            {/* Tournament Leader Spotlight */}
            <section aria-labelledby="home-leaders-heading" className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 id="home-leaders-heading" className="font-body text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  Tournament Leaders
                </h2>
                <button
                  type="button"
                  onClick={() => navigate({ screen: 'stats' })}
                  className="font-body text-label-md text-primary dark:text-dark-on-primary-container hover:underline cursor-pointer"
                >
                  Leaderboards
                </button>
              </div>

              {topBatter ? (
                <div className="bg-primary text-on-primary rounded-md p-4 flex flex-col gap-3.5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-highlight text-on-amber-highlight font-body text-label-sm">
                      #1 RUN SCORER
                    </span>
                    <span className="font-body text-label-md text-on-primary/85">
                      {activeTournament?.name ?? 'Tournament'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => openPlayer(topBatter.playerId)}
                    className="flex items-center justify-between gap-3 text-left cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <PlayerAvatar
                        src=""
                        name={topBatter.name}
                        sizeClass="w-12 h-12"
                        borderClass="border-2 border-on-primary/30"
                      />
                      <div className="flex flex-col min-w-0">
                        <span className="font-body text-title-md text-on-primary group-hover:underline truncate">
                          {topBatter.name}
                        </span>
                        <span className="font-body text-body-sm text-on-primary/80 truncate">
                          {topBatter.balls} balls · {topBatter.fours}x4 · {topBatter.sixes}x6
                        </span>
                      </div>
                    </div>
                    <div className="text-right shrink-0 tabular-nums">
                      <span className="font-headline text-headline-lg text-on-primary block leading-none">{topBatter.runs}</span>
                      <span className="font-body text-label-sm text-on-primary/80">Runs</span>
                    </div>
                  </button>

                  {topBowler && (
                    <div className="pt-3 border-t border-on-primary/20 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => openPlayer(topBowler.playerId)}
                        className="flex items-center gap-2.5 text-left cursor-pointer min-w-0"
                      >
                        <PlayerAvatar
                          src=""
                          name={topBowler.name}
                          sizeClass="w-8 h-8"
                          borderClass="border border-on-primary/30"
                        />
                        <div className="flex flex-col min-w-0">
                          <span className="font-body text-label-md text-on-primary truncate">{topBowler.name}</span>
                          <span className="font-body text-body-sm text-on-primary/80">Top Wicket-taker</span>
                        </div>
                      </button>
                      <span className="font-headline text-title-lg text-on-primary tabular-nums shrink-0">
                        {topBowler.wickets} Wkts
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-6 text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  No player stats recorded yet.
                </div>
              )}
            </section>

            {/* Active Tournament Quick Summary */}
            {activeTournament && (
              <section aria-labelledby="home-standings-heading" className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h2 id="home-standings-heading" className="font-body text-title-lg text-light-on-surface dark:text-dark-on-surface">
                    {activeTournament.name}
                  </h2>
                  <button
                    type="button"
                    onClick={() => openTournament(activeTournament.id)}
                    className="font-body text-label-md text-primary dark:text-dark-on-primary-container hover:underline cursor-pointer"
                  >
                    View tournament
                  </button>
                </div>

                <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 flex items-center justify-between">
                  <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                    {activeTournament.format} · {activeTournament.dateRange}
                  </span>
                  <span className="font-body text-label-md text-primary uppercase">{activeTournament.status}</span>
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
};
