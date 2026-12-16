import React, { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { MatchCard } from '../components/MatchCard';
import { useApp } from '../context/AppContext';
import { DATE_STRIP } from '../data/cricketData';

type MatchFilterTab = 'live' | 'upcoming' | 'results';

export const MatchesScreen: React.FC = () => {
  const { matches } = useApp();
  const [activeDate, setActiveDate] = useState('16');
  const [activeTab, setActiveTab] = useState<MatchFilterTab>('live');
  const [tourneyFilter, setTourneyFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(false);

  const liveCount = matches.filter((m) => m.status === 'live').length;

  const filteredMatches = matches.filter((m) => {
    const statusTarget = activeTab === 'results' ? 'completed' : activeTab;
    if (m.status !== statusTarget) return false;
    if (tourneyFilter !== 'all' && m.tournamentId !== tourneyFilter) return false;
    if (activeDate === '18') return false;
    if (activeDate === '17' && activeTab === 'upcoming') {
      return m.dateNumber === '17';
    }
    if (activeDate === '19' && activeTab === 'upcoming') {
      return m.dateNumber === '19';
    }
    if (activeDate !== '16' && activeTab === 'live') {
      return false;
    }
    if (activeDate === '14' || activeDate === '15') {
      return activeTab === 'results';
    }
    return true;
  });

  const handleRefresh = () => {
    setIsLoading(true);
    window.setTimeout(() => {
      setIsLoading(false);
    }, 650);
  };

  const handleResetFilters = () => {
    setTourneyFilter('all');
    setActiveDate('16');
  };

  const subHeader = (
    <div className="border-t border-light-outline-variant dark:border-dark-outline-variant">
      <div className="max-w-6xl mx-auto px-4 md:px-6 pt-3 pb-3 flex flex-col gap-3">
        {/* Date Strip */}
        <div role="listbox" aria-label="Select match date" className="flex items-center gap-2 overflow-x-auto no-scrollbar tabular-nums">
          {DATE_STRIP.map((d) => {
            const isSelected = activeDate === d.date;
            return (
              <button
                key={d.date}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => setActiveDate(d.date)}
                className={`shrink-0 py-1.5 rounded flex flex-col items-center cursor-pointer transition-colors duration-150 ${
                  isSelected
                    ? 'px-3.5 bg-primary text-on-primary'
                    : 'px-3 bg-light-surface-subtle dark:bg-dark-surface-subtle text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                <span className="font-body text-label-sm">{d.day}</span>
                <span className="font-body text-label-lg">{d.date}</span>
              </button>
            );
          })}
        </div>

        {/* Tabs + Tournament Filter Row */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          {/* Segmented Tabs: Live, Upcoming, Results */}
          <div
            role="tablist"
            aria-label="Match status"
            className="grid grid-cols-3 gap-1.5 p-1 rounded bg-light-surface-subtle dark:bg-dark-surface-subtle md:w-[360px]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'live'}
              onClick={() => setActiveTab('live')}
              className={`py-2 px-3 rounded cursor-pointer transition-colors duration-150 ${
                activeTab === 'live'
                  ? 'bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface shadow-sm'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              <span className="font-body text-label-md whitespace-nowrap">Live ({liveCount})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'upcoming'}
              onClick={() => setActiveTab('upcoming')}
              className={`py-2 px-3 rounded cursor-pointer transition-colors duration-150 ${
                activeTab === 'upcoming'
                  ? 'bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface shadow-sm'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              <span className="font-body text-label-md whitespace-nowrap">Upcoming</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'results'}
              onClick={() => setActiveTab('results')}
              className={`py-2 px-3 rounded cursor-pointer transition-colors duration-150 ${
                activeTab === 'results'
                  ? 'bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface shadow-sm'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              <span className="font-body text-label-md whitespace-nowrap">Results</span>
            </button>
          </div>

          {/* Tournament Filter & Refresh */}
          <div className="flex items-center gap-2 md:w-[320px]">
            <label htmlFor="tournament-filter" className="sr-only">
              Filter by tournament
            </label>
            <select
              id="tournament-filter"
              value={tourneyFilter}
              onChange={(e) => setTourneyFilter(e.target.value)}
              className="flex-1 px-3 py-2 rounded bg-light-surface-subtle dark:bg-dark-surface-subtle border border-light-outline-variant dark:border-dark-outline-variant text-body-md font-body text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            >
              <option value="all">All tournaments</option>
              <option value="premier">Premier Cup 2027</option>
              <option value="metro">Metro T20 League</option>
              <option value="corporate">City Corporate Cup</option>
            </select>

            <button
              type="button"
              onClick={handleRefresh}
              aria-label="Refresh matches"
              className="w-10 h-10 rounded bg-light-surface-subtle dark:bg-dark-surface-subtle border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-primary flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            >
              <span className={`material-symbols-outlined text-[19px] ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true">
                refresh
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <AppShell activeTab="matches" subHeader={subHeader}>
      {isLoading ? (
        <section aria-label="Loading matches" className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[0, 1].map((idx) => (
            <div
              key={idx}
              className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 flex flex-col gap-3 animate-pulse"
            >
              <div className="flex items-center justify-between">
                <div className="h-3.5 w-36 rounded bg-light-surface-subtle dark:bg-dark-surface-subtle" />
                <div className="h-5 w-12 rounded-full bg-light-surface-subtle dark:bg-dark-surface-subtle" />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-light-surface-subtle dark:bg-dark-surface-subtle" />
                  <div className="h-4 w-28 rounded bg-light-surface-subtle dark:bg-dark-surface-subtle" />
                </div>
                <div className="h-4 w-16 rounded bg-light-surface-subtle dark:bg-dark-surface-subtle" />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-light-surface-subtle dark:bg-dark-surface-subtle" />
                  <div className="h-4 w-32 rounded bg-light-surface-subtle dark:bg-dark-surface-subtle" />
                </div>
                <div className="h-4 w-16 rounded bg-light-surface-subtle dark:bg-dark-surface-subtle" />
              </div>
            </div>
          ))}
        </section>
      ) : filteredMatches.length === 0 ? (
        <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-8 flex flex-col items-center text-center gap-3 max-w-lg mx-auto">
          <div className="w-12 h-12 rounded-full bg-light-surface-subtle dark:bg-dark-surface-subtle text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
              event_busy
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <h2 className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">No matches scheduled</h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Try another date or clear the tournament filter to see upcoming fixtures.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetFilters}
            className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover transition-colors duration-150 cursor-pointer"
          >
            <span className="font-body text-label-md">Reset filters</span>
          </button>
        </section>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredMatches.map((m) => (
            <MatchCard key={m.id} match={m} />
          ))}
        </section>
      )}
    </AppShell>
  );
};
