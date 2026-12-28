import React, { useMemo, useState } from 'react';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { useApp } from '../context/AppContext';

type SearchScope = 'all' | 'teams' | 'players' | 'matches' | 'tournaments';

const SCOPES: { key: SearchScope; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'teams', label: 'Teams' },
  { key: 'players', label: 'Players' },
  { key: 'matches', label: 'Matches' },
  { key: 'tournaments', label: 'Tournaments' },
];

export const SearchScreen: React.FC = () => {
  const {
    matches,
    prefs,
    goBack,
    openTeam,
    openPlayer,
    openMatch,
    openTournament,
    addRecentSearch,
    clearRecentSearches,
    liveTeams,
    liveTournaments,
    liveLeaderboards,
  } = useApp();

  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<SearchScope>('all');

  const trimmedQuery = query.trim().toLowerCase();

  const filteredTeams = useMemo(() => {
    if (!trimmedQuery) return liveTeams;
    return liveTeams.filter(
      (t) =>
        t.name.toLowerCase().includes(trimmedQuery) ||
        t.shortCode.toLowerCase().includes(trimmedQuery) ||
        t.tournamentName.toLowerCase().includes(trimmedQuery) ||
        t.groupName.toLowerCase().includes(trimmedQuery)
    );
  }, [liveTeams, trimmedQuery]);

  const filteredPlayers = useMemo(() => {
    const all = [
      ...liveLeaderboards.orangeCap.map((p) => ({
        id: p.playerId,
        name: p.name,
        teamName: 'Batter',
        role: 'Batter',
        avatarUrl: '',
        roleLabel: `${p.runs} runs`,
      })),
      ...liveLeaderboards.purpleCap.map((p) => ({
        id: p.playerId,
        name: p.name,
        teamName: 'Bowler',
        role: 'Bowler',
        avatarUrl: '',
        roleLabel: `${p.wickets} wkts`,
      })),
    ];
    if (!trimmedQuery) return all.slice(0, 6);
    return all.filter(
      (p) =>
        p.name.toLowerCase().includes(trimmedQuery) ||
        p.role.toLowerCase().includes(trimmedQuery)
    );
  }, [liveLeaderboards, trimmedQuery]);

  const filteredMatches = useMemo(() => {
    if (!trimmedQuery) return matches;
    return matches.filter(
      (m) =>
        m.teamAName.toLowerCase().includes(trimmedQuery) ||
        m.teamBName.toLowerCase().includes(trimmedQuery) ||
        m.shortTitle.toLowerCase().includes(trimmedQuery) ||
        m.tournamentName.toLowerCase().includes(trimmedQuery) ||
        m.venue.toLowerCase().includes(trimmedQuery)
    );
  }, [matches, trimmedQuery]);

  const filteredTournaments = useMemo(() => {
    const mapped = liveTournaments.map((t) => ({
      id: t.id,
      name: t.name,
      format: t.format,
      structure: `${t.oversPerSide} Overs`,
      teamsCount: liveTeams.filter((tm) => tm.tournamentId === t.id).length,
      datesSummary: t.dateRange,
      status: t.status,
      iconName: 'emoji_events',
    }));
    if (!trimmedQuery) return mapped;
    return mapped.filter(
      (t) =>
        t.name.toLowerCase().includes(trimmedQuery) ||
        t.format.toLowerCase().includes(trimmedQuery) ||
        t.structure.toLowerCase().includes(trimmedQuery)
    );
  }, [liveTournaments, liveTeams, trimmedQuery]);

  const showTeams = (scope === 'all' || scope === 'teams') && filteredTeams.length > 0;
  const showPlayers = (scope === 'all' || scope === 'players') && filteredPlayers.length > 0;
  const showMatches = (scope === 'all' || scope === 'matches') && filteredMatches.length > 0;
  const showTournaments = (scope === 'all' || scope === 'tournaments') && filteredTournaments.length > 0;

  const hasAnyResults = showTeams || showPlayers || showMatches || showTournaments;

  const recordSearch = (fallbackLabel: string) => {
    addRecentSearch(query.trim() || fallbackLabel);
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
      {/* Sticky Search Header */}
      <header className="sticky top-0 z-20 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant shadow-sm">
        <div className="max-w-4xl mx-auto px-4 md:px-6 pt-3 pb-3 flex flex-col gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={goBack}
              aria-label="Back"
              className="w-9 h-9 rounded-full bg-light-surface-subtle dark:bg-dark-surface-subtle text-light-on-surface dark:text-dark-on-surface flex items-center justify-center shrink-0 cursor-pointer hover:bg-light-outline-variant/60 dark:hover:bg-dark-outline-variant/60 transition-colors"
            >
              <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                arrow_back
              </span>
            </button>

            <div className="flex-1 relative flex items-center">
              <label htmlFor="fan-search-input" className="sr-only">
                Search teams, players, matches, or tournaments
              </label>
              <span
                className="material-symbols-outlined text-[19px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                id="fan-search-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search teams, players, matches..."
                className="w-full pl-9 pr-9 py-2 rounded-md bg-light-surface-subtle dark:bg-dark-surface-subtle border border-light-outline-variant dark:border-dark-outline-variant text-body-md font-body text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
              {query.length > 0 && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search text"
                  className="absolute right-2.5 w-6 h-6 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface flex items-center justify-center cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    close
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Scope Filter Chips */}
          <div role="tablist" aria-label="Search scope" className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {SCOPES.map((item) => {
              const selected = scope === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setScope(item.key)}
                  className={`shrink-0 px-3 py-1 rounded-full font-body text-label-md cursor-pointer transition-colors ${
                    selected
                      ? 'bg-primary text-on-primary'
                      : 'bg-light-surface-subtle dark:bg-dark-surface-subtle text-light-on-surface dark:text-dark-on-surface hover:bg-light-outline-variant/60 dark:hover:bg-dark-outline-variant/60'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 md:px-6 pt-4 pb-10 flex flex-col gap-5">
        {/* Recent Searches */}
        {prefs.recentSearches.length > 0 && (
          <section aria-labelledby="recent-heading" className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <h2
                id="recent-heading"
                className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Recent searches
              </h2>
              <button
                type="button"
                onClick={clearRecentSearches}
                className="text-primary dark:text-dark-on-primary-container font-body text-label-sm cursor-pointer hover:underline"
              >
                Clear all
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {prefs.recentSearches.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setQuery(term)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-primary cursor-pointer transition-colors"
                >
                  <span
                    className="material-symbols-outlined text-[15px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    aria-hidden="true"
                  >
                    history
                  </span>
                  <span className="font-body text-body-sm">{term}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Teams Results */}
        {showTeams && (
          <section className="flex flex-col gap-2">
            <h2 className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Teams
            </h2>
            <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md divide-y divide-light-outline-variant dark:divide-dark-outline-variant shadow-sm overflow-hidden">
              {filteredTeams.map((team, idx) => (
                <button
                  key={team.id}
                  type="button"
                  onClick={() => {
                    recordSearch(team.name);
                    openTeam(team.id);
                  }}
                  className="w-full p-3.5 flex items-center justify-between gap-3 text-left hover:bg-light-surface-subtle/60 dark:hover:bg-dark-surface-subtle/60 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 font-body text-label-sm ${
                        idx === 0
                          ? 'bg-primary text-on-primary'
                          : 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                      }`}
                    >
                      {team.shortCode}
                    </span>
                    <div className="flex flex-col min-w-0">
                      <span className="font-body text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">
                        {team.name}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {team.tournamentName} • {team.groupName}
                      </span>
                    </div>
                  </div>
                  <span
                    className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                    aria-hidden="true"
                  >
                    chevron_right
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Players Results */}
        {showPlayers && (
          <section className="flex flex-col gap-2">
            <h2 className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Players
            </h2>
            <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md divide-y divide-light-outline-variant dark:divide-dark-outline-variant shadow-sm overflow-hidden">
              {filteredPlayers.map((player) => (
                <button
                  key={player.id}
                  type="button"
                  onClick={() => {
                    recordSearch(player.name);
                    openPlayer(player.id);
                  }}
                  className="w-full p-3.5 flex items-center justify-between gap-3 text-left hover:bg-light-surface-subtle/60 dark:hover:bg-dark-surface-subtle/60 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <PlayerAvatar src={player.avatarUrl} name={player.name} sizeClass="w-9 h-9" />
                    <div className="flex flex-col min-w-0">
                      <span className="font-body text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">
                        {player.name}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {player.teamName} • {player.role}
                      </span>
                    </div>
                  </div>
                  <span
                    className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                    aria-hidden="true"
                  >
                    chevron_right
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Matches Results */}
        {showMatches && (
          <section className="flex flex-col gap-2">
            <h2 className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Matches
            </h2>
            <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md divide-y divide-light-outline-variant dark:divide-dark-outline-variant shadow-sm overflow-hidden">
              {filteredMatches.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    recordSearch(`${m.teamAName} vs ${m.teamBName}`);
                    openMatch(m.id);
                  }}
                  className="w-full p-3.5 flex items-center justify-between gap-3 text-left hover:bg-light-surface-subtle/60 dark:hover:bg-dark-surface-subtle/60 transition-colors cursor-pointer"
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-body text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">
                      {m.teamAName} vs {m.teamBName}
                    </span>
                    <span
                      className={`font-body text-body-sm tabular-nums truncate ${
                        m.status === 'live'
                          ? 'text-primary dark:text-dark-on-primary-container'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      {m.status === 'live'
                        ? `LIVE • ${m.teamBShort} ${m.teamBScore} (${m.teamBOvers})`
                        : m.statusText}
                    </span>
                  </div>
                  {m.status === 'live' ? (
                    <span className="px-2 py-0.5 rounded-full bg-wicket-red text-on-wicket-red font-body text-label-sm shrink-0">
                      LIVE
                    </span>
                  ) : (
                    <span
                      className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                      aria-hidden="true"
                    >
                      chevron_right
                    </span>
                  )}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Tournaments Results */}
        {showTournaments && (
          <section className="flex flex-col gap-2">
            <h2 className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Tournaments
            </h2>
            <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md divide-y divide-light-outline-variant dark:divide-dark-outline-variant shadow-sm overflow-hidden">
              {filteredTournaments.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    recordSearch(t.name);
                    openTournament(t.id);
                  }}
                  className="w-full p-3.5 flex items-center justify-between gap-3 text-left hover:bg-light-surface-subtle/60 dark:hover:bg-dark-surface-subtle/60 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        {t.iconName}
                      </span>
                    </span>
                    <div className="flex flex-col min-w-0">
                      <span className="font-body text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">
                        {t.name}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {t.teamsCount} Teams • {t.format} {t.structure}
                      </span>
                    </div>
                  </div>
                  <span
                    className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                    aria-hidden="true"
                  >
                    chevron_right
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Empty State */}
        {!hasAnyResults && (
          <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-8 text-center flex flex-col items-center gap-3">
            <span
              className="material-symbols-outlined text-[32px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
              aria-hidden="true"
            >
              search_off
            </span>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No results found{trimmedQuery ? ` for “${query.trim()}”` : ''}.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setScope('all');
              }}
              className="px-4 py-2 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-body text-label-md cursor-pointer"
            >
              Reset search
            </button>
          </div>
        )}
      </main>
    </div>
  );
};
