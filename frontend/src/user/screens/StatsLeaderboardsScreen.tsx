import React, { useState } from 'react';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { useApp } from '../context/AppContext';
import { LEADERBOARDS } from '../data/cricketData';
import { LeaderboardCategoryKey } from '../types/cricket';

const BATTING_CHIPS: { key: LeaderboardCategoryKey; label: string }[] = [
  { key: 'most-runs', label: 'Most runs' },
  { key: 'highest-score', label: 'Highest score' },
  { key: 'best-sr', label: 'Best strike rate' },
  { key: 'most-sixes', label: 'Most sixes' },
];

const BOWLING_CHIPS: { key: LeaderboardCategoryKey; label: string }[] = [
  { key: 'most-wickets', label: 'Most wickets' },
  { key: 'best-figures', label: 'Best figures' },
  { key: 'best-economy', label: 'Best economy' },
];

export const StatsLeaderboardsScreen: React.FC = () => {
  const { prefs, toggleDarkMode, goBack, openPlayer, liveLeaderboards } = useApp();
  const [mainTab, setMainTab] = useState<'batting' | 'bowling'>('batting');
  const [selectedCat, setSelectedCat] = useState<LeaderboardCategoryKey>('most-runs');

  const hasLiveStats =
    (mainTab === 'batting' && liveLeaderboards.orangeCap.length > 0) ||
    (mainTab === 'bowling' && liveLeaderboards.purpleCap.length > 0);

  let data = LEADERBOARDS[selectedCat];
  if (selectedCat === 'most-runs' && liveLeaderboards.orangeCap.length > 0) {
    const [top, ...rest] = liveLeaderboards.orangeCap;
    data = {
      ...data,
      hero: {
        playerId: top.playerId,
        name: top.name,
        team: 'Tournament Leader',
        sub: `${top.balls} balls • ${top.fours}x4 • ${top.sixes}x6`,
        val: String(top.runs),
        img: '',
      },
      rows: rest.slice(0, 4).map((r) => ({
        playerId: r.playerId,
        name: r.name,
        meta: `${r.balls} balls • ${r.fours}x4 • ${r.sixes}x6`,
        val: String(r.runs),
        img: '',
      })),
    };
  } else if (selectedCat === 'most-wickets' && liveLeaderboards.purpleCap.length > 0) {
    const [top, ...rest] = liveLeaderboards.purpleCap;
    data = {
      ...data,
      hero: {
        playerId: top.playerId,
        name: top.name,
        team: 'Tournament Leader',
        sub: `${Math.floor(top.oversBalls / 6)}.${top.oversBalls % 6} ov • ${top.runs} runs`,
        val: String(top.wickets),
        img: '',
      },
      rows: rest.slice(0, 4).map((r) => ({
        playerId: r.playerId,
        name: r.name,
        meta: `${Math.floor(r.oversBalls / 6)}.${r.oversBalls % 6} ov • ${r.runs} runs`,
        val: String(r.wickets),
        img: '',
      })),
    };
  }
  const chips = mainTab === 'batting' ? BATTING_CHIPS : BOWLING_CHIPS;

  const handleMainTabChange = (tab: 'batting' | 'bowling') => {
    setMainTab(tab);
    setSelectedCat(tab === 'batting' ? 'most-runs' : 'most-wickets');
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
      {/* Sticky Header + Batting / Bowling Tabs */}
      <header className="sticky top-0 z-20 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant shadow-sm">
        <div className="max-w-4xl mx-auto">
          <div className="px-4 md:px-6 pt-3 pb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={goBack}
                aria-label="Back to Tournament"
                className="w-9 h-9 rounded-full bg-light-surface-subtle dark:bg-dark-surface-subtle text-light-on-surface dark:text-dark-on-surface flex items-center justify-center shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_back
                </span>
              </button>
              <div className="flex flex-col min-w-0">
                <h1 className="font-body text-title-lg text-light-on-surface dark:text-dark-on-surface leading-tight truncate">
                  Stats &amp; Leaderboards
                </h1>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                  Premier Cup 2027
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
            role="tablist"
            aria-label="Stats category"
            className="grid grid-cols-2 border-t border-light-outline-variant dark:border-dark-outline-variant"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mainTab === 'batting'}
              onClick={() => handleMainTabChange('batting')}
              className={`py-2.5 px-3 border-b-2 cursor-pointer transition-colors ${
                mainTab === 'batting'
                  ? 'border-primary text-primary dark:text-dark-on-primary-container'
                  : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              <span className="font-body text-label-lg">Batting</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mainTab === 'bowling'}
              onClick={() => handleMainTabChange('bowling')}
              className={`py-2.5 px-3 border-b-2 cursor-pointer transition-colors ${
                mainTab === 'bowling'
                  ? 'border-primary text-primary dark:text-dark-on-primary-container'
                  : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              <span className="font-body text-label-lg">Bowling</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 md:px-6 pt-4 pb-10 flex flex-col gap-4">
        {/* Sub-category Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {chips.map((c) => {
            const pressed = selectedCat === c.key;
            return (
              <button
                key={c.key}
                type="button"
                aria-pressed={pressed}
                onClick={() => setSelectedCat(c.key)}
                className={`shrink-0 px-3.5 py-1.5 rounded-full cursor-pointer transition-colors ${
                  pressed
                    ? 'bg-primary text-on-primary'
                    : 'bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-primary'
                }`}
              >
                <span className="font-body text-label-md">{c.label}</span>
              </button>
            );
          })}
        </div>

        {!hasLiveStats ? (
          <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-8 text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            No match stats recorded yet.
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          {/* #1 TOP PLAYER HERO CARD */}
          <article className="md:col-span-5 bg-primary text-on-primary rounded-md p-5 flex flex-col gap-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-highlight text-on-amber-highlight">
                <span className="font-body text-label-sm">#1 LEADER</span>
              </span>
              <span className="font-body text-label-md text-on-primary/90">{data.label}</span>
            </div>

            <button
              type="button"
              onClick={() => openPlayer(data.hero.playerId)}
              className="flex items-center justify-between gap-4 text-left cursor-pointer group"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <PlayerAvatar
                  src={data.hero.img}
                  name={data.hero.name}
                  sizeClass="w-16 h-16"
                  borderClass="border-2 border-on-primary/30"
                />
                <div className="flex flex-col gap-0.5 min-w-0">
                  <h2 className="font-body text-title-lg text-on-primary truncate group-hover:underline">
                    {data.hero.name}
                  </h2>
                  <span className="font-body text-body-md text-on-primary/85 truncate">{data.hero.team}</span>
                  <span className="font-body text-body-sm text-on-primary/80 tabular-nums">{data.hero.sub}</span>
                </div>
              </div>

              <div className="text-right shrink-0 tabular-nums">
                <span className="font-headline text-display-lg-mobile text-on-primary block leading-none">
                  {data.hero.val}
                </span>
                <span className="font-body text-label-sm text-on-primary/85">{data.unit}</span>
              </div>
            </button>
          </article>

          {/* RANKED LIST (#2 - #5) */}
          <section
            aria-label="Ranked leaderboard"
            className="md:col-span-7 bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-hidden shadow-sm"
          >
            <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant tabular-nums">
              {data.rows.map((r, idx) => (
                <button
                  key={`${r.name}-${idx}`}
                  type="button"
                  onClick={() => openPlayer(r.playerId)}
                  className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-light-surface-subtle/60 dark:hover:bg-dark-surface-subtle/60 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-body text-title-md text-light-on-surface-variant dark:text-dark-on-surface-variant w-5 text-center shrink-0">
                      {idx + 2}
                    </span>
                    <PlayerAvatar src={r.img} name={r.name} sizeClass="w-10 h-10" />
                    <div className="flex flex-col min-w-0">
                      <span className="font-body text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">
                        {r.name}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {r.meta}
                      </span>
                    </div>
                  </div>
                  <span className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface shrink-0">
                    {r.val}
                  </span>
                </button>
              ))}
            </div>
          </section>
        </div>
        )}
      </main>
    </div>
  );
};
