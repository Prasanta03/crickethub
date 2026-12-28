import React, { useMemo, useState } from 'react';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { useApp } from '../context/AppContext';

export const PlayerDetailScreen: React.FC = () => {
  const { route, prefs, toggleDarkMode, goBack, openTeam, liveTeams, matches } = useApp();
  const [scope, setScope] = useState<'tournament' | 'career'>('tournament');

  const player = useMemo(() => {
    for (const tm of liveTeams) {
      const found = (tm.players ?? []).find((p) => p.id === route.playerId);
      if (found) {
        return {
          id: found.id,
          name: found.name,
          teamId: tm.id,
          teamName: tm.name,
          teamShort: tm.shortCode,
          role: found.role,
          roleLabel: found.isCaptain ? `${found.role} (C)` : found.role,
          isCaptain: found.isCaptain,
          battingStyle: found.battingStyle,
          bowlingStyle: found.bowlingStyle,
          avatarUrl: found.avatarUrl ?? '',
        };
      }
    }
    return null;
  }, [liveTeams, route.playerId]);

  const computedStats = useMemo(() => {
    if (!player) {
      return {
        matches: '0',
        runs: '0',
        highest: '0',
        average: '0.0',
        strikeRate: '0.0',
        fiftiesHundreds: '0 / 0',
        wickets: undefined as string | undefined,
        economy: undefined as string | undefined,
        recentPerformances: [] as { opponent: string; date: string; result: 'Live' | 'Won' | 'Lost'; score: string; balls?: string; isHighlight?: boolean }[],
      };
    }

    let matchCount = 0;
    let totalRuns = 0;
    let totalBalls = 0;
    let highest = 0;
    let dismissals = 0;
    let fifties = 0;
    let hundreds = 0;
    let totalWickets = 0;
    let totalRunsConceded = 0;
    let totalBallsBowled = 0;
    const recentPerformances: {
      opponent: string;
      date: string;
      result: 'Live' | 'Won' | 'Lost';
      score: string;
      balls?: string;
      isHighlight?: boolean;
    }[] = [];

    for (const m of matches) {
      let playedInMatch = false;
      const opponent = m.teamAId === player.teamId ? m.teamBName : m.teamAName;
      const result: 'Live' | 'Won' | 'Lost' =
        m.status === 'live' ? 'Live' : (m.statusText || '').includes(player.teamName) ? 'Won' : 'Lost';

      for (const inn of m.innings ?? []) {
        const bat = (inn.batters ?? []).find((b) => b.playerId === player.id);
        if (bat) {
          playedInMatch = true;
          totalRuns += bat.runs;
          totalBalls += bat.balls;
          if (bat.runs > highest) highest = bat.runs;
          if (!bat.notOut) dismissals += 1;
          if (bat.runs >= 100) hundreds += 1;
          else if (bat.runs >= 50) fifties += 1;
          recentPerformances.push({
            opponent: `vs ${opponent}`,
            date: m.dateText,
            result,
            score: `${bat.runs}${bat.notOut ? '*' : ''}`,
            balls: `(${bat.balls})`,
            isHighlight: bat.runs >= 50 || m.status === 'live',
          });
        }

        const bowl = (inn.bowlers ?? []).find((bw) => bw.playerId === player.id);
        if (bowl) {
          playedInMatch = true;
          totalWickets += bowl.wickets;
          totalRunsConceded += bowl.runs;
          const [ovW, ovB] = (bowl.overs || '0.0').split('.');
          totalBallsBowled += (parseInt(ovW || '0', 10) || 0) * 6 + (parseInt(ovB || '0', 10) || 0);
          if (!bat) {
            recentPerformances.push({
              opponent: `vs ${opponent}`,
              date: m.dateText,
              result,
              score: `${bowl.wickets}/${bowl.runs}`,
              balls: `(${bowl.overs} ov)`,
              isHighlight: bowl.wickets >= 3,
            });
          }
        }
      }

      if (playedInMatch) matchCount += 1;
    }

    const avg = dismissals > 0 ? (totalRuns / dismissals).toFixed(1) : totalRuns.toFixed(1);
    const sr = totalBalls > 0 ? ((totalRuns * 100) / totalBalls).toFixed(1) : '0.0';
    const econ = totalBallsBowled > 0 ? ((totalRunsConceded * 6) / totalBallsBowled).toFixed(2) : undefined;

    return {
      matches: String(matchCount),
      runs: String(totalRuns),
      highest: String(highest),
      average: avg,
      strikeRate: sr,
      fiftiesHundreds: `${fifties} / ${hundreds}`,
      wickets: totalBallsBowled > 0 ? String(totalWickets) : undefined,
      economy: econ,
      recentPerformances,
    };
  }, [matches, player]);

  const stats = computedStats;

  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
      {/* Top Header */}
      <header className="sticky top-0 z-20 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-4xl mx-auto h-14 px-4 md:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={goBack}
              aria-label="Back"
              className="w-8 h-8 rounded-full bg-light-surface-subtle dark:bg-dark-surface-subtle text-light-on-surface dark:text-dark-on-surface flex items-center justify-center shrink-0 cursor-pointer hover:bg-light-outline-variant/60 dark:hover:bg-dark-outline-variant/60 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_back
              </span>
            </button>
            <span className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
              Player Profile
            </span>
          </div>

          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label="Toggle dark mode"
            className="w-8 h-8 rounded-full bg-light-surface-subtle dark:bg-dark-surface-subtle text-light-on-surface dark:text-dark-on-surface flex items-center justify-center shrink-0 cursor-pointer hover:bg-light-outline-variant/60 dark:hover:bg-dark-outline-variant/60 transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {prefs.darkMode ? 'light_mode' : 'dark_mode'}
            </span>
          </button>
        </div>
      </header>

      {/* Main Scrollable Content */}
      {!player ? (
        <main className="flex-1 w-full max-w-4xl mx-auto px-4 md:px-6 pt-6 pb-10">
          <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-8 text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Player not found.
          </div>
        </main>
      ) : (
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 md:px-6 pt-4 pb-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* Player Hero Card */}
          <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 flex flex-col gap-4 shadow-sm">
            <div className="flex items-center gap-4">
              <PlayerAvatar
                src={player.avatarUrl}
                name={player.name}
                sizeClass="w-20 h-20 border-2 border-primary"
              />
              <div className="flex flex-col gap-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface leading-tight">
                    {player.name}
                  </h1>
                  <button
                    type="button"
                    onClick={() => openTeam(player.teamId)}
                    className="px-2 py-0.5 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-body text-label-sm cursor-pointer hover:opacity-90 transition-opacity"
                  >
                    {player.teamShort}
                  </button>
                </div>
                <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {player.teamName} • {player.roleLabel}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
              <div className="flex flex-col gap-0.5">
                <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Batting style
                </span>
                <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                  {player.battingStyle}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Bowling style
                </span>
                <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                  {player.bowlingStyle}
                </span>
              </div>
            </div>
          </section>

          {/* Tournament & Career Stats */}
          <section
            aria-labelledby="player-stats-heading"
            className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 flex flex-col gap-4 shadow-sm"
          >
            <div className="flex items-center justify-between gap-2">
              <h2
                id="player-stats-heading"
                className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface"
              >
                Statistics
              </h2>

              <div
                role="tablist"
                aria-label="Stats scope"
                className="flex items-center gap-1 p-1 rounded bg-light-surface-subtle dark:bg-dark-surface-subtle"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={scope === 'tournament'}
                  onClick={() => setScope('tournament')}
                  className={`px-2.5 py-1 rounded font-body text-label-sm cursor-pointer transition-colors ${
                    scope === 'tournament'
                      ? 'bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface shadow-sm'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  Premier Cup
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={scope === 'career'}
                  onClick={() => setScope('career')}
                  className={`px-2.5 py-1 rounded font-body text-label-sm cursor-pointer transition-colors ${
                    scope === 'career'
                      ? 'bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface shadow-sm'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  Career
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 tabular-nums">
              <div className="p-3 rounded bg-light-surface-subtle dark:bg-dark-surface-subtle flex flex-col gap-0.5">
                <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Matches
                </span>
                <span className="font-body text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  {stats.matches}
                </span>
              </div>
              <div className="p-3 rounded bg-light-surface-subtle dark:bg-dark-surface-subtle flex flex-col gap-0.5">
                <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Runs
                </span>
                <span className="font-body text-title-lg text-primary dark:text-dark-on-primary-container">
                  {stats.runs}
                </span>
              </div>
              <div className="p-3 rounded bg-light-surface-subtle dark:bg-dark-surface-subtle flex flex-col gap-0.5">
                <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Highest
                </span>
                <span className="font-body text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  {stats.highest}
                </span>
              </div>
              <div className="p-3 rounded bg-light-surface-subtle dark:bg-dark-surface-subtle flex flex-col gap-0.5">
                <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Average
                </span>
                <span className="font-body text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  {stats.average}
                </span>
              </div>
              <div className="p-3 rounded bg-light-surface-subtle dark:bg-dark-surface-subtle flex flex-col gap-0.5">
                <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Strike rate
                </span>
                <span className="font-body text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  {stats.strikeRate}
                </span>
              </div>
              <div className="p-3 rounded bg-light-surface-subtle dark:bg-dark-surface-subtle flex flex-col gap-0.5">
                <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  50s / 100s
                </span>
                <span className="font-body text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  {stats.fiftiesHundreds}
                </span>
              </div>

              {stats.wickets && (
                <div className="p-3 rounded bg-light-surface-subtle dark:bg-dark-surface-subtle flex flex-col gap-0.5">
                  <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Wickets
                  </span>
                  <span className="font-body text-title-lg text-primary dark:text-dark-on-primary-container">
                    {stats.wickets}
                  </span>
                </div>
              )}

              {stats.economy && (
                <div className="p-3 rounded bg-light-surface-subtle dark:bg-dark-surface-subtle flex flex-col gap-0.5">
                  <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Economy
                  </span>
                  <span className="font-body text-title-lg text-light-on-surface dark:text-dark-on-surface">
                    {stats.economy}
                  </span>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Recent Match Performances */}
        <section
          aria-labelledby="recent-perf-heading"
          className="lg:col-span-5 bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-hidden shadow-sm"
        >
          <header className="px-4 py-3 bg-light-surface-subtle dark:bg-dark-surface-subtle border-b border-light-outline-variant dark:border-dark-outline-variant">
            <h2
              id="recent-perf-heading"
              className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface"
            >
              Recent match performances
            </h2>
          </header>

          <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant tabular-nums">
            {computedStats.recentPerformances.length === 0 ? (
              <div className="px-4 py-6 text-center font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No match performances recorded yet.
              </div>
            ) : (
              computedStats.recentPerformances.map((perf, idx) => (
              <div key={`${perf.opponent}-${idx}`} className="px-4 py-3 flex items-center justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                  <span className="font-body text-label-lg text-light-on-surface dark:text-dark-on-surface">
                    {perf.opponent}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {perf.date} • {perf.result}
                  </span>
                </div>
                <span
                  className={`font-body text-title-md ${
                    perf.isHighlight
                      ? 'text-primary dark:text-dark-on-primary-container'
                      : 'text-light-on-surface dark:text-dark-on-surface'
                  }`}
                >
                  {perf.score}{' '}
                  {perf.balls && (
                    <span className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {perf.balls}
                    </span>
                  )}
                </span>
              </div>
            ))
            )}
          </div>
        </section>
      </main>
      )}
    </div>
  );
};
