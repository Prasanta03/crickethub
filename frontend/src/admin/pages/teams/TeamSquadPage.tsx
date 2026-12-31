import React, { useMemo, useState } from 'react';
import { Shell } from '../../components/Shell';
import { Icon } from '../../components/Icon';
import { PlayerAvatar } from '../../components/PlayerAvatar';
import { useArena } from '../../context/ArenaContext';
import { BattingStyle, Player, PlayerRole } from '../../types';

interface TeamSquadPageProps {
  teamId: string;
}

export function TeamSquadPage({ teamId }: TeamSquadPageProps) {
  const { teams, players, tournaments, addPlayer, updatePlayer, removePlayer, navigate } = useArena();

  const team = teams.find((t) => t.id === teamId) ?? teams[0];
  const tournament = tournaments.find((t) => t.id === team.tournamentId);
  const teamPlayers = useMemo(() => players.filter((p) => p.teamId === team.id), [players, team.id]);

  // Add/Edit Player Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const [playerName, setPlayerName] = useState('Aarav Deshmukh');
  const [jerseyNumber, setJerseyNumber] = useState('18');
  const [role, setRole] = useState<PlayerRole>('Batter');
  const [battingStyle, setBattingStyle] = useState<BattingStyle>('Right-hand bat');
  const [bowlingStyle, setBowlingStyle] = useState('Right-arm offbreak');
  const [isCaptain, setIsCaptain] = useState(false);
  const [isViceCaptain, setIsViceCaptain] = useState(false);

  // Existing Player & Bulk Upload modals
  const [existingOpen, setExistingOpen] = useState(false);
  const [existingSearch, setExistingSearch] = useState('');
  const [existingRole, setExistingRole] = useState<'All' | PlayerRole>('All');
  const [selectedExistingIds, setSelectedExistingIds] = useState<string[]>([]);
  const [bulkMessage, setBulkMessage] = useState<string | null>(null);

  const openAddModal = () => {
    setEditingPlayer(null);
    setPlayerName('Aarav Deshmukh');
    setJerseyNumber('18');
    setRole('Batter');
    setBattingStyle('Right-hand bat');
    setBowlingStyle('Right-arm offbreak');
    setIsCaptain(false);
    setIsViceCaptain(false);
    setModalOpen(true);
  };

  const openEditModal = (p: Player) => {
    setEditingPlayer(p);
    setPlayerName(p.name);
    setJerseyNumber(String(p.jersey));
    setRole(p.role);
    setBattingStyle(p.battingStyle);
    setBowlingStyle(p.bowlingStyle === '—' ? 'None' : p.bowlingStyle);
    setIsCaptain(Boolean(p.isCaptain));
    setIsViceCaptain(Boolean(p.isViceCaptain));
    setModalOpen(true);
  };

  const toggleCaptain = (p: Player) => {
    const nextCap = !p.isCaptain;
    if (nextCap) {
      teamPlayers.forEach((other) => {
        if (other.id !== p.id && other.isCaptain) {
          updatePlayer(other.id, { isCaptain: false });
        }
      });
      updatePlayer(p.id, { isCaptain: true, isViceCaptain: false });
    } else {
      updatePlayer(p.id, { isCaptain: false });
    }
  };

  const toggleViceCaptain = (p: Player) => {
    const nextVc = !p.isViceCaptain;
    if (nextVc) {
      teamPlayers.forEach((other) => {
        if (other.id !== p.id && other.isViceCaptain) {
          updatePlayer(other.id, { isViceCaptain: false });
        }
      });
      updatePlayer(p.id, { isViceCaptain: true, isCaptain: false });
    } else {
      updatePlayer(p.id, { isViceCaptain: false });
    }
  };

  const toggleWicketKeeper = (p: Player) => {
    updatePlayer(p.id, { role: p.role === 'Wicket-keeper' ? 'Batter' : 'Wicket-keeper' });
  };

  const jerseyNumParsed = parseInt(jerseyNumber.trim(), 10);
  const duplicateJerseyPlayer = useMemo(() => {
    if (!jerseyNumber.trim() || Number.isNaN(jerseyNumParsed)) return null;
    return teamPlayers.find((p) => p.jersey === jerseyNumParsed && p.id !== editingPlayer?.id) ?? null;
  }, [teamPlayers, jerseyNumber, jerseyNumParsed, editingPlayer]);

  const dualTeamMatch = useMemo(() => {
    const q = playerName.trim().toLowerCase();
    if (!q || editingPlayer) return null;
    const match = players.find((p) => p.name.toLowerCase() === q && p.teamId !== team.id);
    if (!match) return null;
    const otherTeam = teams.find((t) => t.id === match.teamId);
    return otherTeam ? { player: match, teamName: otherTeam.name } : null;
  }, [playerName, players, teams, team.id, editingPlayer]);

  const handleSavePlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerName.trim() || duplicateJerseyPlayer || Number.isNaN(jerseyNumParsed)) return;

    const finalBowling = bowlingStyle === 'None' ? '—' : bowlingStyle;
    const trimmedName = playerName.trim();

    if (isCaptain) {
      teamPlayers.forEach((other) => {
        if (other.id !== editingPlayer?.id && other.isCaptain) {
          updatePlayer(other.id, { isCaptain: false });
        }
      });
    }

    if (isViceCaptain) {
      teamPlayers.forEach((other) => {
        if (other.id !== editingPlayer?.id && other.isViceCaptain) {
          updatePlayer(other.id, { isViceCaptain: false });
        }
      });
    }

    if (editingPlayer) {
      updatePlayer(editingPlayer.id, {
        name: trimmedName,
        jersey: jerseyNumParsed,
        role,
        battingStyle,
        bowlingStyle: finalBowling,
        isCaptain,
        isViceCaptain: isCaptain ? false : isViceCaptain,
      });
    } else {
      addPlayer({
        name: trimmedName,
        jersey: jerseyNumParsed,
        role,
        battingStyle,
        bowlingStyle: finalBowling,
        teamId: team.id,
        isCaptain,
        isViceCaptain: isCaptain ? false : isViceCaptain,
        avg: 28.0,
      });
    }
    setModalOpen(false);
  };

  const handleBulkUpload = () => {
    const nextJersey =
      Math.max(
        10,
        ...teamPlayers.map((p) => p.jersey),
      ) + 1;
    addPlayer({
      name: 'Kabir Sengupta',
      jersey: nextJersey,
      role: 'Bowler',
      battingStyle: 'Right-hand bat',
      bowlingStyle: 'Right-arm fast',
      teamId: team.id,
      avg: 14.2,
    });
    setBulkMessage(`Imported Kabir Sengupta (#${nextJersey}) into ${team.name}.`);
  };

  const otherPlayers = useMemo(() => {
    const existingNamesInTeam = new Set(teamPlayers.map((tp) => tp.name.toLowerCase()));
    return players.filter((p) => p.teamId !== team.id && !existingNamesInTeam.has(p.name.toLowerCase()));
  }, [players, team.id, teamPlayers]);

  const filteredOtherPlayers = useMemo(() => {
    const q = existingSearch.trim().toLowerCase();
    return otherPlayers.filter((p) => {
      if (existingRole !== 'All' && p.role !== existingRole) return false;
      if (!q) return true;
      const fromTeam = teams.find((t) => t.id === p.teamId)?.name.toLowerCase() ?? '';
      return p.name.toLowerCase().includes(q) || p.role.toLowerCase().includes(q) || fromTeam.includes(q);
    });
  }, [otherPlayers, existingSearch, existingRole, teams]);

  const addExistingPlayerToSquad = (p: Player, usedJerseys: Set<number>) => {
    let jersey = p.jersey;
    if (usedJerseys.has(jersey)) {
      jersey = Math.max(10, ...Array.from(usedJerseys)) + 1;
    }
    usedJerseys.add(jersey);
    addPlayer({
      name: p.name,
      jersey,
      role: p.role,
      battingStyle: p.battingStyle,
      bowlingStyle: p.bowlingStyle,
      teamId: team.id,
      avatarUrl: p.avatarUrl,
      avg: p.avg,
    });
  };
  const initials = team.name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('');

  const squadCountDisplay = Math.max(teamPlayers.length, team.squadTarget ?? teamPlayers.length);

  return (
    <Shell activeNav="teams" tournamentLabelOverride={tournament?.name ?? 'Independent'}>
      {/* Back Link */}
      <div>
        <button
          type="button"
          onClick={() => navigate({ page: 'teams' })}
          className="inline-flex items-center gap-1.5 text-on-surface-variant hover:text-on-surface transition-colors duration-state-change cursor-pointer"
        >
          <Icon name="arrow_back" className="text-[18px]" />
          <span className="font-body text-label-md">Back to Teams</span>
        </button>
      </div>

      {/* Team Squad Header & Top Actions */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${team.colorClass}`}>
            <span className="font-body text-title-md">{initials}</span>
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-headline text-headline-lg text-on-surface">{team.name}</h1>
              <span className="px-2.5 py-1 rounded-full bg-amber-container text-on-amber-container tabular-nums">
                <span className="font-body text-label-md">
                  Squad: {squadCountDisplay} of {team.squadMax}
                </span>
              </span>
            </div>
            <p className="font-body text-body-md text-on-surface-variant">
              {tournament?.name ?? 'Independent'} · {team.group} · Home ground: {team.homeGround}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleBulkUpload}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle transition-colors duration-state-change cursor-pointer"
          >
            <Icon name="upload_file" className="text-[18px]" />
            <span className="font-body text-label-md">Bulk upload</span>
          </button>
          <button
            type="button"
            onClick={() => setExistingOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle transition-colors duration-state-change cursor-pointer"
          >
            <Icon name="person_search" className="text-[18px]" />
            <span className="font-body text-label-md">Add existing player</span>
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-hover transition-colors duration-state-change shadow-sm cursor-pointer"
          >
            <Icon name="person_add" className="text-[18px]" />
            <span className="font-body text-label-md">Add player</span>
          </button>
        </div>
      </section>

      {bulkMessage && (
        <div
          role="status"
          className="bg-primary-container border border-primary text-on-primary-container rounded p-3.5 flex items-center justify-between gap-3"
        >
          <span className="font-body text-body-md">{bulkMessage}</span>
          <button type="button" onClick={() => setBulkMessage(null)} className="text-label-md underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* Squad Roster Table */}
      <section aria-label="Squad roster" className="bg-surface border border-outline-variant rounded overflow-x-auto shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead className="bg-surface-subtle border-b border-outline-variant">
            <tr>
              <th scope="col" className="px-5 py-3.5 text-on-surface-variant">
                <span className="font-body text-label-md">Player</span>
              </th>
              <th scope="col" className="px-4 py-3.5 text-on-surface-variant">
                <span className="font-body text-label-md">Jersey</span>
              </th>
              <th scope="col" className="px-4 py-3.5 text-on-surface-variant">
                <span className="font-body text-label-md">Role</span>
              </th>
              <th scope="col" className="px-4 py-3.5 text-on-surface-variant">
                <span className="font-body text-label-md">Batting style</span>
              </th>
              <th scope="col" className="px-4 py-3.5 text-on-surface-variant">
                <span className="font-body text-label-md">Bowling style</span>
              </th>
              <th scope="col" className="px-5 py-3.5 text-right text-on-surface-variant">
                <span className="font-body text-label-md">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {teamPlayers.map((p) => (
              <tr key={p.id} className="hover:bg-surface-subtle transition-colors duration-state-change">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <PlayerAvatar name={p.name} src={p.avatarUrl} />
                    <div className="flex items-center gap-2">
                      <span className="font-body text-title-md text-on-surface">{p.name}</span>
                      {p.isCaptain && (
                        <span className="px-2 py-0.5 rounded-full bg-primary text-on-primary">
                          <span className="font-body text-label-sm">Captain</span>
                        </span>
                      )}
                      {p.isViceCaptain && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-container text-on-amber-container">
                          <span className="font-body text-label-sm">Vice-captain</span>
                        </span>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <span className="font-mono text-mono-md text-on-surface tabular-nums">
                    #{String(p.jersey).padStart(2, '0')}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <span className="font-body text-body-md text-on-surface">{p.role}</span>
                </td>
                <td className="px-4 py-3.5">
                  <span className="font-body text-body-md text-on-surface-variant">{p.battingStyle}</span>
                </td>
                <td className="px-4 py-3.5">
                  <span className="font-body text-body-md text-on-surface-variant">{p.bowlingStyle}</span>
                </td>
                <td className="px-5 py-3.5 text-right">
                  <div className="inline-flex items-center gap-1.5 flex-wrap justify-end">
                    <button
                      type="button"
                      onClick={() => toggleCaptain(p)}
                      title={p.isCaptain ? 'Remove Captain' : 'Set as Captain'}
                      className={`px-2 py-1 rounded text-label-sm font-body border cursor-pointer transition-colors ${
                        p.isCaptain
                          ? 'bg-primary text-on-primary border-primary'
                          : 'bg-surface border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary'
                      }`}
                    >
                      C
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleViceCaptain(p)}
                      title={p.isViceCaptain ? 'Remove Vice-captain' : 'Set as Vice-captain'}
                      className={`px-2 py-1 rounded text-label-sm font-body border cursor-pointer transition-colors ${
                        p.isViceCaptain
                          ? 'bg-amber-container text-on-amber-container border-amber-highlight'
                          : 'bg-surface border-outline-variant text-on-surface-variant hover:border-amber-highlight hover:text-on-surface'
                      }`}
                    >
                      VC
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWicketKeeper(p)}
                      title={p.role === 'Wicket-keeper' ? 'Unset Wicket-keeper' : 'Set as Wicket-keeper'}
                      className={`px-2 py-1 rounded text-label-sm font-body border cursor-pointer transition-colors ${
                        p.role === 'Wicket-keeper'
                          ? 'bg-primary-container text-on-primary-container border-primary'
                          : 'bg-surface border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary'
                      }`}
                    >
                      WK
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(p)}
                      className="px-2.5 py-1.5 rounded text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface cursor-pointer"
                    >
                      <span className="font-body text-label-md">Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => removePlayer(p.id)}
                      className="px-2.5 py-1.5 rounded text-wicket-red hover:bg-red-container cursor-pointer"
                    >
                      <span className="font-body text-label-md">Remove</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Add/Edit Player Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/35"
          onClick={() => setModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-player-title"
            className="bg-surface border border-outline-variant rounded shadow-xl w-full max-w-lg p-6 flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="flex items-center justify-between">
              <div className="flex flex-col">
                <h2 id="add-player-title" className="font-headline text-headline-md text-on-surface">
                  {editingPlayer ? 'Edit player' : 'Add player'}
                </h2>
                <span className="font-body text-body-sm text-on-surface-variant">
                  {team.name} · Squad {squadCountDisplay} of {team.squadMax}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle cursor-pointer"
              >
                <Icon name="close" />
              </button>
            </header>

            {dualTeamMatch && (
              <div
                role="status"
                className="bg-amber-container border border-amber-highlight text-on-amber-container rounded p-3 flex items-start gap-2.5"
              >
                <Icon name="warning" className="text-[20px] text-on-amber-container shrink-0 mt-0.5" />
                <div className="flex flex-col gap-0.5">
                  <span className="font-body text-label-md text-on-amber-container">Player already in another team</span>
                  <span className="font-body text-body-sm text-on-amber-container">
                    {dualTeamMatch.player.name} is currently on the roster for {dualTeamMatch.teamName}. Adding them here
                    will flag a dual-team conflict.
                  </span>
                </div>
              </div>
            )}

            <form onSubmit={handleSavePlayer} className="flex flex-col gap-4" noValidate>
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2 flex flex-col gap-1.5">
                  <label htmlFor="player-name" className="font-body text-label-md text-on-surface">
                    Player name
                  </label>
                  <input
                    id="player-name"
                    type="text"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    className="w-full px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div className="col-span-1 flex flex-col gap-1.5">
                  <label htmlFor="jersey-number" className="font-body text-label-md text-on-surface">
                    Jersey #
                  </label>
                  <input
                    id="jersey-number"
                    type="number"
                    min={1}
                    max={99}
                    value={jerseyNumber}
                    onChange={(e) => setJerseyNumber(e.target.value)}
                    aria-invalid={Boolean(duplicateJerseyPlayer)}
                    aria-describedby={duplicateJerseyPlayer ? 'jersey-error' : undefined}
                    className={`w-full px-3 py-2 rounded border bg-surface text-mono-md font-mono text-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary ${
                      duplicateJerseyPlayer ? 'border-wicket-red' : 'border-outline-variant'
                    }`}
                  />
                </div>
              </div>

              {duplicateJerseyPlayer && (
                <p id="jersey-error" role="alert" className="flex items-center gap-1.5 text-wicket-red -mt-2">
                  <Icon name="error" className="text-[16px]" />
                  <span className="font-body text-body-sm">
                    Jersey #{duplicateJerseyPlayer.jersey} is already assigned to {duplicateJerseyPlayer.name}
                    {duplicateJerseyPlayer.isCaptain ? ' (Captain)' : ''}.
                  </span>
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="player-role" className="font-body text-label-md text-on-surface">
                    Role
                  </label>
                  <select
                    id="player-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value as PlayerRole)}
                    className="w-full px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  >
                    <option value="Batter">Batter</option>
                    <option value="Bowler">Bowler</option>
                    <option value="All-rounder">All-rounder</option>
                    <option value="Wicket-keeper">Wicket-keeper</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="batting-style" className="font-body text-label-md text-on-surface">
                    Batting style
                  </label>
                  <select
                    id="batting-style"
                    value={battingStyle}
                    onChange={(e) => setBattingStyle(e.target.value as BattingStyle)}
                    className="w-full px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  >
                    <option value="Right-hand bat">Right-hand bat</option>
                    <option value="Left-hand bat">Left-hand bat</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="bowling-style" className="font-body text-label-md text-on-surface">
                    Bowling style
                  </label>
                  <select
                    id="bowling-style"
                    value={bowlingStyle}
                    onChange={(e) => setBowlingStyle(e.target.value)}
                    className="w-full px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  >
                    <option value="Right-arm offbreak">Right-arm offbreak</option>
                    <option value="Right-arm fast">Right-arm fast</option>
                    <option value="Right-arm medium">Right-arm medium</option>
                    <option value="Slow left-arm orthodox">Slow left-arm orthodox</option>
                    <option value="None">None</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isCaptain}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setIsCaptain(checked);
                      if (checked) setIsViceCaptain(false);
                    }}
                    className="w-4 h-4 rounded-sm border-outline-variant text-primary focus:ring-primary"
                  />
                  <span className="font-body text-label-md text-on-surface">Captain (C)</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isViceCaptain}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setIsViceCaptain(checked);
                      if (checked) setIsCaptain(false);
                    }}
                    className="w-4 h-4 rounded-sm border-outline-variant text-primary focus:ring-primary"
                  />
                  <span className="font-body text-label-md text-on-surface">Vice-captain (VC)</span>
                </label>
              </div>

              <footer className="flex items-center justify-end gap-3 pt-2 border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle cursor-pointer"
                >
                  <span className="font-body text-label-md">Cancel</span>
                </button>
                <button
                  type="submit"
                  disabled={Boolean(duplicateJerseyPlayer)}
                  className={`px-5 py-2.5 rounded cursor-pointer ${
                    duplicateJerseyPlayer
                      ? 'bg-surface-subtle text-on-surface-variant cursor-not-allowed'
                      : 'bg-primary text-on-primary hover:bg-primary-hover'
                  }`}
                >
                  <span className="font-body text-label-lg">{editingPlayer ? 'Save changes' : 'Add to squad'}</span>
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}

      {/* Add Existing Player Picker Modal */}
      {existingOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/35"
          onClick={() => setExistingOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="bg-surface border border-outline-variant rounded shadow-xl w-full max-w-lg p-6 flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-headline text-headline-md text-on-surface">Add existing players</h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {otherPlayers.length} player{otherPlayers.length === 1 ? '' : 's'} available from other squads
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExistingOpen(false)}
                className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle cursor-pointer"
              >
                <Icon name="close" />
              </button>
            </header>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="search"
                value={existingSearch}
                onChange={(e) => setExistingSearch(e.target.value)}
                placeholder="Search player name or team..."
                aria-label="Search existing players"
                className="flex-1 px-3 py-2 rounded bg-surface-subtle border border-outline-variant text-body-md font-body text-on-surface focus:outline-none focus:border-primary"
              />
              <select
                aria-label="Filter by role"
                value={existingRole}
                onChange={(e) => setExistingRole(e.target.value as 'All' | PlayerRole)}
                className="px-3 py-2 rounded bg-surface-subtle border border-outline-variant text-body-md font-body text-on-surface focus:outline-none focus:border-primary"
              >
                <option value="All">All roles</option>
                <option value="Batter">Batter</option>
                <option value="Bowler">Bowler</option>
                <option value="All-rounder">All-rounder</option>
                <option value="Wicket-keeper">Wicket-keeper</option>
              </select>
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-outline-variant border border-outline-variant rounded">
              {filteredOtherPlayers.length === 0 ? (
                <div className="p-6 text-center font-body text-body-sm text-on-surface-variant">
                  {otherPlayers.length === 0
                    ? 'No players in other teams yet. Use "Add player" to create one.'
                    : 'No players match your search.'}
                </div>
              ) : (
                filteredOtherPlayers.map((p) => {
                  const fromTeam = teams.find((t) => t.id === p.teamId)?.name ?? 'Free Agent';
                  const checked = selectedExistingIds.includes(p.id);
                  return (
                    <div key={p.id} className="px-3.5 py-2.5 flex items-center justify-between gap-2 hover:bg-surface-subtle/50">
                      <label className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setSelectedExistingIds((prev) =>
                              e.target.checked ? [...prev, p.id] : prev.filter((id) => id !== p.id),
                            )
                          }
                          className="w-4 h-4 rounded-sm border-outline-variant text-primary focus:ring-primary shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-body text-title-md text-on-surface truncate">
                            {p.name} <span className="font-mono text-mono-sm text-on-surface-variant">#{p.jersey}</span>
                          </div>
                          <div className="font-body text-body-sm text-on-surface-variant truncate">
                            {p.role} · {fromTeam}
                          </div>
                        </div>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const usedJerseys = new Set(teamPlayers.map((tp) => tp.jersey));
                          addExistingPlayerToSquad(p, usedJerseys);
                          setSelectedExistingIds((prev) => prev.filter((id) => id !== p.id));
                        }}
                        className="px-3 py-1.5 rounded bg-primary text-on-primary hover:bg-primary-hover text-label-sm cursor-pointer shrink-0"
                      >
                        Add
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {selectedExistingIds.length > 0 && (
              <div className="flex items-center justify-between gap-3 pt-2 border-t border-outline-variant">
                <span className="font-body text-body-sm text-on-surface-variant">
                  {selectedExistingIds.length} player{selectedExistingIds.length === 1 ? '' : 's'} selected
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const usedJerseys = new Set(teamPlayers.map((tp) => tp.jersey));
                    const picked = otherPlayers.filter((p) => selectedExistingIds.includes(p.id));
                    picked.forEach((p) => addExistingPlayerToSquad(p, usedJerseys));
                    setSelectedExistingIds([]);
                    setExistingOpen(false);
                  }}
                  className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-body text-label-md cursor-pointer"
                >
                  Add {selectedExistingIds.length} selected
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </Shell>
  );
}
