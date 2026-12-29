import React, { useMemo, useState } from 'react';
import { Shell } from '../../components/Shell';
import { Icon } from '../../components/Icon';
import { useArena } from '../../context/ArenaContext';
import { ScheduledFixture } from '../../types';

interface ScheduleEditorPageProps {
  tournamentId: string;
}

function formatShortDate(iso: string): string {
  if (!iso) return 'TBD';
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
}

function formatCalendarHeading(iso: string): string {
  if (!iso) return 'TBD';
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: '2-digit' });
}

export function ScheduleEditorPage({ tournamentId }: ScheduleEditorPageProps) {
  const {
    tournaments,
    teams,
    grounds,
    fixtures,
    setFixtures,
    updateFixture,
    updateTournament,
    scheduleConfig,
    navigate,
  } = useArena();

  const tournament = tournaments.find((t) => t.id === tournamentId) ?? tournaments[0];
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [editingFixture, setEditingFixture] = useState<ScheduledFixture | null>(null);
  const [regenOpen, setRegenOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [swapSourceId, setSwapSourceId] = useState<string | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  // Add Match form state
  const [newStage, setNewStage] = useState('Group A');
  const [newTitle, setNewTitle] = useState('Coastal Titans vs Riverside Royals');
  const [newDate, setNewDate] = useState(scheduleConfig.startDate || '2027-02-21');
  const [newTime, setNewTime] = useState('18:30 IST');
  const [newGround, setNewGround] = useState('Civic Stadium');

  const tournamentFixtures = useMemo(
    () => fixtures.filter((f) => f.tournamentId === tournament.id),
    [fixtures, tournament.id],
  );

  // Dynamic Conflict Detection
  const conflictAnalysis = useMemo(() => {
    const rowReasons: Record<string, string[]> = {};
    const messages: string[] = [];

    const active = tournamentFixtures.filter((f) => f.status !== 'Cancelled' && f.status !== 'Placeholder');

    // 1. Check same team playing multiple times on the same date
    const teamDateMap: Record<string, ScheduledFixture[]> = {};
    active.forEach((f) => {
      const pair = f.title.split(' vs ').map((s) => s.trim());
      pair.forEach((teamName) => {
        if (!teamName || teamName.startsWith('Winner') || teamName.length <= 3) return;
        const key = `${teamName}__${f.date}`;
        if (!teamDateMap[key]) teamDateMap[key] = [];
        teamDateMap[key].push(f);
      });
    });

    Object.entries(teamDateMap).forEach(([key, list]) => {
      if (list.length > 1) {
        const [teamName, date] = key.split('__');
        const label = formatShortDate(date);
        const msg = `${teamName} play twice on ${label}`;
        messages.push(`${teamName} are scheduled twice on ${label}`);
        list.forEach((fx) => {
          if (!rowReasons[fx.id]) rowReasons[fx.id] = [];
          rowReasons[fx.id].push(msg);
        });
      }
    });

    // 2. Check ground double-booked at same date + timeSlot
    const groundSlotMap: Record<string, ScheduledFixture[]> = {};
    active.forEach((f) => {
      const key = `${f.ground}__${f.date}__${f.timeSlot}`;
      if (!groundSlotMap[key]) groundSlotMap[key] = [];
      groundSlotMap[key].push(f);
    });

    Object.entries(groundSlotMap).forEach(([key, list]) => {
      if (list.length > 1) {
        const [ground, date, time] = key.split('__');
        const shortTime = time.replace(' IST', '');
        const label = formatShortDate(date);
        const msg = `${ground} double-booked at ${shortTime}`;
        messages.push(`${ground} is double-booked at ${time} on ${label}`);
        list.forEach((fx) => {
          if (!rowReasons[fx.id]) rowReasons[fx.id] = [];
          rowReasons[fx.id].push(msg);
        });
      }
    });

    return {
      rowReasons,
      conflictCount: messages.length,
      summaryText: messages.join(', and ') + (messages.length > 0 ? '.' : ''),
    };
  }, [tournamentFixtures]);

  const calendarGroups = useMemo(() => {
    const map: Record<string, ScheduledFixture[]> = {};
    tournamentFixtures.forEach((fx) => {
      if (!map[fx.date]) map[fx.date] = [];
      map[fx.date].push(fx);
    });
    return Object.entries(map).sort(([a], [b]) => a.localeCompare(b));
  }, [tournamentFixtures]);

  const handleSaveDrawer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFixture) return;
    const dateLabel = formatShortDate(editingFixture.date);
    updateFixture(editingFixture.id, {
      date: editingFixture.date,
      dateLabel,
      timeSlot: editingFixture.timeSlot.trim() || '14:30 IST',
      ground: editingFixture.ground.trim() || 'Central Oval',
      umpires: editingFixture.umpires.trim(),
      scorer: editingFixture.scorer.trim(),
    });
    setEditingFixture(null);
    setBannerMessage(`Updated ${editingFixture.matchCode} schedule details.`);
  };

  const handleSwapClick = (fx: ScheduledFixture) => {
    if (!swapSourceId) {
      setSwapSourceId(fx.id);
      return;
    }
    if (swapSourceId === fx.id) {
      setSwapSourceId(null);
      return;
    }
    const first = tournamentFixtures.find((f) => f.id === swapSourceId);
    if (!first) {
      setSwapSourceId(null);
      return;
    }
    setFixtures((prev) =>
      prev.map((item) => {
        if (item.id === first.id) {
          return {
            ...item,
            date: fx.date,
            dateLabel: fx.dateLabel,
            timeSlot: fx.timeSlot,
            ground: fx.ground,
          };
        }
        if (item.id === fx.id) {
          return {
            ...item,
            date: first.date,
            dateLabel: first.dateLabel,
            timeSlot: first.timeSlot,
            ground: first.ground,
          };
        }
        return item;
      }),
    );
    setBannerMessage(`Swapped slots between ${first.matchCode} and ${fx.matchCode}.`);
    setSwapSourceId(null);
  };

  const handleRowDrop = (targetId: string) => {
    if (!draggedId || draggedId === targetId) return;
    setFixtures((prev) => {
      const next = [...prev];
      const fromIdx = next.findIndex((f) => f.id === draggedId);
      const toIdx = next.findIndex((f) => f.id === targetId);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
    setDraggedId(null);
  };

  const handleRegenerateConfirm = () => {
    // Spread fixtures cleanly across dates & grounds to resolve conflicts
    const cleanDates = ['2027-02-14', '2027-02-15', '2027-02-20', '2027-02-21', '2027-02-27'];
    const cleanGrounds = grounds.filter((g) => g.enabled).map((g) => g.name);
    const slots = scheduleConfig.timeSlots.length > 0 ? scheduleConfig.timeSlots : ['09:30 IST', '14:30 IST', '18:30 IST'];
    let seq = 0;

    setFixtures((prev) =>
      prev.map((fx) => {
        if (fx.tournamentId !== tournament.id || fx.status === 'Placeholder') return fx;
        const date = cleanDates[seq % cleanDates.length];
        const ground = cleanGrounds[seq % Math.max(1, cleanGrounds.length)] ?? 'Central Oval';
        const timeSlot = slots[seq % slots.length];
        seq++;
        return {
          ...fx,
          date,
          dateLabel: formatShortDate(date),
          ground,
          timeSlot,
          status: 'Scheduled',
        };
      }),
    );
    setRegenOpen(false);
    setBannerMessage('Schedule regenerated with conflict-free time slots and grounds.');
  };

  const handleAddMatch = (e: React.FormEvent) => {
    e.preventDefault();
    const nextNum = tournamentFixtures.length + 1;
    const matchCode = `M-${String(nextNum).padStart(2, '0')}`;
    const created: ScheduledFixture = {
      id: `fx-${Date.now()}`,
      matchCode,
      tournamentId: tournament.id,
      stage: newStage,
      title: newTitle.trim() || 'TBD vs TBD',
      date: newDate,
      dateLabel: formatShortDate(newDate),
      timeSlot: newTime,
      ground: newGround,
      umpires: 'R. Iyer, M. Rao',
      scorer: 'A. Verma',
      status: 'Scheduled',
    };
    setFixtures((prev) => [...prev, created]);
    setAddOpen(false);
    setBannerMessage(`Added ${matchCode} (${created.title}) to schedule.`);
  };

  return (
    <Shell activeNav="tournaments" tournamentLabelOverride={tournament.name}>
      {/* Header & Top Action Buttons */}
      <section className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => navigate({ page: 'schedule-config', tournamentId: tournament.id })}
            className="inline-flex items-center gap-1.5 text-on-surface-variant hover:text-on-surface transition-colors duration-state-change w-fit mb-1 cursor-pointer"
          >
            <Icon name="arrow_back" className="text-[18px]" />
            <span className="font-body text-label-md">Back to Schedule Configuration</span>
          </button>
          <h1 className="font-headline text-headline-lg text-on-surface">Schedule Editor</h1>
          <p className="font-body text-body-md text-on-surface-variant tabular-nums">
            {tournament.name} • {tournamentFixtures.length} matches shown •{' '}
            {tournament.schedulePublished ? 'Published to teams & scorers' : 'Draft not yet published'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setRegenOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle transition-colors duration-state-change cursor-pointer"
          >
            <Icon name="refresh" className="text-[18px]" />
            <span className="font-body text-label-md whitespace-nowrap">Regenerate</span>
          </button>
          <button
            type="button"
            onClick={() => {
              window.print();
              setBannerMessage('Prepared printable schedule PDF view.');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle transition-colors duration-state-change cursor-pointer"
          >
            <Icon name="picture_as_pdf" className="text-[18px]" />
            <span className="font-body text-label-md whitespace-nowrap">Export PDF</span>
          </button>
          <button
            type="button"
            onClick={() => {
              updateTournament(tournament.id, { scheduleGenerated: true });
              setBannerMessage('Schedule draft saved locally.');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle transition-colors duration-state-change cursor-pointer"
          >
            <span className="font-body text-label-md whitespace-nowrap">Save draft</span>
          </button>
          <button
            type="button"
            onClick={() => {
              updateTournament(tournament.id, { scheduleGenerated: true, schedulePublished: true });
              setBannerMessage(`${tournament.name} schedule published to all teams and scorers.`);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-hover transition-colors duration-state-change shadow-sm cursor-pointer"
          >
            <Icon name="publish" className="text-[18px]" />
            <span className="font-body text-label-md whitespace-nowrap">
              {tournament.schedulePublished ? 'Schedule published' : 'Publish schedule'}
            </span>
          </button>
        </div>
      </section>

      {/* Feedback Banner */}
      {bannerMessage && (
        <div
          role="status"
          className="bg-primary-container border border-primary/30 text-on-primary-container rounded px-4 py-2.5 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2">
            <Icon name="check_circle" className="text-[18px] text-primary" />
            <span className="font-body text-body-md">{bannerMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setBannerMessage(null)}
            className="text-on-primary-container hover:opacity-75 cursor-pointer"
          >
            <Icon name="close" className="text-[18px]" />
          </button>
        </div>
      )}

      {/* Swap Mode Helper Banner */}
      {swapSourceId && (
        <div
          role="status"
          className="bg-surface border border-primary rounded px-4 py-2.5 flex items-center justify-between gap-3"
        >
          <span className="font-body text-body-md text-on-surface">
            Select another match&apos;s <strong>Swap</strong> button to exchange date, time slot, and ground with{' '}
            <strong className="font-mono">
              {tournamentFixtures.find((f) => f.id === swapSourceId)?.matchCode}
            </strong>
            .
          </span>
          <button
            type="button"
            onClick={() => setSwapSourceId(null)}
            className="px-3 py-1 rounded bg-surface-subtle text-on-surface font-body text-label-sm cursor-pointer"
          >
            Cancel swap
          </button>
        </div>
      )}

      {/* Amber Conflict Warnings Banner */}
      {conflictAnalysis.conflictCount > 0 && (
        <section
          aria-label="Scheduling conflicts"
          className="bg-amber-container border border-amber-highlight text-on-amber-container rounded p-3.5 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5">
            <Icon name="warning" className="text-[20px] text-on-amber-container shrink-0 mt-0.5" />
            <div className="flex flex-col gap-0.5">
              <span className="font-body text-label-md text-on-amber-container tabular-nums">
                {conflictAnalysis.conflictCount}{' '}
                {conflictAnalysis.conflictCount === 1 ? 'scheduling conflict' : 'scheduling conflicts'} detected
              </span>
              <span className="font-body text-body-sm text-on-amber-container tabular-nums">
                {conflictAnalysis.summaryText}
              </span>
            </div>
          </div>
        </section>
      )}

      {/* Toolbar: List / Calendar Toggle + Add Match */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div
          className="inline-flex items-center gap-1 p-1 rounded bg-surface border border-outline-variant"
          role="tablist"
          aria-label="Schedule view mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'list'}
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm cursor-pointer whitespace-nowrap ${
              viewMode === 'list' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <Icon name="view_list" className="text-[18px]" />
            <span className="font-body text-label-md">List view</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'calendar'}
            onClick={() => setViewMode('calendar')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm cursor-pointer whitespace-nowrap ${
              viewMode === 'calendar' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <Icon name="calendar_view_week" className="text-[18px]" />
            <span className="font-body text-label-md">Calendar view</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle transition-colors duration-state-change cursor-pointer"
        >
          <Icon name="add" className="text-[18px]" />
          <span className="font-body text-label-md whitespace-nowrap">Add match</span>
        </button>
      </section>

      {/* LIST VIEW */}
      {viewMode === 'list' ? (
        <section
          aria-label="Match schedule list"
          className="bg-surface border border-outline-variant rounded overflow-x-auto shadow-sm"
        >
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-subtle border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-4 py-3 text-on-surface-variant">
                  <span className="font-body text-label-md">Match</span>
                </th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant">
                  <span className="font-body text-label-md">Stage</span>
                </th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant">
                  <span className="font-body text-label-md">Fixture</span>
                </th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant">
                  <span className="font-body text-label-md">Date &amp; Time</span>
                </th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant">
                  <span className="font-body text-label-md">Ground</span>
                </th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant">
                  <span className="font-body text-label-md">Umpires &amp; Scorer</span>
                </th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant">
                  <span className="font-body text-label-md">Status</span>
                </th>
                <th scope="col" className="px-4 py-3 text-right text-on-surface-variant">
                  <span className="font-body text-label-md">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {tournamentFixtures.map((fx) => {
                const reasons = conflictAnalysis.rowReasons[fx.id] ?? [];
                const hasConflict = reasons.length > 0;
                const isSwapSource = swapSourceId === fx.id;

                return (
                  <tr
                    key={fx.id}
                    draggable
                    onDragStart={() => setDraggedId(fx.id)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleRowDrop(fx.id)}
                    className={`transition-colors duration-state-change ${
                      isSwapSource
                        ? 'bg-primary-container/40'
                        : hasConflict
                          ? 'bg-amber-container/30 hover:bg-amber-container/50'
                          : 'hover:bg-surface-subtle'
                    }`}
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <Icon name="drag_indicator" className="text-[18px] text-on-surface-variant cursor-grab" />
                        <span className="font-mono text-mono-sm text-on-surface tabular-nums">{fx.matchCode}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`font-body text-body-sm ${
                          fx.status === 'Placeholder' ? 'text-primary font-semibold' : 'text-on-surface-variant'
                        }`}
                      >
                        {fx.stage}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-body text-title-md text-on-surface">{fx.title}</span>
                        {hasConflict && (
                          <span className="inline-flex items-center gap-1 text-on-amber-container">
                            <Icon name="warning" className="text-[14px]" />
                            <span className="font-body text-body-sm">{reasons[0]}</span>
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 tabular-nums">
                      <div className="flex flex-col">
                        <span className="font-body text-body-md text-on-surface">{fx.dateLabel}</span>
                        <span className="font-body text-body-sm text-on-surface-variant">{fx.timeSlot}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="font-body text-body-md text-on-surface">{fx.ground}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-col">
                        <span className="font-body text-body-sm text-on-surface">{fx.umpires}</span>
                        <span className="font-body text-body-sm text-on-surface-variant">Scorer: {fx.scorer}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      {fx.status === 'Cancelled' ? (
                        <span className="px-2.5 py-1 rounded-full bg-red-container text-on-red-container font-body text-label-sm">
                          Cancelled
                        </span>
                      ) : hasConflict ? (
                        <span className="px-2.5 py-1 rounded-full bg-amber-container text-on-amber-container font-body text-label-sm">
                          Conflict
                        </span>
                      ) : fx.status === 'Placeholder' ? (
                        <span className="px-2.5 py-1 rounded-full bg-surface-subtle text-on-surface-variant font-body text-label-sm">
                          Placeholder
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-body text-label-sm">
                          {fx.status}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setEditingFixture({ ...fx })}
                        className="px-2 py-1 rounded text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface cursor-pointer"
                      >
                        <span className="font-body text-label-sm">Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSwapClick(fx)}
                        className={`px-2 py-1 rounded cursor-pointer ${
                          isSwapSource
                            ? 'bg-primary text-on-primary'
                            : 'text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface'
                        }`}
                      >
                        <span className="font-body text-label-sm">{isSwapSource ? 'Selected' : 'Swap'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateFixture(fx.id, {
                            status: fx.status === 'Cancelled' ? 'Scheduled' : 'Cancelled',
                          })
                        }
                        className="px-2 py-1 rounded text-wicket-red hover:bg-red-container cursor-pointer"
                      >
                        <span className="font-body text-label-sm">
                          {fx.status === 'Cancelled' ? 'Restore' : 'Cancel'}
                        </span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      ) : (
        /* CALENDAR VIEW */
        <section
          aria-label="Match schedule calendar"
          className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch"
        >
          {calendarGroups.map(([date, list]) => {
            const stageTag = list.some((f) => f.stage.includes('Final'))
              ? ' (Final)'
              : list.some((f) => f.stage.includes('Semi-final'))
                ? ' (Semi-finals)'
                : '';
            return (
              <div key={date} className="bg-surface border border-outline-variant rounded p-4 flex flex-col gap-3">
                <span className="font-body text-label-lg text-on-surface tabular-nums">
                  {formatCalendarHeading(date)}
                  {stageTag}
                </span>
                {list.map((fx) => {
                  const hasConflict = (conflictAnalysis.rowReasons[fx.id] ?? []).length > 0;
                  const isFinal = fx.stage === 'Final';
                  return (
                    <button
                      key={fx.id}
                      type="button"
                      onClick={() => setEditingFixture({ ...fx })}
                      className={`text-left p-3 rounded border flex flex-col gap-1 cursor-pointer transition-colors duration-state-change ${
                        hasConflict
                          ? 'bg-amber-container border-amber-highlight text-on-amber-container'
                          : isFinal
                            ? 'bg-primary-container border-primary text-on-primary-container'
                            : 'bg-surface-subtle border-outline-variant text-on-surface hover:border-primary'
                      }`}
                    >
                      <span
                        className={`font-mono text-mono-sm tabular-nums ${
                          hasConflict
                            ? 'text-on-amber-container'
                            : isFinal
                              ? 'text-on-primary-container'
                              : 'text-primary'
                        }`}
                      >
                        {fx.matchCode} • {fx.timeSlot}
                        {hasConflict ? ' • Conflict' : ''}
                      </span>
                      <span className="font-body text-label-md">{fx.title}</span>
                      <span className="font-body text-body-sm opacity-80">{fx.ground}</span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </section>
      )}

      {/* Edit Match Side Drawer */}
      {editingFixture && (
        <div className="fixed inset-0 z-40 flex justify-end">
          <div className="fixed inset-0 bg-on-surface/35" onClick={() => setEditingFixture(null)} />
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-drawer-title"
            className="relative z-10 w-[380px] max-w-full bg-surface border-l border-outline-variant shadow-xl flex flex-col justify-between h-full"
          >
            <header className="px-6 py-4 border-b border-outline-variant flex items-center justify-between">
              <h2 id="edit-drawer-title" className="font-headline text-headline-md text-on-surface">
                Edit match {editingFixture.matchCode}
              </h2>
              <button
                type="button"
                onClick={() => setEditingFixture(null)}
                aria-label="Close drawer"
                className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle cursor-pointer"
              >
                <Icon name="close" />
              </button>
            </header>

            <form onSubmit={handleSaveDrawer} className="p-6 flex-1 flex flex-col gap-4 overflow-y-auto">
              <div className="p-3 rounded bg-surface-subtle border border-outline-variant">
                <span className="font-body text-label-md text-on-surface block">{editingFixture.title}</span>
                <span className="font-body text-body-sm text-on-surface-variant">{editingFixture.stage}</span>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="edit-date" className="font-body text-label-md text-on-surface">
                  Date
                </label>
                <input
                  id="edit-date"
                  type="date"
                  value={editingFixture.date}
                  onChange={(e) => setEditingFixture({ ...editingFixture, date: e.target.value })}
                  className="w-full px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="edit-time" className="font-body text-label-md text-on-surface">
                  Time
                </label>
                <input
                  id="edit-time"
                  type="time"
                  value={editingFixture.timeSlot.match(/\d{2}:\d{2}/)?.[0] ?? '14:30'}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (!val) return;
                    setEditingFixture({ ...editingFixture, timeSlot: `${val} IST` });
                  }}
                  className="w-full px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
                {scheduleConfig.timeSlots.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {scheduleConfig.timeSlots.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setEditingFixture({ ...editingFixture, timeSlot: slot })}
                        className={`px-2.5 py-1 rounded text-label-sm font-body cursor-pointer border ${
                          editingFixture.timeSlot === slot
                            ? 'bg-primary text-on-primary border-primary'
                            : 'bg-surface-subtle text-on-surface-variant border-outline-variant hover:text-on-surface'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="edit-ground" className="font-body text-label-md text-on-surface">
                  Ground
                </label>
                <input
                  id="edit-ground"
                  type="text"
                  list="edit-ground-options"
                  value={editingFixture.ground}
                  onChange={(e) => setEditingFixture({ ...editingFixture, ground: e.target.value })}
                  placeholder="Enter ground name"
                  className="w-full px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
                <datalist id="edit-ground-options">
                  {Array.from(new Set([...grounds.map((g) => g.name), 'Central Oval', 'Civic Stadium'])).map((name) => (
                    <option key={name} value={name} />
                  ))}
                </datalist>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="edit-umpires" className="font-body text-label-md text-on-surface">
                  Umpires
                </label>
                <input
                  id="edit-umpires"
                  type="text"
                  value={editingFixture.umpires}
                  onChange={(e) => setEditingFixture({ ...editingFixture, umpires: e.target.value })}
                  className="w-full px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="edit-scorer" className="font-body text-label-md text-on-surface">
                  Scorer
                </label>
                <input
                  id="edit-scorer"
                  type="text"
                  value={editingFixture.scorer}
                  onChange={(e) => setEditingFixture({ ...editingFixture, scorer: e.target.value })}
                  className="w-full px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              <footer className="pt-4 mt-auto border-t border-outline-variant flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingFixture(null)}
                  className="px-4 py-2 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle cursor-pointer"
                >
                  <span className="font-body text-label-md">Cancel</span>
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-hover cursor-pointer"
                >
                  <span className="font-body text-label-md">Save match</span>
                </button>
              </footer>
            </form>
          </aside>
        </div>
      )}

      {/* Regenerate Confirm Dialog */}
      {regenOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/40">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="regen-title"
            className="bg-surface border border-outline-variant rounded shadow-xl w-full max-w-md p-6 flex flex-col gap-4"
          >
            <h2 id="regen-title" className="font-body text-title-lg text-on-surface">
              Regenerate schedule?
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              This will overwrite manual slot edits and umpire assignments with a freshly generated conflict-free fixture
              list.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setRegenOpen(false)}
                className="px-4 py-2 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle cursor-pointer"
              >
                <span className="font-body text-label-md">Cancel</span>
              </button>
              <button
                type="button"
                onClick={handleRegenerateConfirm}
                className="px-4 py-2 rounded bg-wicket-red text-on-wicket-red hover:opacity-90 cursor-pointer"
              >
                <span className="font-body text-label-md">Regenerate</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Match Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/40">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-match-title"
            className="bg-surface border border-outline-variant rounded shadow-xl w-full max-w-md p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h2 id="add-match-title" className="font-headline text-headline-md text-on-surface">
                Add match fixture
              </h2>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle cursor-pointer"
              >
                <Icon name="close" />
              </button>
            </div>

            <form onSubmit={handleAddMatch} className="flex flex-col gap-3.5">
              <div className="flex flex-col gap-1">
                <label className="font-body text-label-md text-on-surface">Stage</label>
                <select
                  value={newStage}
                  onChange={(e) => setNewStage(e.target.value)}
                  className="px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface"
                >
                  <option>Group A</option>
                  <option>Group B</option>
                  <option>Qualifier</option>
                  <option>Eliminator</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-body text-label-md text-on-surface">Fixture title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Team A vs Team B"
                  list="team-pair-suggestions"
                  className="px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface"
                />
                <datalist id="team-pair-suggestions">
                  {teams.slice(0, 4).map((t1) =>
                    teams.slice(4, 8).map((t2) => (
                      <option key={`${t1.id}-${t2.id}`} value={`${t1.name} vs ${t2.name}`} />
                    )),
                  )}
                </datalist>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="font-body text-label-md text-on-surface">Date</label>
                  <input
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-body text-label-md text-on-surface">Time slot</label>
                  <select
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface"
                  >
                    {scheduleConfig.timeSlots.map((slot) => (
                      <option key={slot}>{slot}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-body text-label-md text-on-surface">Ground</label>
                <select
                  value={newGround}
                  onChange={(e) => setNewGround(e.target.value)}
                  className="px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface"
                >
                  {grounds.map((g) => (
                    <option key={g.id}>{g.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="px-4 py-2 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover cursor-pointer"
                >
                  Add match
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Shell>
  );
}
