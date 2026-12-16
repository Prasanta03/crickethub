import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { TEAMS, TOURNAMENTS } from '../data/cricketData';

const ONBOARDING_TEAMS = ['rs', 'ef', 'mk', 'vc', 'rr', 'hh'];
const ONBOARDING_TOURNEYS = ['premier', 'metro', 'corporate'];

export const OnboardingScreen: React.FC = () => {
  const { prefs, setFavourites, navigate } = useApp();
  const [selectedTeams, setSelectedTeams] = useState<string[]>(
    prefs.followedTeamIds.length > 0 ? prefs.followedTeamIds : ['rs', 'ef']
  );
  const [selectedTourneys, setSelectedTourneys] = useState<string[]>(
    prefs.followedTournamentIds.length > 0 ? prefs.followedTournamentIds : ['premier']
  );

  const toggleTeam = (id: string) => {
    setSelectedTeams((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleTourney = (id: string) => {
    setSelectedTourneys((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const totalSelected = selectedTeams.length + selectedTourneys.length;

  const handleContinue = () => {
    setFavourites(selectedTeams, selectedTourneys);
    navigate({ screen: 'signin' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 h-14 px-4 md:px-6 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-3xl mx-auto h-full flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-6 h-1.5 rounded-full bg-primary" aria-hidden="true" />
            <span className="w-6 h-1.5 rounded-full bg-light-outline-variant dark:bg-dark-outline-variant" aria-hidden="true" />
            <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant ml-1">
              Step 1 of 2
            </span>
          </div>

          <button
            type="button"
            onClick={() => navigate({ screen: 'signin' })}
            className="px-3 py-1.5 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-subtle dark:hover:bg-dark-surface-subtle transition-colors cursor-pointer"
          >
            <span className="font-body text-label-lg">Skip</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 md:px-6 pt-6 pb-28 flex flex-col gap-6">
        <section className="flex flex-col gap-1.5">
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
            Pick your favourites
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
            Follow teams and tournaments to personalise your live match feed and score alerts.
          </p>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          {/* Favourite Teams */}
          <section aria-labelledby="fav-teams-heading" className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 id="fav-teams-heading" className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
                Teams
              </h2>
              <span className="font-body text-label-sm text-primary dark:text-dark-on-primary-container tabular-nums">
                {selectedTeams.length} selected
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {ONBOARDING_TEAMS.map((tid) => {
                const team = TEAMS[tid];
                const isSelected = selectedTeams.includes(tid);
                return (
                  <button
                    key={tid}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => toggleTeam(tid)}
                    className={`p-3 rounded-md flex items-center justify-between gap-2 text-left cursor-pointer transition-colors duration-150 ${
                      isSelected
                        ? 'bg-light-primary-container dark:bg-dark-primary-container border-2 border-primary'
                        : 'bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-body text-label-sm ${
                          isSelected
                            ? 'bg-primary text-on-primary'
                            : 'bg-light-surface-subtle dark:bg-dark-surface-subtle text-light-on-surface dark:text-dark-on-surface'
                        }`}
                      >
                        {team.shortCode}
                      </span>
                      <span
                        className={`font-body text-label-md leading-tight ${
                          isSelected
                            ? 'text-light-on-primary-container dark:text-dark-on-primary-container'
                            : 'text-light-on-surface dark:text-dark-on-surface'
                        }`}
                      >
                        {team.name}
                      </span>
                    </div>
                    <span
                      className={`material-symbols-outlined text-[18px] shrink-0 ${
                        isSelected
                          ? 'icon-filled text-primary dark:text-dark-on-primary-container'
                          : 'text-light-outline-variant dark:text-dark-outline-variant'
                      }`}
                      aria-hidden="true"
                    >
                      {isSelected ? 'check_circle' : 'add_circle'}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Favourite Tournaments */}
          <section aria-labelledby="fav-tournaments-heading" className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2
                id="fav-tournaments-heading"
                className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface"
              >
                Tournaments
              </h2>
              <span className="font-body text-label-sm text-primary dark:text-dark-on-primary-container tabular-nums">
                {selectedTourneys.length} selected
              </span>
            </div>

            <div className="flex flex-col gap-2.5">
              {ONBOARDING_TOURNEYS.map((id) => {
                const t = TOURNAMENTS[id];
                const isSelected = selectedTourneys.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => toggleTourney(id)}
                    className={`p-3.5 rounded-md flex items-center justify-between gap-3 text-left cursor-pointer transition-colors duration-150 ${
                      isSelected
                        ? 'bg-light-primary-container dark:bg-dark-primary-container border-2 border-primary'
                        : 'bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-9 h-9 rounded flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'bg-primary text-on-primary'
                            : 'bg-light-surface-subtle dark:bg-dark-surface-subtle text-light-on-surface dark:text-dark-on-surface'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                          emoji_events
                        </span>
                      </span>
                      <div className="flex flex-col">
                        <span
                          className={`font-body text-title-md ${
                            isSelected
                              ? 'text-light-on-primary-container dark:text-dark-on-primary-container'
                              : 'text-light-on-surface dark:text-dark-on-surface'
                          }`}
                        >
                          {t.name}
                        </span>
                        <span
                          className={`font-body text-body-sm ${
                            isSelected
                              ? 'text-light-on-primary-container dark:text-dark-on-primary-container'
                              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                          }`}
                        >
                          {t.teamsCount} Teams • {t.status === 'live' ? 'Live now' : t.structure}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`material-symbols-outlined text-[20px] shrink-0 ${
                        isSelected
                          ? 'icon-filled text-primary dark:text-dark-on-primary-container'
                          : 'text-light-outline-variant dark:text-dark-outline-variant'
                      }`}
                      aria-hidden="true"
                    >
                      {isSelected ? 'check_circle' : 'add_circle'}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      {/* Sticky Bottom CTA */}
      <footer className="fixed bottom-0 left-0 right-0 z-20 p-4 bg-light-surface dark:bg-dark-surface border-t border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-md mx-auto">
          <button
            type="button"
            onClick={handleContinue}
            className="w-full py-3.5 px-5 rounded-md bg-primary text-on-primary hover:bg-primary-hover flex items-center justify-center gap-2 transition-colors duration-150 shadow-sm cursor-pointer"
          >
            <span className="font-body text-label-lg tabular-nums">Continue ({totalSelected} selected)</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>
      </footer>
    </div>
  );
};
