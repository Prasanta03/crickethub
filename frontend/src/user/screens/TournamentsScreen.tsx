import React, { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';

type TourneyFilter = 'all' | 'live' | 'upcoming' | 'completed';

const FILTERS: { key: TourneyFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'live', label: 'Live' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'completed', label: 'Completed' },
];

export const TournamentsScreen: React.FC = () => {
  const { openTournament, navigate, liveTournaments } = useApp();
  const [filter, setFilter] = useState<TourneyFilter>('all');

  const sourceList = liveTournaments.map((t) => ({
    id: t.id,
    name: t.name,
    format: t.format,
    status: (t.status === 'live' || t.status === 'completed' ? t.status : 'upcoming') as 'live' | 'upcoming' | 'completed',
    teamsCount: 0,
    structure: `${t.oversPerSide} Overs`,
    datesSummary: t.dateRange,
    iconName: 'emoji_events',
  }));

  const list = sourceList.filter((t) => filter === 'all' || t.status === filter);

  return (
    <AppShell activeTab="tournaments">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Tournaments
          </h1>
          <button
            type="button"
            onClick={() => navigate({ screen: 'stats' })}
            className="px-3.5 py-2 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-body text-label-md hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
          >
            Stats &amp; Leaderboards
          </button>
        </div>

        {/* Status Filter Chips */}
        <div role="tablist" aria-label="Filter tournaments" className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {FILTERS.map((f) => {
            const selected = filter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setFilter(f.key)}
                className={`shrink-0 px-3.5 py-1.5 rounded-full cursor-pointer transition-colors duration-150 ${
                  selected
                    ? 'bg-primary text-on-primary'
                    : 'bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-primary'
                }`}
              >
                <span className="font-body text-label-md">{f.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tournament List */}
        {list.length === 0 ? (
          <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-8 text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            No tournaments available yet.
          </div>
        ) : (
          <section aria-label="Tournament list" className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {list.map((t) => {
            const isPrimary = t.id === 'premier';
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => openTournament(t.id)}
                className="text-left bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 flex flex-col gap-3 shadow-sm hover:border-primary dark:hover:border-primary transition-colors duration-150 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3 w-full">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-md flex items-center justify-center shrink-0 ${
                        isPrimary
                          ? 'bg-primary text-on-primary'
                          : t.status === 'live'
                            ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                            : t.status === 'upcoming'
                              ? 'bg-light-amber-container dark:bg-dark-amber-container text-light-on-amber-container dark:text-dark-on-amber-container'
                              : 'bg-light-surface-subtle dark:bg-dark-surface-subtle text-light-on-surface dark:text-dark-on-surface'
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-[22px] ${isPrimary ? 'icon-filled' : ''}`}
                        aria-hidden="true"
                      >
                        {t.iconName}
                      </span>
                    </div>
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                        {t.name}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        {t.format} • {t.teamsCount} Teams • {t.structure}
                      </span>
                    </div>
                  </div>

                  {t.status === 'live' ? (
                    <span
                      role="status"
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-wicket-red text-on-wicket-red shrink-0"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-on-wicket-red" aria-hidden="true" />
                      <span className="font-body text-label-sm uppercase">LIVE</span>
                    </span>
                  ) : t.status === 'upcoming' ? (
                    <span className="px-2 py-0.5 rounded-full bg-light-amber-container dark:bg-dark-amber-container text-light-on-amber-container dark:text-dark-on-amber-container shrink-0">
                      <span className="font-body text-label-sm">Upcoming</span>
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container shrink-0">
                      <span className="font-body text-label-sm">Completed</span>
                    </span>
                  )}
                </div>

                <div className="pt-2.5 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2 w-full tabular-nums">
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {t.datesSummary}
                  </span>
                  <span className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true">
                    chevron_right
                  </span>
                </div>
              </button>
            );
          })}
        </section>
        )}
      </div>
    </AppShell>
  );
};
