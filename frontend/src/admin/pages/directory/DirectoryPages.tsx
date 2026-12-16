import React, { useState } from 'react';
import { Shell } from '../../components/Shell';
import { Icon } from '../../components/Icon';
import { PlayerAvatar } from '../../components/PlayerAvatar';
import { useArena } from '../../context/ArenaContext';

export function TeamsDirectoryPage() {
  const { teams, tournaments, players, navigate } = useArena();

  return (
    <Shell activeNav="teams">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">Teams</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Select any franchise to manage its squad roster, jersey numbers, and captaincy roles.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate({ page: 'tournament-detail', tournamentId: 't-premier-2027', tab: 'teams' })}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-hover cursor-pointer"
        >
          <Icon name="add" className="text-[18px]" />
          <span className="font-body text-label-md">Manage Premier Cup Teams</span>
        </button>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
        {teams.map((tm) => {
          const tName = tournaments.find((t) => t.id === tm.tournamentId)?.name ?? 'League';
          const actualCount = players.filter((p) => p.teamId === tm.id).length;
          const displayCount = Math.max(actualCount, tm.squadTarget ?? actualCount);
          const initials = tm.name
            .split(' ')
            .slice(0, 2)
            .map((w) => w[0])
            .join('');

          return (
            <article
              key={tm.id}
              onClick={() => navigate({ page: 'team-squad', teamId: tm.id })}
              className="h-full bg-surface border border-outline-variant rounded p-5 flex flex-col justify-between gap-4 shadow-sm hover:border-primary transition-colors duration-state-change cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${tm.colorClass}`}>
                    <span className="font-body text-title-md">{initials}</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <h2 className="font-body text-title-lg text-on-surface">{tm.name}</h2>
                    <span className="font-body text-body-sm text-on-surface-variant">
                      {tm.code} · {tName}
                    </span>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-surface-subtle text-on-surface-variant font-body text-label-sm">
                  {tm.group}
                </span>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-outline-variant">
                <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                  Squad {displayCount} of {tm.squadMax}
                </span>
                <span className="font-body text-label-md text-primary inline-flex items-center gap-1">
                  Open squad <Icon name="arrow_forward" className="text-[16px]" />
                </span>
              </div>
            </article>
          );
        })}
      </section>
    </Shell>
  );
}

export function PlayersDirectoryPage() {
  const { players, teams, navigate } = useArena();
  const [roleFilter, setRoleFilter] = useState<string>('All');

  const filtered = players.filter((p) => (roleFilter === 'All' ? true : p.role === roleFilter));

  return (
    <Shell activeNav="players">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">Players</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            League-wide verified player registry across all registered franchises.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded bg-surface border border-outline-variant">
          {['All', 'Batter', 'Bowler', 'All-rounder', 'Wicket-keeper'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1 rounded-sm font-body text-label-md cursor-pointer ${
                roleFilter === r ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </section>

      <section className="bg-surface border border-outline-variant rounded overflow-x-auto shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead className="bg-surface-subtle border-b border-outline-variant">
            <tr>
              <th className="px-5 py-3.5 font-body text-label-md text-on-surface-variant">Player</th>
              <th className="px-4 py-3.5 font-body text-label-md text-on-surface-variant">Team</th>
              <th className="px-4 py-3.5 font-body text-label-md text-on-surface-variant">Jersey</th>
              <th className="px-4 py-3.5 font-body text-label-md text-on-surface-variant">Role</th>
              <th className="px-4 py-3.5 font-body text-label-md text-on-surface-variant">Batting</th>
              <th className="px-5 py-3.5 text-right font-body text-label-md text-on-surface-variant">Squad</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {filtered.map((p) => {
              const teamName = teams.find((t) => t.id === p.teamId)?.name ?? 'Unassigned';
              return (
                <tr key={p.id} className="hover:bg-surface-subtle">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <PlayerAvatar name={p.name} src={p.avatarUrl} />
                      <span className="font-body text-title-md text-on-surface">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-body text-body-md text-on-surface">{teamName}</td>
                  <td className="px-4 py-3 font-mono text-mono-md tabular-nums">#{String(p.jersey).padStart(2, '0')}</td>
                  <td className="px-4 py-3 font-body text-body-md text-on-surface">{p.role}</td>
                  <td className="px-4 py-3 font-body text-body-md text-on-surface-variant">{p.battingStyle}</td>
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => navigate({ page: 'team-squad', teamId: p.teamId })}
                      className="px-3 py-1.5 rounded border border-outline-variant text-on-surface hover:bg-surface-subtle font-body text-label-md cursor-pointer"
                    >
                      View team
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </Shell>
  );
}

export function SettingsPage() {
  const { grounds, updateGround, resetDemoData, logout } = useArena();
  const [savedToast, setSavedToast] = useState(false);

  return (
    <Shell activeNav="settings">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">Console Settings</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Manage organizer permissions, ground scorer sync connections, and demo workspace state.
          </p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-surface border border-outline-variant text-wicket-red hover:bg-red-container cursor-pointer"
        >
          <Icon name="logout" className="text-[18px]" />
          <span className="font-body text-label-md">Sign out to Admin Login</span>
        </button>
      </section>

      {savedToast && (
        <div role="status" className="bg-primary-container border border-primary text-on-primary-container rounded p-3.5">
          Workspace data reset to initial CricArena defaults.
        </div>
      )}

      <section className="bg-surface border border-outline-variant rounded p-6 flex flex-col gap-4 shadow-sm max-w-2xl">
        <h2 className="font-headline text-headline-md text-on-surface">Connected Grounds</h2>
        <div className="flex flex-col gap-2.5">
          {grounds.map((g) => (
            <label
              key={g.id}
              className="flex items-center justify-between gap-4 p-3.5 rounded border border-outline-variant hover:bg-surface-subtle cursor-pointer"
            >
              <span className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={g.enabled}
                  onChange={(e) => updateGround(g.id, { enabled: e.target.checked })}
                  className="w-4 h-4 rounded-sm border-outline-variant text-primary focus:ring-primary"
                />
                <span className="flex flex-col">
                  <span className="font-body text-title-md text-on-surface">{g.name}</span>
                  <span className="font-body text-body-sm text-on-surface-variant">{g.pitches}</span>
                </span>
              </span>
              <span className={`px-2.5 py-1 rounded-full ${g.availabilityBadgeClass}`}>
                <span className="font-body text-label-sm">{g.availability}</span>
              </span>
            </label>
          ))}
        </div>

        <div className="pt-4 border-t border-outline-variant flex items-center justify-between gap-4">
          <div className="flex flex-col">
            <span className="font-body text-title-md text-on-surface">Reset workspace data</span>
            <span className="font-body text-body-sm text-on-surface-variant">
              Restore all initial tournaments, squads, fixtures, and live match states.
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              resetDemoData();
              setSavedToast(true);
            }}
            className="px-4 py-2 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle cursor-pointer font-body text-label-md"
          >
            Reset data
          </button>
        </div>
      </section>
    </Shell>
  );
}
