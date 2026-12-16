import React, { useState } from 'react';
import { Icon } from './Icon';
import { Tournament, TournamentStatus } from '../types';
import { useArena } from '../context/ArenaContext';

interface CreateTournamentModalProps {
  open: boolean;
  onClose: () => void;
  defaultStatus?: TournamentStatus;
  editingTournament?: Tournament | null;
}

export function CreateTournamentModal({
  open,
  onClose,
  defaultStatus = 'draft',
  editingTournament = null,
}: CreateTournamentModalProps) {
  const { createTournament, updateTournament, navigate } = useArena();
  const [name, setName] = useState(editingTournament?.name ?? '');
  const [format, setFormat] = useState<Tournament['format']>(editingTournament?.format ?? 'T20 (20 Overs)');
  const [maxTeams, setMaxTeams] = useState(editingTournament?.maxTeams ?? 12);

  React.useEffect(() => {
    if (open) {
      setName(editingTournament?.name ?? '');
      setFormat(editingTournament?.format ?? 'T20 (20 Overs)');
      setMaxTeams(editingTournament?.maxTeams ?? 12);
    }
  }, [open, editingTournament]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editingTournament) {
      updateTournament(editingTournament.id, {
        name: name.trim(),
        format,
        oversPerSide: format.includes('10') ? 10 : format.includes('50') ? 50 : 20,
        maxTeams,
      });
      onClose();
      return;
    }
    const created = createTournament({
      name,
      format,
      maxTeams,
      status: defaultStatus,
    });
    onClose();
    navigate({ page: 'tournament-detail', tournamentId: created.id, tab: 'overview' });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/40"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className="bg-surface border border-outline-variant rounded shadow-lg w-full max-w-lg p-6 flex flex-col gap-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 id="modal-title" className="font-headline text-headline-md text-on-surface">
            {editingTournament ? 'Edit tournament' : 'Create tournament'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle cursor-pointer"
          >
            <Icon name="close" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="tournament-name" className="font-body text-label-md text-on-surface">
              Tournament name
            </label>
            <input
              id="tournament-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Summer Night T20 Blast"
              className="w-full px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="tournament-format" className="font-body text-label-md text-on-surface">
                Format
              </label>
              <select
                id="tournament-format"
                value={format}
                onChange={(e) => setFormat(e.target.value as Tournament['format'])}
                className="w-full px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              >
                <option value="T20 (20 Overs)">T20 (20 Overs)</option>
                <option value="T10 (10 Overs)">T10 (10 Overs)</option>
                <option value="One-Day (50 Overs)">One-Day (50 Overs)</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="tournament-teams" className="font-body text-label-md text-on-surface">
                Max teams
              </label>
              <input
                id="tournament-teams"
                type="number"
                min={4}
                max={32}
                value={maxTeams}
                onChange={(e) => setMaxTeams(Number(e.target.value) || 8)}
                className="w-full px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle cursor-pointer"
            >
              <span className="font-body text-label-md">Cancel</span>
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-hover cursor-pointer"
            >
              <span className="font-body text-label-lg">
                {editingTournament ? 'Save changes' : 'Create tournament'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
