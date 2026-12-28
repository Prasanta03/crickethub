import React from 'react';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { useApp } from '../context/AppContext';
import { PLAYERS, TEAMS } from '../data/cricketData';

export const TeamDetailScreen: React.FC = () => {
  const { route, prefs, toggleDarkMode, toggleFollowTeam, goBack, openPlayer, openMatch, liveTeams, matches } = useApp();
  const liveTeam = liveTeams.find((t) => t.id === route.teamId);
  const staticTeam = TEAMS[route.teamId];
  const team = liveTeam
    ? {
        id: liveTeam.id,
        shortCode: liveTeam.shortCode,
        name: liveTeam.name,
        captain: liveTeam.captain,
        homeGround: liveTeam.homeGround,
        tournamentId: liveTeam.tournamentId,
        tournamentName: liveTeam.tournamentName,
        groupName: liveTeam.groupName,
        squadCount: liveTeam.squadCount,
        squadIds: staticTeam?.squadIds ?? [],
        fixtures: matches
          .filter((m) => m.teamAId === liveTeam.id || m.teamBId === liveTeam.id)
          .map((m) => ({
            id: m.id,
            matchId: m.id,
            opponent: m.teamAId === liveTeam.id ? m.teamBName : m.teamAName,
            dateAndVenue: `${m.dateText} • ${m.venue}`,
            status: (m.status === 'completed' ? 'won' : 'upcoming') as 'upcoming' | 'won' | 'lost',
            badgeLabel: m.status.toUpperCase(),
            resultLine: m.statusText,
          })),
      }
    : staticTeam ?? {
        id: route.teamId,
        shortCode: 'TM',
        name: 'Team Not Found',
        captain: 'TBD',
        homeGround: 'TBD',
        tournamentId: '',
        tournamentName: 'League',
        groupName: 'Group A',
        squadCount: 0,
        squadIds: [],
        fixtures: [],
      };
  const isFollowing = prefs.followedTeamIds.includes(team.id);

  const squadPlayers: {
    id: string;
    name: string;
    role: 'Batter' | 'Bowler' | 'All-rounder' | 'Wicket-keeper';
    roleLabel: string;
    battingStyle: string;
    bowlingStyle: string;
    isCaptain?: boolean;
    isWicketKeeper?: boolean;
    avatarUrl: string;
  }[] = liveTeam?.players
    ? liveTeam.players.map((p) => ({
        id: p.id,
        name: p.name,
        role: p.role as 'Batter' | 'Bowler' | 'All-rounder' | 'Wicket-keeper',
        roleLabel: p.role,
        battingStyle: p.battingStyle,
        bowlingStyle: p.bowlingStyle,
        isCaptain: p.isCaptain,
        isWicketKeeper: p.role === 'Wicket-keeper',
        avatarUrl: p.avatarUrl ?? '',
      }))
    : team.squadIds.map((id) => PLAYERS[id]).filter(Boolean);
  const batters = squadPlayers.filter((p) => p.role === 'Batter');
  const keepersAndAllRounders = squadPlayers.filter((p) => p.role === 'Wicket-keeper' || p.role === 'All-rounder');
  const bowlers = squadPlayers.filter((p) => p.role === 'Bowler');

  const renderGroup = (title: string, groupPlayers: typeof squadPlayers) => {
    if (groupPlayers.length === 0) return null;
    return (
      <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-hidden shadow-sm">
        <div className="px-3.5 py-2 bg-light-surface-subtle dark:bg-dark-surface-subtle border-b border-light-outline-variant dark:border-dark-outline-variant">
          <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {title}
          </span>
        </div>
        <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
          {groupPlayers.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => openPlayer(p.id)}
              className="w-full px-3.5 py-3 flex items-center justify-between gap-3 text-left hover:bg-light-surface-subtle/60 dark:hover:bg-dark-surface-subtle/60 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <PlayerAvatar src={p.avatarUrl} name={p.name} sizeClass="w-9 h-9" />
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-body text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">
                      {p.name}
                    </span>
                    {p.isCaptain && (
                      <span className="px-1.5 py-0.5 rounded bg-light-amber-container dark:bg-dark-amber-container text-light-on-amber-container dark:text-dark-on-amber-container font-body text-label-sm">
                        C
                      </span>
                    )}
                    {p.isWicketKeeper && (
                      <span className="px-1.5 py-0.5 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-body text-label-sm">
                        WK
                      </span>
                    )}
                  </div>
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {p.roleLabel}
                  </span>
                </div>
              </div>
              <span className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" aria-hidden="true">
                chevron_right
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
      {/* Team Banner in Team Colour */}
      <header className="bg-primary text-on-primary px-4 md:px-6 pt-3 pb-5 shadow-sm">
        <div className="max-w-4xl mx-auto flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={goBack}
              aria-label="Back to Teams"
              className="w-9 h-9 rounded-full bg-on-primary/15 text-on-primary flex items-center justify-center shrink-0 cursor-pointer hover:bg-on-primary/25 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_back
              </span>
            </button>
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label="Toggle dark mode"
              className="w-9 h-9 rounded-full bg-on-primary/15 text-on-primary flex items-center justify-center shrink-0 cursor-pointer hover:bg-on-primary/25 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {prefs.darkMode ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-14 h-14 rounded-full bg-light-surface text-primary flex items-center justify-center shrink-0 shadow-sm">
                <span className="font-headline text-headline-md">{team.shortCode}</span>
              </div>
              <div className="flex flex-col gap-0.5 min-w-0">
                <h1 className="font-headline text-headline-md text-on-primary leading-tight truncate">{team.name}</h1>
                <span className="font-body text-body-sm text-on-primary/85 truncate">Captain: {team.captain}</span>
                <span className="font-body text-body-sm text-on-primary/80 truncate">Home: {team.homeGround}</span>
              </div>
            </div>

            <button
              type="button"
              aria-pressed={isFollowing}
              onClick={() => toggleFollowTeam(team.id)}
              className="px-3.5 py-2 rounded-full bg-light-surface text-primary hover:bg-light-surface-subtle flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                {isFollowing ? 'check' : 'add'}
              </span>
              <span className="font-body text-label-md">{isFollowing ? 'Following' : 'Follow'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 md:px-6 pt-4 pb-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Squad Grouped by Role */}
        <section aria-labelledby="squad-heading" className="lg:col-span-7 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 id="squad-heading" className="font-body text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Squad
            </h2>
            <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {team.squadCount} players
            </span>
          </div>

          {renderGroup('Batters', batters)}
          {renderGroup('Wicket-keepers & All-rounders', keepersAndAllRounders)}
          {renderGroup('Bowlers', bowlers)}
        </section>

        {/* Fixtures & Results */}
        <section aria-labelledby="team-fixtures-heading" className="lg:col-span-5 flex flex-col gap-3">
          <h2 id="team-fixtures-heading" className="font-body text-title-lg text-light-on-surface dark:text-dark-on-surface">
            Fixtures &amp; Results
          </h2>

          <div className="flex flex-col gap-2.5 tabular-nums">
            {team.fixtures.map((fix) => (
              <button
                key={fix.id}
                type="button"
                onClick={() => openMatch(fix.matchId)}
                className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary rounded-md p-3.5 flex items-center justify-between gap-3 text-left shadow-sm cursor-pointer transition-colors"
              >
                <div className="flex flex-col gap-0.5">
                  <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                    {fix.opponent}
                  </span>
                  <span
                    className={`font-body text-body-sm ${
                      fix.status === 'won'
                        ? 'text-primary dark:text-dark-on-primary-container'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {fix.dateAndVenue}
                  </span>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full shrink-0 font-body text-label-sm ${
                    fix.status === 'won'
                      ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                      : fix.status === 'lost'
                        ? 'bg-light-red-container dark:bg-dark-red-container text-light-on-red-container dark:text-dark-on-red-container'
                        : 'bg-light-amber-container dark:bg-dark-amber-container text-light-on-amber-container dark:text-dark-on-amber-container'
                  }`}
                >
                  {fix.badgeLabel}
                </span>
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};
