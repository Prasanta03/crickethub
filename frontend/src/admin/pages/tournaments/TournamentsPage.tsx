import React, { useMemo, useState } from 'react';
import { Shell } from '../../components/Shell';
import { Icon } from '../../components/Icon';
import { CreateTournamentModal } from '../../components/CreateTournamentModal';
import { useArena } from '../../context/ArenaContext';
import { Tournament, TournamentStatus } from '../../types';

export function TournamentsPage() {
  const { tournaments, teams, duplicateTournament, deleteTournament, navigate } = useArena();
  const [activeTab, setActiveTab] = useState<TournamentStatus>('live');
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<Tournament | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Tournament | null>(null);

  const counts = useMemo(() => {
    return {
      draft: tournaments.filter((t) => t.status === 'draft').length,
      upcoming: tournaments.filter((t) => t.status === 'upcoming').length,
      live: tournaments.filter((t) => t.status === 'live').length,
      completed: tournaments.filter((t) => t.status === 'completed').length,
    };
  }, [tournaments]);

  const visibleTournaments = useMemo(
    () => tournaments.filter((t) => t.status === activeTab),
    [tournaments, activeTab],
  );

  const tabs: { id: TournamentStatus; label: string; count: number }[] = [
    { id: 'draft', label: 'Draft', count: counts.draft },
    { id: 'upcoming', label: 'Upcoming', count: counts.upcoming },
    { id: 'live', label: 'Live', count: counts.live },
    { id: 'completed', label: 'Completed', count: counts.completed },
  ];

  return (
    <Shell activeNav="tournaments">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">Tournaments</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Configure league formats, manage schedules, and track match progress across divisions.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setCreateOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change shadow-sm cursor-pointer"
        >
          <Icon name="add" />
          <span className="font-body text-label-lg whitespace-nowrap">Create tournament</span>
        </button>
      </section>

      {/* Status Tabs */}
      <section aria-label="Tournament status tabs" className="border-b border-outline-variant flex items-center justify-between gap-4">
        <div role="tablist" aria-label="Filter tournaments by status" className="flex items-center gap-6 overflow-x-auto">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`pb-3 border-b-2 transition-colors duration-state-change cursor-pointer flex items-center gap-2 whitespace-nowrap ${
                  active
                    ? 'border-primary text-primary'
                    : 'border-transparent text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span className="font-body text-label-lg">{tab.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-full font-body text-label-sm tabular-nums ${
                    active ? 'bg-primary-container text-on-primary-container' : 'bg-surface-subtle text-on-surface-variant'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Cards Grid or Empty State */}
      {visibleTournaments.length === 0 ? (
        <section className="bg-surface border border-outline-variant rounded p-12 flex flex-col items-center justify-center text-center gap-4">
          <div className="w-14 h-14 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center">
            <Icon name="emoji_events" className="text-[28px]" />
          </div>
          <div className="flex flex-col gap-1 max-w-md">
            <h2 className="font-headline text-headline-md text-on-surface">No {activeTab} tournaments</h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Create a new tournament draft to set up teams, overs format, and grounds before publishing fixtures.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setCreateOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-hover transition-colors duration-state-change cursor-pointer"
          >
            <Icon name="add" />
            <span className="font-body text-label-lg">Create tournament</span>
          </button>
        </section>
      ) : (
        <section aria-label="Tournament list" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
          {visibleTournaments.map((t) => {
            const registeredCount = teams.filter((tm) => tm.tournamentId === t.id).length || t.maxTeams;
            return (
              <article
                key={t.id}
                className="h-full bg-surface border border-outline-variant rounded p-5 flex flex-col justify-between gap-4 shadow-sm"
              >
                <div className="flex flex-col gap-4">
                  <header className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-11 h-11 rounded flex items-center justify-center shrink-0 ${t.accentClass}`}>
                        <Icon name={t.icon} className="text-[24px]" />
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <h2 className="font-body text-title-lg text-on-surface leading-snug">{t.name}</h2>
                        <span className="font-body text-body-sm text-on-surface-variant">{t.format}</span>
                      </div>
                    </div>

                    {t.status === 'live' ? (
                      <span
                        role="status"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-wicket-red text-on-wicket-red shrink-0"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-on-wicket-red" aria-hidden="true" />
                        <span className="font-body text-label-sm uppercase">Live</span>
                      </span>
                    ) : t.status === 'upcoming' ? (
                      <span
                        role="status"
                        className="inline-flex items-center px-2.5 py-1 rounded-full bg-amber-container text-on-amber-container shrink-0"
                      >
                        <span className="font-body text-label-sm">Upcoming</span>
                      </span>
                    ) : t.status === 'completed' ? (
                      <span
                        role="status"
                        className="inline-flex items-center px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container shrink-0"
                      >
                        <span className="font-body text-label-sm">Completed</span>
                      </span>
                    ) : (
                      <span
                        role="status"
                        className="inline-flex items-center px-2.5 py-1 rounded-full bg-surface-subtle text-on-surface-variant shrink-0"
                      >
                        <span className="font-body text-label-sm">Draft</span>
                      </span>
                    )}
                  </header>

                  <div className="flex items-center gap-2 text-on-surface-variant">
                    <Icon name="date_range" className="text-[16px]" />
                    <span className="font-body text-body-sm tabular-nums">{t.dateRange}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 p-3 rounded bg-surface-subtle">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-body text-body-sm text-on-surface-variant">Teams</span>
                      <span className="font-body text-title-md text-on-surface tabular-nums">
                        {t.id === 't-premier-2027' ? `${registeredCount} / ${t.maxTeams}` : t.maxTeams}
                      </span>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <span className="font-body text-body-sm text-on-surface-variant">Matches played</span>
                      <span className="font-body text-title-md text-on-surface tabular-nums">
                        {t.matchesPlayed} / {t.totalMatches}
                      </span>
                    </div>
                  </div>
                </div>

                <footer className="pt-3 border-t border-outline-variant flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'tournament-detail', tournamentId: t.id, tab: 'overview' })}
                    className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover transition-colors duration-state-change cursor-pointer"
                  >
                    <span className="font-body text-label-md">Open</span>
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(t);
                        setCreateOpen(true);
                      }}
                      className="px-2.5 py-2 rounded text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface transition-colors duration-state-change cursor-pointer"
                    >
                      <span className="font-body text-label-md">Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        duplicateTournament(t.id);
                        setActiveTab('draft');
                      }}
                      className="px-2.5 py-2 rounded text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface transition-colors duration-state-change cursor-pointer"
                    >
                      <span className="font-body text-label-md">Duplicate</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(t)}
                      className="px-2.5 py-2 rounded text-wicket-red hover:bg-red-container transition-colors duration-state-change cursor-pointer"
                    >
                      <span className="font-body text-label-md">Delete</span>
                    </button>
                  </div>
                </footer>
              </article>
            );
          })}
        </section>
      )}

      {/* Delete Confirm Dialog */}
      {pendingDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/40"
          onClick={() => setPendingDelete(null)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
            className="bg-surface border border-outline-variant rounded shadow-lg w-full max-w-md p-6 flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-red-container text-wicket-red flex items-center justify-center shrink-0">
                <Icon name="delete" className="text-[22px]" />
              </div>
              <div className="flex flex-col gap-1">
                <h2 id="delete-modal-title" className="font-body text-title-lg text-on-surface">
                  Delete tournament?
                </h2>
                <p className="font-body text-body-md text-on-surface-variant">
                  Are you sure you want to delete &quot;{pendingDelete.name}&quot;? This removes all fixtures and standings.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="px-4 py-2 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle cursor-pointer"
              >
                <span className="font-body text-label-md">Cancel</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteTournament(pendingDelete.id);
                  setPendingDelete(null);
                }}
                className="px-4 py-2 rounded bg-wicket-red text-on-wicket-red cursor-pointer"
              >
                <span className="font-body text-label-md">Delete tournament</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <CreateTournamentModal
        open={createOpen}
        onClose={() => {
          setCreateOpen(false);
          setEditing(null);
        }}
        defaultStatus={activeTab}
        editingTournament={editing}
      />
    </Shell>
  );
}
