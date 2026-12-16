import React, { useState } from 'react';
import { Shell } from '../../components/Shell';
import { Icon } from '../../components/Icon';
import { CreateTournamentModal } from '../../components/CreateTournamentModal';
import { useArena } from '../../context/ArenaContext';
import { Tournament, TournamentTab } from '../../types';

interface TournamentDetailPageProps {
  tournamentId: string;
  initialTab?: TournamentTab;
}

const COLOR_SWATCHES = [
  { label: 'Pitch Green', className: 'bg-primary text-on-primary', ring: 'bg-primary' },
  { label: 'Amber Gold', className: 'bg-amber-container text-on-amber-container', ring: 'bg-amber-highlight' },
  { label: 'Crimson Red', className: 'bg-red-container text-on-red-container', ring: 'bg-wicket-red' },
  { label: 'Deep Forest', className: 'bg-primary-container text-on-primary-container', ring: 'bg-primary-hover' },
  { label: 'Slate Navy', className: 'bg-on-surface text-surface', ring: 'bg-on-surface' },
];

export function TournamentDetailPage({ tournamentId, initialTab = 'overview' }: TournamentDetailPageProps) {
  const {
    tournaments,
    teams,
    players,
    fixtures,
    addTeam,
    updateTournament,
    navigate,
  } = useArena();

  const tournament = tournaments.find((t) => t.id === tournamentId) ?? tournaments[0];
  const [activeTab, setActiveTab] = useState<TournamentTab>(initialTab);
  const [editModalOpen, setEditModalOpen] = useState(false);

  // Add Team Side Drawer state (matches Premier_Cup_2027___Teams.html)
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [teamName, setTeamName] = useState('Valley Chargers');
  const [teamCode, setTeamCode] = useState('VLC');
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [homeGround, setHomeGround] = useState('Civic Stadium');
  const [managerContact, setManagerContact] = useState('Karan Malhotra • +91 98204 11290');
  const [groupAssignment, setGroupAssignment] = useState<'Group A' | 'Group B'>('Group A');
  const [csvMessage, setCsvMessage] = useState<string | null>(null);

  React.useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const tournamentTeams = teams.filter((t) => t.tournamentId === tournament.id);
  const displayTeams = tournamentTeams.length > 0 ? tournamentTeams : teams.slice(0, 6);
  const teamsCount = Math.min(tournament.maxTeams, displayTeams.length);
  const completeSquadsCount = displayTeams.filter((t) => t.statusOverride !== 'Incomplete').length;

  const stepsCompleted =
    (teamsCount >= tournament.maxTeams ? 1 : 0) +
    (completeSquadsCount >= tournament.maxTeams ? 1 : 0) +
    (tournament.scheduleGenerated ? 1 : 0) +
    (tournament.schedulePublished ? 1 : 0);

  const progressPct = Math.max(15, Math.round((stepsCompleted / 4) * 100));

  const handleSaveTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamName.trim()) return;
    addTeam({
      name: teamName.trim(),
      code: (teamCode.trim() || teamName.slice(0, 3)).toUpperCase(),
      colorClass: COLOR_SWATCHES[selectedColorIdx].className,
      tournamentId: tournament.id,
      homeGround,
      managerContact,
      group: groupAssignment,
      squadMax: 15,
      squadTarget: 11,
      statusOverride: 'Incomplete',
    });
    setDrawerOpen(false);
    setTeamName('');
    setTeamCode('');
  };

  const handleCsvImport = () => {
    addTeam({
      name: 'Westside Warriors',
      code: 'WSW',
      colorClass: 'bg-primary-container text-on-primary-container',
      tournamentId: tournament.id,
      homeGround: 'Central Oval',
      managerContact: 'Sameer Desai • +91 98209 44102',
      group: 'Group B',
      squadMax: 15,
      squadTarget: 15,
      statusOverride: 'Complete',
    });
    setCsvMessage('Imported "Westside Warriors (WSW)" from sample CSV.');
  };

  const detailTabs: { id: TournamentTab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'teams', label: 'Teams' },
    { id: 'schedule', label: 'Schedule' },
    { id: 'points', label: 'Points Table' },
    { id: 'stats', label: 'Stats' },
    { id: 'settings', label: 'Settings' },
  ];

  return (
    <Shell activeNav="tournaments" tournamentLabelOverride={tournament.name}>
      {/* Contextual Back Link */}
      <div>
        <button
          type="button"
          onClick={() => navigate({ page: 'tournaments' })}
          className="inline-flex items-center gap-1.5 text-on-surface-variant hover:text-on-surface transition-colors duration-state-change cursor-pointer"
        >
          <Icon name="arrow_back" className="text-[18px]" />
          <span className="font-body text-label-md">Back to Tournaments</span>
        </button>
      </div>

      {/* Tournament Header Card */}
      <section className="bg-surface border border-outline-variant rounded p-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
            <Icon name={tournament.icon} className="text-[30px]" />
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-headline text-headline-lg text-on-surface">{tournament.name}</h1>
              <span
                role="status"
                className={`inline-flex items-center px-2.5 py-1 rounded-full ${
                  tournament.status === 'live'
                    ? 'bg-wicket-red text-on-wicket-red'
                    : tournament.status === 'completed'
                      ? 'bg-primary-container text-on-primary-container'
                      : 'bg-amber-container text-on-amber-container'
                }`}
              >
                <span className="font-body text-label-sm capitalize">{tournament.status}</span>
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-on-surface-variant">
              <span className="inline-flex items-center gap-1.5">
                <Icon name="date_range" className="text-[16px]" />
                <span className="font-body text-body-md tabular-nums">{tournament.dateRange}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Icon name="sports_cricket" className="text-[16px]" />
                <span className="font-body text-body-md">{tournament.format}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setEditModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle transition-colors duration-state-change cursor-pointer"
          >
            <Icon name="edit" className="text-[18px]" />
            <span className="font-body text-label-md">Edit details</span>
          </button>
        </div>
      </section>

      {/* Detail Navigation Tabs */}
      <section aria-label="Tournament sections" className="border-b border-outline-variant">
        <div role="tablist" aria-label="Tournament detail tabs" className="flex flex-wrap items-center gap-6">
          {detailTabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`pb-3 border-b-2 transition-colors duration-state-change cursor-pointer whitespace-nowrap ${
                  active
                    ? 'border-primary text-primary'
                    : 'border-transparent text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span className="font-body text-label-lg">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <>
          <section
            aria-labelledby="setup-checklist-heading"
            className="bg-surface border border-outline-variant rounded p-6 flex flex-col gap-5 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <h2 id="setup-checklist-heading" className="font-headline text-headline-md text-on-surface">
                  Setup checklist
                </h2>
                <p className="font-body text-body-md text-on-surface-variant">
                  Complete all pre-tournament steps before opening match-day scoring.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-body text-label-md text-on-surface-variant tabular-nums">
                  {stepsCompleted} of 4 steps complete
                </span>
                <div className="w-28 h-2 rounded-full bg-surface-subtle overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      stepsCompleted === 4 ? 'bg-primary' : 'bg-amber-highlight'
                    }`}
                    style={{ width: `${stepsCompleted === 0 ? 40 : progressPct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              {/* Step 1 */}
              <div className="border border-outline-variant rounded p-4 flex flex-wrap items-center justify-between gap-4 hover:bg-surface-subtle transition-colors duration-state-change">
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                      teamsCount >= tournament.maxTeams
                        ? 'bg-primary-container text-on-primary-container'
                        : 'bg-amber-container text-on-amber-container'
                    }`}
                  >
                    <Icon name="groups" />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-2.5">
                      <span className="font-body text-title-md text-on-surface">Teams added</span>
                      <span
                        className={`px-2 py-0.5 rounded-full tabular-nums ${
                          teamsCount >= tournament.maxTeams
                            ? 'bg-primary-container text-on-primary-container'
                            : 'bg-amber-container text-on-amber-container'
                        }`}
                      >
                        <span className="font-body text-label-sm">
                          {teamsCount} of {tournament.maxTeams}
                        </span>
                      </span>
                    </div>
                    <span className="font-body text-body-sm text-on-surface-variant">
                      {teamsCount >= tournament.maxTeams
                        ? `All ${tournament.maxTeams} participating teams confirmed.`
                        : `${tournament.maxTeams - teamsCount} more participating teams needed to lock the ${tournament.maxTeams}-team bracket.`}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('teams');
                    setDrawerOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover transition-colors duration-state-change cursor-pointer"
                >
                  <Icon name="add" className="text-[18px]" />
                  <span className="font-body text-label-md">Add teams</span>
                </button>
              </div>

              {/* Step 2 */}
              <div className="border border-outline-variant rounded p-4 flex flex-wrap items-center justify-between gap-4 hover:bg-surface-subtle transition-colors duration-state-change">
                <div className="flex items-center gap-3.5">
                  <div className="w-9 h-9 rounded-full bg-amber-container text-on-amber-container flex items-center justify-center shrink-0">
                    <Icon name="assignment_ind" />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-2.5">
                      <span className="font-body text-title-md text-on-surface">Squads complete</span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-container text-on-amber-container tabular-nums">
                        <span className="font-body text-label-sm">
                          {completeSquadsCount} of {tournament.maxTeams}
                        </span>
                      </span>
                    </div>
                    <span className="font-body text-body-sm text-on-surface-variant">
                      Teams need at least 11 verified players and a designated captain.
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('teams')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover transition-colors duration-state-change cursor-pointer"
                >
                  <span className="font-body text-label-md">Review squads</span>
                </button>
              </div>

              {/* Step 3 */}
              <div className="border border-outline-variant rounded p-4 flex flex-wrap items-center justify-between gap-4 hover:bg-surface-subtle transition-colors duration-state-change">
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                      tournament.scheduleGenerated
                        ? 'bg-primary-container text-on-primary-container'
                        : 'bg-surface-subtle text-on-surface-variant'
                    }`}
                  >
                    <Icon name="calendar_month" />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-2.5">
                      <span className="font-body text-title-md text-on-surface">Schedule generated</span>
                      <span
                        className={`px-2 py-0.5 rounded-full ${
                          tournament.scheduleGenerated
                            ? 'bg-primary-container text-on-primary-container'
                            : 'bg-surface-subtle text-on-surface-variant'
                        }`}
                      >
                        <span className="font-body text-label-sm">
                          {tournament.scheduleGenerated ? 'Generated' : 'Pending'}
                        </span>
                      </span>
                    </div>
                    <span className="font-body text-body-sm text-on-surface-variant">
                      Auto-generate round-robin fixtures and assign grounds once teams are ready.
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'schedule-config', tournamentId: tournament.id })}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle transition-colors duration-state-change cursor-pointer"
                >
                  <span className="font-body text-label-md">Generate schedule</span>
                </button>
              </div>

              {/* Step 4 */}
              <div className="border border-outline-variant rounded p-4 flex flex-wrap items-center justify-between gap-4 hover:bg-surface-subtle transition-colors duration-state-change">
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                      tournament.schedulePublished
                        ? 'bg-primary-container text-on-primary-container'
                        : 'bg-surface-subtle text-on-surface-variant'
                    }`}
                  >
                    <Icon name="publish" />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-2.5">
                      <span className="font-body text-title-md text-on-surface">Schedule published</span>
                      <span
                        className={`px-2 py-0.5 rounded-full ${
                          tournament.schedulePublished
                            ? 'bg-primary-container text-on-primary-container'
                            : 'bg-surface-subtle text-on-surface-variant'
                        }`}
                      >
                        <span className="font-body text-label-sm">
                          {tournament.schedulePublished ? 'Published' : 'Not published'}
                        </span>
                      </span>
                    </div>
                    <span className="font-body text-body-sm text-on-surface-variant">
                      Make fixtures visible to team captains, scorers, and fans on CricArena.
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'schedule-editor', tournamentId: tournament.id })}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle transition-colors duration-state-change cursor-pointer"
                >
                  <span className="font-body text-label-md">Publish schedule</span>
                </button>
              </div>
            </div>
          </section>

          {/* Bottom Summary Strip */}
          <section aria-label="Tournament configuration summary" className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            <article className="h-full bg-surface border border-outline-variant rounded p-5 flex flex-col gap-1.5 shadow-sm">
              <span className="font-body text-label-md text-on-surface-variant">Format &amp; points</span>
              <span className="font-body text-title-md text-on-surface">
                T20 · {tournament.oversPerSide} overs per side
              </span>
              <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                2 pts win · 1 pt tie/NR · NRR tiebreaker
              </span>
            </article>

            <article className="h-full bg-surface border border-outline-variant rounded p-5 flex flex-col gap-1.5 shadow-sm">
              <span className="font-body text-label-md text-on-surface-variant">Assigned grounds</span>
              <span className="font-body text-title-md text-on-surface tabular-nums">
                {tournament.grounds.length} venues
              </span>
              <span className="font-body text-body-sm text-on-surface-variant">{tournament.grounds.join(', ')}</span>
            </article>

            <article className="h-full bg-surface border border-outline-variant rounded p-5 flex flex-col gap-1.5 shadow-sm">
              <span className="font-body text-label-md text-on-surface-variant">Roster lock deadline</span>
              <span className="font-body text-title-md text-on-surface tabular-nums">
                {tournament.rosterDeadline}
              </span>
              <span className="font-body text-body-sm text-primary tabular-nums">
                Max {tournament.maxSquadSize} players per squad
              </span>
            </article>
          </section>
        </>
      )}

      {/* TAB 2: TEAMS */}
      {activeTab === 'teams' && (
        <>
          <section className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-col gap-0.5">
              <h2 className="font-headline text-headline-md text-on-surface">Participating teams</h2>
              <p className="font-body text-body-md text-on-surface-variant tabular-nums">
                {displayTeams.length} of {tournament.maxTeams} teams added · {completeSquadsCount} squads complete
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleCsvImport}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle transition-colors duration-state-change cursor-pointer"
              >
                <Icon name="upload_file" className="text-[18px]" />
                <span className="font-body text-label-md">Import from CSV</span>
              </button>
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-hover transition-colors duration-state-change shadow-sm cursor-pointer"
              >
                <Icon name="add" className="text-[18px]" />
                <span className="font-body text-label-md">Add team</span>
              </button>
            </div>
          </section>

          {csvMessage && (
            <div
              role="status"
              className="bg-primary-container border border-primary text-on-primary-container rounded p-3.5 flex items-center justify-between gap-3"
            >
              <span className="font-body text-body-md">{csvMessage}</span>
              <button type="button" onClick={() => setCsvMessage(null)} className="text-label-md underline cursor-pointer">
                Dismiss
              </button>
            </div>
          )}

          <section aria-label="Team cards" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
            {displayTeams.map((tm) => {
              const captainName = tm.managerContact.split('•')[0]?.trim() || 'Team Captain';
              const actualPlayersCount = players.filter((p) => p.teamId === tm.id).length;
              const squadCount = tm.squadTarget ?? actualPlayersCount;
              const isComplete = tm.statusOverride !== 'Incomplete' && squadCount >= 14;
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
                        <h3 className="font-body text-title-lg text-on-surface">{tm.name}</h3>
                        <span className="font-mono text-mono-sm text-on-surface-variant">{tm.code}</span>
                      </div>
                    </div>
                    <span
                      role="status"
                      className={`inline-flex items-center px-2.5 py-1 rounded-full shrink-0 ${
                        isComplete
                          ? 'bg-primary-container text-on-primary-container'
                          : 'bg-amber-container text-on-amber-container'
                      }`}
                    >
                      <span className="font-body text-label-sm">{isComplete ? 'Complete' : 'Incomplete'}</span>
                    </span>
                  </div>

                  <div className="flex flex-col gap-2 pt-2 border-t border-outline-variant">
                    <div className="flex items-center justify-between">
                      <span className="font-body text-body-sm text-on-surface-variant">Captain</span>
                      <span className="font-body text-label-md text-on-surface">{captainName}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-body text-body-sm text-on-surface-variant">Squad</span>
                      <span
                        className={`font-body text-label-md tabular-nums ${
                          isComplete ? 'text-on-surface' : 'text-on-amber-container'
                        }`}
                      >
                        {squadCount} of {tm.squadMax}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        </>
      )}

      {/* TAB 3: SCHEDULE */}
      {activeTab === 'schedule' && (
        <section className="bg-surface border border-outline-variant rounded p-6 flex flex-col gap-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-headline-md text-on-surface">Tournament fixtures</h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Configure rounds, manage ground slots, or edit individual match dates and officials.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate({ page: 'schedule-config', tournamentId: tournament.id })}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle cursor-pointer"
              >
                <Icon name="tune" className="text-[18px]" />
                <span className="font-body text-label-md">Schedule Configuration</span>
              </button>
              <button
                type="button"
                onClick={() => navigate({ page: 'schedule-editor', tournamentId: tournament.id })}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover cursor-pointer"
              >
                <Icon name="edit_calendar" className="text-[18px]" />
                <span className="font-body text-label-md">Open Schedule Editor</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto border border-outline-variant rounded">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-subtle border-b border-outline-variant">
                <tr>
                  <th className="px-4 py-3 font-body text-label-md text-on-surface-variant">Match</th>
                  <th className="px-4 py-3 font-body text-label-md text-on-surface-variant">Stage</th>
                  <th className="px-4 py-3 font-body text-label-md text-on-surface-variant">Fixture</th>
                  <th className="px-4 py-3 font-body text-label-md text-on-surface-variant">Date &amp; Time</th>
                  <th className="px-4 py-3 font-body text-label-md text-on-surface-variant">Ground</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {fixtures.map((fx) => (
                  <tr key={fx.id} className="hover:bg-surface-subtle">
                    <td className="px-4 py-3 font-mono text-mono-sm text-on-surface">{fx.matchCode}</td>
                    <td className="px-4 py-3 font-body text-body-sm text-on-surface-variant">{fx.stage}</td>
                    <td className="px-4 py-3 font-body text-title-md text-on-surface">{fx.title}</td>
                    <td className="px-4 py-3 font-body text-body-sm text-on-surface tabular-nums">
                      {fx.dateLabel} · {fx.timeSlot}
                    </td>
                    <td className="px-4 py-3 font-body text-body-md text-on-surface">{fx.ground}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 4: POINTS TABLE */}
      {activeTab === 'points' && (
        <section className="bg-surface border border-outline-variant rounded overflow-hidden shadow-sm">
          <header className="px-5 py-4 border-b border-outline-variant flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-on-surface">Standings &amp; Net Run Rate</h2>
            <span className="font-body text-body-sm text-on-surface-variant">Top 2 per group qualify for Semi-finals</span>
          </header>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse tabular-nums">
              <thead className="bg-surface-subtle border-b border-outline-variant">
                <tr>
                  <th className="px-5 py-3 font-body text-label-md text-on-surface-variant">#</th>
                  <th className="px-5 py-3 font-body text-label-md text-on-surface-variant">Team</th>
                  <th className="px-4 py-3 text-right font-body text-label-md text-on-surface-variant">M</th>
                  <th className="px-4 py-3 text-right font-body text-label-md text-on-surface-variant">W</th>
                  <th className="px-4 py-3 text-right font-body text-label-md text-on-surface-variant">L</th>
                  <th className="px-4 py-3 text-right font-body text-label-md text-on-surface-variant">Pts</th>
                  <th className="px-5 py-3 text-right font-body text-label-md text-on-surface-variant">NRR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {displayTeams.map((tm, idx) => {
                  const m = idx < 4 ? 3 : 2;
                  const w = Math.max(0, 3 - Math.floor(idx / 2));
                  const l = Math.max(0, m - w);
                  const nrr = (1.42 - idx * 0.44).toFixed(3);
                  return (
                    <tr key={tm.id} className="hover:bg-surface-subtle">
                      <td className="px-5 py-3.5 font-mono text-mono-sm text-on-surface-variant">{idx + 1}</td>
                      <td className="px-5 py-3.5 font-body text-title-md text-on-surface">
                        {tm.name} <span className="font-mono text-mono-sm text-on-surface-variant">({tm.code})</span>
                      </td>
                      <td className="px-4 py-3.5 text-right font-body text-body-md">{m}</td>
                      <td className="px-4 py-3.5 text-right font-body text-body-md">{w}</td>
                      <td className="px-4 py-3.5 text-right font-body text-body-md">{l}</td>
                      <td className="px-4 py-3.5 text-right font-body text-title-md text-primary">{w * 2}</td>
                      <td className="px-5 py-3.5 text-right font-mono text-mono-sm">
                        {Number(nrr) >= 0 ? `+${nrr}` : nrr}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 5: STATS */}
      {activeTab === 'stats' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <article className="bg-surface border border-outline-variant rounded overflow-hidden shadow-sm">
            <header className="px-5 py-3.5 bg-surface-subtle border-b border-outline-variant flex items-center justify-between">
              <span className="font-body text-title-md text-on-surface">Leading Run Scorers</span>
              <span className="font-body text-label-sm text-on-amber-container">Runs</span>
            </header>
            <div className="divide-y divide-outline-variant tabular-nums">
              {[
                { name: 'Aditya Verma', team: 'Eastgate Falcons', stat: '248' },
                { name: 'Rohan Kulkarni', team: 'Royal Strikers', stat: '214' },
                { name: 'Siddharth Menon', team: 'Riverside Royals', stat: '196' },
              ].map((row) => (
                <div key={row.name} className="px-5 py-3.5 flex items-center justify-between">
                  <div>
                    <div className="font-body text-title-md text-on-surface">{row.name}</div>
                    <div className="font-body text-body-sm text-on-surface-variant">{row.team}</div>
                  </div>
                  <span className="font-headline text-headline-md text-primary">{row.stat}</span>
                </div>
              ))}
            </div>
          </article>

          <article className="bg-surface border border-outline-variant rounded overflow-hidden shadow-sm">
            <header className="px-5 py-3.5 bg-surface-subtle border-b border-outline-variant flex items-center justify-between">
              <span className="font-body text-title-md text-on-surface">Leading Wicket Takers</span>
              <span className="font-body text-label-sm text-wicket-red">Wickets</span>
            </header>
            <div className="divide-y divide-outline-variant tabular-nums">
              {[
                { name: 'Varun Choudhary', team: 'Royal Strikers', stat: '11' },
                { name: 'Pranav Kulkarni', team: 'Eastgate Falcons', stat: '9' },
                { name: 'Raghavendra Nair', team: 'Valley Chargers', stat: '8' },
              ].map((row) => (
                <div key={row.name} className="px-5 py-3.5 flex items-center justify-between">
                  <div>
                    <div className="font-body text-title-md text-on-surface">{row.name}</div>
                    <div className="font-body text-body-sm text-on-surface-variant">{row.team}</div>
                  </div>
                  <span className="font-headline text-headline-md text-wicket-red">{row.stat}</span>
                </div>
              ))}
            </div>
          </article>
        </section>
      )}

      {/* TAB 6: SETTINGS */}
      {activeTab === 'settings' && (
        <section className="bg-surface border border-outline-variant rounded p-6 flex flex-col gap-4 shadow-sm max-w-2xl">
          <h2 className="font-headline text-headline-md text-on-surface">Tournament settings</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="font-body text-label-md text-on-surface">Status</label>
              <select
                value={tournament.status}
                onChange={(e) => updateTournament(tournament.id, { status: e.target.value as Tournament['status'] })}
                className="w-full px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface"
              >
                <option value="draft">Draft</option>
                <option value="upcoming">Upcoming</option>
                <option value="live">Live</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="font-body text-label-md text-on-surface">Max squad size</label>
              <input
                type="number"
                value={tournament.maxSquadSize}
                onChange={(e) => updateTournament(tournament.id, { maxSquadSize: Number(e.target.value) || 15 })}
                className="w-full px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface tabular-nums"
              />
            </div>
          </div>
        </section>
      )}

      {/* Add Team Side Drawer */}
      {drawerOpen && (
        <>
          <div className="fixed inset-0 z-30 bg-on-surface/20" onClick={() => setDrawerOpen(false)} />
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-title"
            className="fixed top-0 right-0 bottom-0 z-40 w-[400px] max-w-full bg-surface border-l border-outline-variant shadow-xl flex flex-col justify-between"
          >
            <header className="px-6 py-4 border-b border-outline-variant flex items-center justify-between">
              <div className="flex flex-col">
                <h2 id="drawer-title" className="font-headline text-headline-md text-on-surface">
                  Add team
                </h2>
                <span className="font-body text-body-sm text-on-surface-variant">{tournament.name}</span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close drawer"
                className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle cursor-pointer"
              >
                <Icon name="close" />
              </button>
            </header>

            <form id="add-team-form" onSubmit={handleSaveTeam} className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2 flex flex-col gap-1.5">
                  <label htmlFor="team-name" className="font-body text-label-md text-on-surface">
                    Team name
                  </label>
                  <input
                    id="team-name"
                    type="text"
                    required
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    placeholder="e.g. Valley Chargers"
                    className="w-full px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div className="col-span-1 flex flex-col gap-1.5">
                  <label htmlFor="team-code" className="font-body text-label-md text-on-surface">
                    Short code
                  </label>
                  <input
                    id="team-code"
                    type="text"
                    maxLength={4}
                    value={teamCode}
                    onChange={(e) => setTeamCode(e.target.value.toUpperCase())}
                    placeholder="VLC"
                    className="w-full px-3 py-2 rounded border border-outline-variant bg-surface text-mono-md font-mono text-on-surface uppercase focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>

              {/* Logo Upload */}
              <div className="flex flex-col gap-1.5">
                <span className="font-body text-label-md text-on-surface">Team logo</span>
                <div className="border border-dashed border-outline-variant rounded p-3.5 bg-surface-subtle flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${COLOR_SWATCHES[selectedColorIdx].className}`}
                    >
                      <span className="font-body text-label-md">
                        {(teamName || 'VC')
                          .split(' ')
                          .slice(0, 2)
                          .map((w) => w[0]?.toUpperCase())
                          .join('')}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-body text-label-md text-on-surface">Upload crest or badge</span>
                      <span className="font-body text-body-sm text-on-surface-variant">PNG, SVG up to 2 MB</span>
                    </div>
                  </div>
                  <label className="px-3 py-1.5 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle cursor-pointer">
                    <span className="font-body text-label-sm">Browse</span>
                    <input type="file" accept="image/*" className="sr-only" />
                  </label>
                </div>
              </div>

              {/* Team Colour */}
              <div className="flex flex-col gap-1.5">
                <span className="font-body text-label-md text-on-surface">Team colour</span>
                <div className="flex items-center gap-2.5">
                  {COLOR_SWATCHES.map((sw, idx) => (
                    <button
                      key={sw.label}
                      type="button"
                      aria-label={sw.label}
                      aria-pressed={selectedColorIdx === idx}
                      onClick={() => setSelectedColorIdx(idx)}
                      className={`w-8 h-8 rounded-full cursor-pointer ${sw.ring} ${
                        selectedColorIdx === idx ? 'ring-2 ring-offset-2 ring-primary' : ''
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Home Ground */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="home-ground" className="font-body text-label-md text-on-surface">
                  Home ground
                </label>
                <select
                  id="home-ground"
                  value={homeGround}
                  onChange={(e) => setHomeGround(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  <option>Civic Stadium</option>
                  <option>Central Oval</option>
                  <option>Harbor Ground</option>
                  <option>University Oval</option>
                </select>
              </div>

              {/* Manager Contact */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="manager-contact" className="font-body text-label-md text-on-surface">
                  Manager contact
                </label>
                <input
                  id="manager-contact"
                  type="text"
                  value={managerContact}
                  onChange={(e) => setManagerContact(e.target.value)}
                  placeholder="Name, phone, or email"
                  className="w-full px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              {/* Group Assignment */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="group-assignment" className="font-body text-label-md text-on-surface">
                  Group assignment
                </label>
                <select
                  id="group-assignment"
                  value={groupAssignment}
                  onChange={(e) => setGroupAssignment(e.target.value as 'Group A' | 'Group B')}
                  className="w-full px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  <option value="Group A">Group A</option>
                  <option value="Group B">Group B</option>
                </select>
              </div>
            </form>

            <footer className="px-6 py-4 border-t border-outline-variant flex items-center justify-end gap-3 bg-surface">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="px-4 py-2 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle cursor-pointer"
              >
                <span className="font-body text-label-md">Cancel</span>
              </button>
              <button
                type="submit"
                form="add-team-form"
                className="px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-hover cursor-pointer"
              >
                <span className="font-body text-label-lg">Save team</span>
              </button>
            </footer>
          </aside>
        </>
      )}

      <CreateTournamentModal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        editingTournament={tournament}
      />
    </Shell>
  );
}
