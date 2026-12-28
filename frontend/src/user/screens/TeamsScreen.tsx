import React, { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';

export const TeamsScreen: React.FC = () => {
  const { prefs, toggleFollowTeam, openTeam, liveTeams } = useApp();
  const [query, setQuery] = useState('');

  const allTeams = liveTeams.map((t) => ({
    id: t.id,
    shortCode: t.shortCode,
    name: t.name,
    captain: t.captain,
    homeGround: t.homeGround,
    groupName: t.groupName,
    squadCount: t.squadCount,
    primaryTeamColor: undefined as string | undefined,
  }));

  const teams = allTeams.filter(
    (t) =>
      t.name.toLowerCase().includes(query.toLowerCase()) ||
      t.captain.toLowerCase().includes(query.toLowerCase()) ||
      t.homeGround.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <AppShell activeTab="teams">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">Teams</h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {allTeams.length} active squad{allTeams.length === 1 ? '' : 's'}
            </p>
          </div>

          <div className="relative sm:w-64">
            <span
              className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter teams..."
              aria-label="Filter teams"
              className="w-full pl-9 pr-3 py-2 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-body-md font-body text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>

        {teams.length === 0 ? (
          <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-8 text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            No teams available yet.
          </div>
        ) : (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {teams.map((team) => {
            const isFollowing = prefs.followedTeamIds.includes(team.id);
            return (
              <article
                key={team.id}
                className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 flex items-center justify-between gap-3 shadow-sm hover:border-primary transition-colors"
              >
                <button
                  type="button"
                  onClick={() => openTeam(team.id)}
                  className="flex items-center gap-3.5 min-w-0 flex-1 text-left cursor-pointer"
                >
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 font-headline text-title-md ${
                      isFollowing
                        ? 'bg-primary text-on-primary'
                        : 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                    }`}
                  >
                    {team.shortCode}
                  </div>
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                      {team.name}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      Capt: {team.captain} • {team.homeGround}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {team.groupName} • {team.squadCount} players
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  aria-pressed={isFollowing}
                  onClick={() => toggleFollowTeam(team.id)}
                  className={`px-3 py-1.5 rounded-full flex items-center gap-1 shrink-0 cursor-pointer transition-colors ${
                    isFollowing
                      ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                      : 'bg-light-surface-subtle dark:bg-dark-surface-subtle text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant'
                  }`}
                >
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    {isFollowing ? 'check' : 'add'}
                  </span>
                  <span className="font-body text-label-sm">{isFollowing ? 'Following' : 'Follow'}</span>
                </button>
              </article>
            );
          })}
        </section>
        )}
      </div>
    </AppShell>
  );
};
