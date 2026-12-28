import React, { useState } from 'react';
import { Shell } from '../../components/Shell';
import { Icon } from '../../components/Icon';
import { PlayerAvatar } from '../../components/PlayerAvatar';
import { useArena } from '../../context/ArenaContext';

const TEAM_COLOR_SWATCHES = [
  { label: 'Emerald', className: 'bg-primary-container text-on-primary-container' },
  { label: 'Amber', className: 'bg-amber-container text-on-amber-container' },
  { label: 'Crimson', className: 'bg-red-container text-on-red-container' },
  { label: 'Slate', className: 'bg-surface-subtle text-on-surface' },
];

export function TeamsDirectoryPage() {
  const { teams, tournaments, players, addTeam, navigate } = useArena();
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [colorIdx, setColorIdx] = useState(0);
  const [tournamentId, setTournamentId] = useState('');
  const [homeGround, setHomeGround] = useState('Central Oval');
  const [managerContact, setManagerContact] = useState('');
  const [group, setGroup] = useState<'Group A' | 'Group B'>('Group A');
  const [squadMax, setSquadMax] = useState(15);

  const handleCreateTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addTeam({
      name: name.trim(),
      code: (code.trim() || name.trim().slice(0, 3)).toUpperCase(),
      colorClass: TEAM_COLOR_SWATCHES[colorIdx].className,
      tournamentId,
      homeGround: homeGround.trim() || 'Central Oval',
      managerContact: managerContact.trim() || 'Team Manager',
      group,
      squadMax,
      statusOverride: 'Incomplete',
    });
    setName('');
    setCode('');
    setManagerContact('');
    setTournamentId('');
    setCreateOpen(false);
  };

  return (
    <Shell activeNav="teams">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">Teams</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Create teams individually, manage squad rosters, jersey numbers, and captaincy roles.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-hover cursor-pointer"
        >
          <Icon name="add" className="text-[18px]" />
          <span className="font-body text-label-md">Create Team</span>
        </button>
      </section>

      {teams.length === 0 ? (
        <section className="bg-surface border border-dashed border-outline-variant rounded p-10 text-center flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-surface-subtle text-on-surface-variant flex items-center justify-center">
            <Icon name="groups" className="text-[24px]" />
          </div>
          <div className="flex flex-col gap-1 max-w-md">
            <h2 className="font-headline text-headline-md text-on-surface">No teams created yet</h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Create your first team here, then add players to its squad or assign it to any tournament.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover cursor-pointer font-body text-label-md"
          >
            <Icon name="add" className="text-[18px]" />
            <span>Create first team</span>
          </button>
        </section>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
          {teams.map((tm) => {
            const tName = tournaments.find((t) => t.id === tm.tournamentId)?.name ?? 'Independent';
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
      )}

      {createOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-team-heading"
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-background/40 p-4"
        >
          <div className="w-full max-w-lg bg-surface border border-outline-variant rounded shadow-lg p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <h2 id="create-team-heading" className="font-headline text-headline-md text-on-surface">
                Create New Team
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                aria-label="Close"
                className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle cursor-pointer"
              >
                <Icon name="close" />
              </button>
            </div>

            <form onSubmit={handleCreateTeam} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 flex flex-col gap-1">
                  <label htmlFor="team-create-name" className="font-body text-label-md text-on-surface">
                    Team name
                  </label>
                  <input
                    id="team-create-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Valley Chargers"
                    className="px-3 py-2 rounded bg-surface-subtle border border-outline-variant text-body-md font-body text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="team-create-code" className="font-body text-label-md text-on-surface">
                    Short code
                  </label>
                  <input
                    id="team-create-code"
                    type="text"
                    maxLength={4}
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="VLC"
                    className="px-3 py-2 rounded bg-surface-subtle border border-outline-variant text-body-md font-mono text-on-surface uppercase focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label htmlFor="team-create-tournament" className="font-body text-label-md text-on-surface">
                    Tournament (optional)
                  </label>
                  <select
                    id="team-create-tournament"
                    value={tournamentId}
                    onChange={(e) => setTournamentId(e.target.value)}
                    className="px-3 py-2 rounded bg-surface-subtle border border-outline-variant text-body-md font-body text-on-surface focus:outline-none focus:border-primary"
                  >
                    <option value="">Independent (No tournament yet)</option>
                    {tournaments.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="team-create-ground" className="font-body text-label-md text-on-surface">
                    Home ground
                  </label>
                  <input
                    id="team-create-ground"
                    type="text"
                    value={homeGround}
                    onChange={(e) => setHomeGround(e.target.value)}
                    placeholder="Central Oval"
                    className="px-3 py-2 rounded bg-surface-subtle border border-outline-variant text-body-md font-body text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 flex flex-col gap-1">
                  <label htmlFor="team-create-manager" className="font-body text-label-md text-on-surface">
                    Manager / Captain contact
                  </label>
                  <input
                    id="team-create-manager"
                    type="text"
                    value={managerContact}
                    onChange={(e) => setManagerContact(e.target.value)}
                    placeholder="Karan Malhotra • +91 98204 11290"
                    className="px-3 py-2 rounded bg-surface-subtle border border-outline-variant text-body-md font-body text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="team-create-group" className="font-body text-label-md text-on-surface">
                    Group
                  </label>
                  <select
                    id="team-create-group"
                    value={group}
                    onChange={(e) => setGroup(e.target.value as 'Group A' | 'Group B')}
                    className="px-3 py-2 rounded bg-surface-subtle border border-outline-variant text-body-md font-body text-on-surface focus:outline-none focus:border-primary"
                  >
                    <option value="Group A">Group A</option>
                    <option value="Group B">Group B</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="font-body text-label-md text-on-surface">Badge color:</span>
                  {TEAM_COLOR_SWATCHES.map((sw, idx) => (
                    <button
                      key={sw.label}
                      type="button"
                      onClick={() => setColorIdx(idx)}
                      aria-label={sw.label}
                      className={`w-7 h-7 rounded-full ${sw.className} ${
                        colorIdx === idx ? 'ring-2 ring-primary ring-offset-1' : ''
                      } cursor-pointer`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <label htmlFor="team-create-max" className="font-body text-label-md text-on-surface">
                    Max squad
                  </label>
                  <input
                    id="team-create-max"
                    type="number"
                    min={11}
                    max={25}
                    value={squadMax}
                    onChange={(e) => setSquadMax(Number(e.target.value) || 15)}
                    className="w-20 px-2.5 py-1.5 rounded bg-surface-subtle border border-outline-variant text-body-md font-body text-on-surface tabular-nums"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle font-body text-label-md cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-body text-label-md cursor-pointer"
                >
                  Create Team
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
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
  const { grounds, updateGround, resetDemoData, clearWorkspaceData, logout } = useArena();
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

        <div className="pt-4 border-t border-outline-variant flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col">
            <span className="font-body text-title-md text-on-surface">Demo &amp; workspace data</span>
            <span className="font-body text-body-sm text-on-surface-variant">
              Load sample tournaments, squads, fixtures, and live matches, or clear all data for fresh testing.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                setSavedToast(true);
              }}
              className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover cursor-pointer font-body text-label-md"
            >
              Load demo data
            </button>
            <button
              type="button"
              onClick={() => {
                clearWorkspaceData();
                setSavedToast(true);
              }}
              className="px-4 py-2 rounded bg-surface border border-outline-variant text-wicket-red hover:bg-red-container cursor-pointer font-body text-label-md"
            >
              Clear workspace
            </button>
          </div>
        </div>
      </section>
    </Shell>
  );
}
