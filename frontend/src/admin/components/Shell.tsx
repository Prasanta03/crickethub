import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from './Icon';
import { useArena } from '../context/ArenaContext';
import { navigateAppMode } from '../../navigation';

interface ShellProps {
  children: React.ReactNode;
  activeNav: 'dashboard' | 'tournaments' | 'teams' | 'players' | 'schedule' | 'live-scoring' | 'users' | 'settings';
  tournamentLabelOverride?: string;
}

export function Shell({ children, activeNav, tournamentLabelOverride }: ShellProps) {
  const {
    currentUser,
    tournaments,
    teams,
    players,
    matches,
    selectedTournamentScope,
    setSelectedTournamentScope,
    globalSearch,
    setGlobalSearch,
    navigate,
    logout,
  } = useArena();

  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const switcherRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (switcherRef.current && !switcherRef.current.contains(e.target as Node)) {
        setSwitcherOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('click', handler);
    const profileName = currentUser?.name ?? 'Arjun Mehta';
  const profileRole = currentUser?.role ?? 'League Director';
  const profileInitials = profileName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  return () => document.removeEventListener('click', handler);
  }, []);

  const liveMatchesCount = matches.filter((m) => m.status === 'live').length;
  const firstLiveMatch = matches.find((m) => m.status === 'live') ?? matches[0];

  const searchResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return { tournaments: [], teams: [], players: [], matches: [] };
    return {
      tournaments: tournaments.filter((t) => t.name.toLowerCase().includes(q)).slice(0, 3),
      teams: teams.filter((t) => t.name.toLowerCase().includes(q) || t.code.toLowerCase().includes(q)).slice(0, 3),
      players: players.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 4),
      matches: matches
        .filter(
          (m) =>
            m.teamAName.toLowerCase().includes(q) ||
            m.teamBName.toLowerCase().includes(q) ||
            m.matchNumber.toLowerCase().includes(q),
        )
        .slice(0, 3),
    };
  }, [globalSearch, tournaments, teams, players, matches]);

  const hasSearchHits =
    searchResults.tournaments.length +
      searchResults.teams.length +
      searchResults.players.length +
      searchResults.matches.length >
    0;

  const allNavItems: {
    key: ShellProps['activeNav'];
    label: string;
    icon: string;
    badge?: number;
    onClick: () => void;
  }[] = [
    { key: 'dashboard', label: 'Dashboard', icon: 'dashboard', onClick: () => navigate({ page: 'dashboard' }) },
    { key: 'tournaments', label: 'Tournaments', icon: 'emoji_events', onClick: () => navigate({ page: 'tournaments' }) },
    { key: 'teams', label: 'Teams', icon: 'groups', onClick: () => navigate({ page: 'teams' }) },
    { key: 'players', label: 'Players', icon: 'person', onClick: () => navigate({ page: 'players' }) },
    {
      key: 'schedule',
      label: 'Schedule',
      icon: 'calendar_month',
      onClick: () => navigate({ page: 'schedule-config', tournamentId: 't-premier-2027' }),
    },
    {
      key: 'live-scoring',
      label: 'Live Scoring',
      icon: 'scoreboard',
      badge: liveMatchesCount,
      onClick: () => navigate({ page: 'live-scoring', matchId: firstLiveMatch?.id ?? 'c-208' }),
    },
    { key: 'users', label: 'Users', icon: 'manage_accounts', onClick: () => navigate({ page: 'users' }) },
    { key: 'settings', label: 'Settings', icon: 'settings', onClick: () => navigate({ page: 'settings' }) },
  ];

  const navItems = allNavItems.filter((item) => {
    const role = currentUser?.role ?? 'League Director';
    if (item.key === 'users') return role === 'League Director';
    if (role === 'Scorer') {
      return item.key === 'dashboard' || item.key === 'live-scoring' || item.key === 'settings';
    }
    return true;
  });

  const displayedTournament = tournamentLabelOverride ?? selectedTournamentScope;

  const sidebarContent = (
    <>
      <div>
        <div className="h-16 px-5 flex items-center gap-3 border-b border-outline-variant">
          <button
            type="button"
            onClick={() => navigate({ page: 'dashboard' })}
            className="flex items-center gap-3 text-left cursor-pointer"
          >
            <div className="w-9 h-9 rounded bg-primary text-on-primary flex items-center justify-center shrink-0">
              <Icon name="sports_cricket" />
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-title-md text-on-surface leading-tight">CricArena</span>
              <span className="font-body text-label-sm text-on-surface-variant">Admin Console</span>
            </div>
          </button>
        </div>

        <nav aria-label="Primary" className="p-3 flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive = activeNav === item.key;
            const profileName = currentUser?.name ?? 'Arjun Mehta';
  const profileRole = currentUser?.role ?? 'League Director';
  const profileInitials = profileName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  item.onClick();
                  setMobileMenuOpen(false);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded transition-colors duration-state-change cursor-pointer ${
                  isActive
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon name={item.icon} filled={isActive} />
                  <span className="font-body text-label-lg whitespace-nowrap">{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    role="status"
                    className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-wicket-red text-on-wicket-red tabular-nums"
                  >
                    <span className="font-body text-label-sm">{item.badge}</span>
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-outline-variant">
        <div className="bg-surface-subtle rounded p-3 flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary" aria-hidden="true" />
            <span className="font-body text-label-md text-on-surface">Scorer Sync Online</span>
          </div>
          <span className="font-body text-body-sm text-on-surface-variant tabular-nums">4 grounds connected</span>
        </div>
      </div>
    </>
  );

  const profileName = currentUser?.name ?? 'Arjun Mehta';
  const profileRole = currentUser?.role ?? 'League Director';
  const profileInitials = profileName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div className="min-h-screen flex bg-background text-on-background">
      {/* Desktop Fixed Left Sidebar */}
      <aside className="hidden lg:flex w-60 shrink-0 min-h-screen bg-surface border-r border-outline-variant flex-col justify-between sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-on-surface/40" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative z-10 w-64 max-w-full bg-surface border-r border-outline-variant flex flex-col justify-between min-h-screen">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Sticky Top Bar */}
        <header className="sticky top-0 z-20 h-16 bg-surface border-b border-outline-variant px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-md" ref={searchRef}>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden w-9 h-9 rounded border border-outline-variant flex items-center justify-center text-on-surface hover:bg-surface-subtle cursor-pointer"
            >
              <Icon name="menu" />
            </button>

            <div className="relative flex-1">
              <label htmlFor="global-search" className="sr-only">
                Search tournaments, teams, players, or matches
              </label>
              <div className="relative flex items-center">
                <span className="text-on-surface-variant absolute left-3 pointer-events-none">
                  <Icon name="search" />
                </span>
                <input
                  id="global-search"
                  type="search"
                  value={globalSearch}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => {
                    setGlobalSearch(e.target.value);
                    setSearchFocused(true);
                  }}
                  placeholder="Search teams, players, or matches..."
                  className="w-full pl-10 pr-4 py-2 rounded bg-surface-subtle border border-outline-variant text-body-md font-body text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              {searchFocused && globalSearch.trim().length > 0 && (
                <div className="absolute left-0 right-0 mt-2 bg-surface border border-outline-variant rounded shadow-lg py-2 z-40 max-h-80 overflow-y-auto">
                  {!hasSearchHits ? (
                    <div className="px-4 py-3 text-body-sm text-on-surface-variant">
                      No matching tournaments, teams, players, or matches.
                    </div>
                  ) : (
                    <>
                      {searchResults.tournaments.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            setSearchFocused(false);
                            navigate({ page: 'tournament-detail', tournamentId: t.id, tab: 'overview' });
                          }}
                          className="w-full text-left px-4 py-2 hover:bg-surface-subtle flex items-center justify-between cursor-pointer"
                        >
                          <span className="text-body-md text-on-surface">{t.name}</span>
                          <span className="text-label-sm text-primary">Tournament</span>
                        </button>
                      ))}
                      {searchResults.teams.map((tm) => (
                        <button
                          key={tm.id}
                          type="button"
                          onClick={() => {
                            setSearchFocused(false);
                            navigate({ page: 'team-squad', teamId: tm.id });
                          }}
                          className="w-full text-left px-4 py-2 hover:bg-surface-subtle flex items-center justify-between cursor-pointer"
                        >
                          <span className="text-body-md text-on-surface">{tm.name}</span>
                          <span className="text-label-sm text-on-surface-variant">Team · {tm.code}</span>
                        </button>
                      ))}
                      {searchResults.players.map((pl) => (
                        <button
                          key={pl.id}
                          type="button"
                          onClick={() => {
                            setSearchFocused(false);
                            navigate({ page: 'team-squad', teamId: pl.teamId });
                          }}
                          className="w-full text-left px-4 py-2 hover:bg-surface-subtle flex items-center justify-between cursor-pointer"
                        >
                          <span className="text-body-md text-on-surface">{pl.name}</span>
                          <span className="text-label-sm text-on-surface-variant">Player · #{pl.jersey}</span>
                        </button>
                      ))}
                      {searchResults.matches.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            setSearchFocused(false);
                            if (m.status === 'live') navigate({ page: 'live-scoring', matchId: m.id });
                            else if (m.status === 'completed') navigate({ page: 'match-result', matchId: m.id });
                            else navigate({ page: 'match-setup', matchId: m.id });
                          }}
                          className="w-full text-left px-4 py-2 hover:bg-surface-subtle flex items-center justify-between cursor-pointer"
                        >
                          <span className="text-body-md text-on-surface">
                            {m.teamAName} vs {m.teamBName}
                          </span>
                          <span className="text-label-sm text-wicket-red uppercase">{m.status}</span>
                        </button>
                      ))}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Controls: Tournament Switcher + Profile Menu */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="relative" ref={switcherRef}>
              <button
                type="button"
                onClick={() => setSwitcherOpen((o) => !o)}
                aria-expanded={switcherOpen}
                aria-haspopup="listbox"
                className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded bg-surface border border-outline-variant hover:bg-surface-subtle text-on-surface transition-colors duration-state-change cursor-pointer"
              >
                <Icon name="emoji_events" className="text-[18px] text-primary" />
                <span className="font-body text-label-md text-on-surface whitespace-nowrap">
                  {displayedTournament}
                </span>
                <Icon name="expand_more" className="text-[18px] text-on-surface-variant" />
              </button>

              {switcherOpen && (
                <div
                  role="listbox"
                  className="absolute right-0 mt-2 w-64 bg-surface border border-outline-variant rounded shadow-md py-1 z-30"
                >
                  {['All Active Tournaments', ...tournaments.slice(0, 5).map((t) => t.name)].map((label) => {
                    const active = displayedTournament === label;
                    const profileName = currentUser?.name ?? 'Arjun Mehta';
  const profileRole = currentUser?.role ?? 'League Director';
  const profileInitials = profileName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  return (
                      <button
                        key={label}
                        type="button"
                        onClick={() => {
                          setSelectedTournamentScope(label);
                          setSwitcherOpen(false);
                          const matched = tournaments.find((t) => t.name === label);
                          if (matched && activeNav === 'tournaments') {
                            navigate({ page: 'tournament-detail', tournamentId: matched.id, tab: 'overview' });
                          }
                        }}
                        className="w-full text-left px-4 py-2 text-body-md font-body text-on-surface hover:bg-surface-subtle flex items-center justify-between cursor-pointer"
                      >
                        <span className="truncate">{label}</span>
                        {active && <Icon name="check" className="text-[16px] text-primary shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((o) => !o)}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                className="inline-flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded bg-surface border border-outline-variant hover:bg-surface-subtle transition-colors duration-state-change cursor-pointer"
              >
                <span className="w-7 h-7 rounded-full bg-primary text-on-primary inline-flex items-center justify-center">
                  <span className="font-body text-label-md">{profileInitials || 'AM'}</span>
                </span>
                <span className="hidden sm:flex flex-col items-start text-left">
                  <span className="font-body text-label-md text-on-surface leading-tight whitespace-nowrap">
                    {profileName}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant leading-tight whitespace-nowrap">
                    {profileRole}
                  </span>
                </span>
                <Icon name="expand_more" className="text-[18px] text-on-surface-variant" />
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-52 bg-surface border border-outline-variant rounded shadow-md py-1 z-30"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate({ page: 'settings' });
                    }}
                    className="w-full text-left px-4 py-2 text-body-md font-body text-on-surface hover:bg-surface-subtle cursor-pointer"
                  >
                    Organizer profile
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate({ page: 'settings' });
                    }}
                    className="w-full text-left px-4 py-2 text-body-md font-body text-on-surface hover:bg-surface-subtle cursor-pointer"
                  >
                    Ground permissions
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileOpen(false);
                      navigateAppMode('user');
                    }}
                    className="w-full text-left px-4 py-2 text-body-md font-body text-primary hover:bg-surface-subtle cursor-pointer"
                  >
                    Public live scores
                  </button>
                  <div className="my-1 border-t border-outline-variant" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileOpen(false);
                      logout();
                    }}
                    className="w-full text-left px-4 py-2 text-body-md font-body text-wicket-red hover:bg-red-container cursor-pointer"
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto flex flex-col gap-6">{children}</main>
      </div>
    </div>
  );
}
