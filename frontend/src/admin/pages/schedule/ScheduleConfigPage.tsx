import React, { useMemo, useState } from 'react';
import { Shell } from '../../components/Shell';
import { Icon } from '../../components/Icon';
import { useArena } from '../../context/ArenaContext';
import { GroupingMode, KnockoutStageOption, ScheduledFixture, Team } from '../../types';

interface ScheduleConfigPageProps {
  tournamentId: string;
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const PROMPT_EXAMPLES = [
  'Every team plays once, top 2 qualify for Final',
  'Every team plays twice, then Semi-finals & Final',
  '2 groups, play once, Quarter-finals, Semi-finals & Final',
  'No groups, play once, league only',
];

function parseFormatPrompt(raw: string): {
  groupingMode?: GroupingMode;
  roundsPerPair?: 1 | 2;
  knockoutStage?: KnockoutStageOption;
} {
  const text = raw.toLowerCase();
  const result: {
    groupingMode?: GroupingMode;
    roundsPerPair?: 1 | 2;
    knockoutStage?: KnockoutStageOption;
  } = {};

  if (/\b(no\s+group|without\s+group|single\s+table|all\s+teams\s+play|every\s+team)\b/.test(text) && !/\b(2|two)\s+groups?\b/.test(text)) {
    result.groupingMode = 'none';
  } else if (/\b(2|two)\s+groups?\b|\bgroup\s*a\b|\bwith\s+groups?\b|\bgroups\b/.test(text)) {
    result.groupingMode = 'two-groups';
  }

  if (/\b(twice|two\s+times|2\s+times|double|home\s*(?:&|and)\s*away)\b/.test(text)) {
    result.roundsPerPair = 2;
  } else if (/\b(once|one\s+time|1\s+time|single\s+round)\b/.test(text)) {
    result.roundsPerPair = 1;
  }

  if (/\b(no\s+knockout|league\s+only|no\s+final|without\s+knockout)\b/.test(text)) {
    result.knockoutStage = 'none';
  } else if (/\b(quarter\s*-?\s*finals?|qf)\b/.test(text)) {
    result.knockoutStage = 'quarterfinals';
  } else if (/\b(only\s+final|direct\s+final|top\s*2|two\s+teams?\s+(?:will\s+)?qualify|2\s+teams?\s+(?:will\s+)?qualify|no\s+semi)\b/.test(text)) {
    result.knockoutStage = 'final-only';
  } else if (/\b(semi\s*-?\s*finals?|sf|top\s*4)\b/.test(text)) {
    result.knockoutStage = 'semifinals';
  }

  return result;
}

function formatShortDate(iso: string): string {
  if (!iso) return 'TBD';
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
}

function getValidMatchDates(startDate: string, endDate: string, allowedDays: string[]): string[] {
  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
    return startDate ? [startDate] : [];
  }
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dates: string[] = [];
  const cursor = new Date(start);
  let guard = 0;
  while (cursor <= end && guard < 180) {
    const dayLabel = dayNames[cursor.getDay()];
    if (allowedDays.length === 0 || allowedDays.includes(dayLabel)) {
      const y = cursor.getFullYear();
      const m = String(cursor.getMonth() + 1).padStart(2, '0');
      const d = String(cursor.getDate()).padStart(2, '0');
      dates.push(`${y}-${m}-${d}`);
    }
    cursor.setDate(cursor.getDate() + 1);
    guard++;
  }
  return dates.length > 0 ? dates : [startDate];
}

export function ScheduleConfigPage({ tournamentId }: ScheduleConfigPageProps) {
  const {
    tournaments,
    teams,
    grounds,
    scheduleConfig,
    setScheduleConfig,
    updateGround,
    updateTeam,
    updateTournament,
    fixtures,
    setFixtures,
    navigate,
  } = useArena();

  const tournament = tournaments.find((t) => t.id === tournamentId) ?? tournaments[0];
  const [newSlot, setNewSlot] = useState('');
  const [showSlotInput, setShowSlotInput] = useState(false);
  const [shortageDemo, setShortageDemo] = useState(false);
  const [draggedTeamId, setDraggedTeamId] = useState<string | null>(null);
  const [promptInput, setPromptInput] = useState(scheduleConfig.formatPrompt ?? '');
  const [promptAppliedNote, setPromptAppliedNote] = useState<string | null>(null);

  const groupingMode: GroupingMode = scheduleConfig.groupingMode ?? 'none';
  const roundsPerPair: 1 | 2 = scheduleConfig.roundsPerPair ?? 1;
  const knockoutStage: KnockoutStageOption = scheduleConfig.knockoutStage ?? 'semifinals';
  const quarterfinalDate = scheduleConfig.quarterfinalDate ?? scheduleConfig.semifinalDate;

  const tournamentTeams = useMemo(
    () => teams.filter((t) => t.tournamentId === tournament.id),
    [teams, tournament.id],
  );

  const groupA = tournamentTeams.filter((t) => t.group === 'Group A');
  const groupB = tournamentTeams.filter((t) => t.group === 'Group B');

  const leagueMatchesCount =
    groupingMode === 'none'
      ? Math.floor((tournamentTeams.length * (tournamentTeams.length - 1)) / 2) * roundsPerPair
      : (Math.floor((groupA.length * (groupA.length - 1)) / 2) +
          Math.floor((groupB.length * (groupB.length - 1)) / 2)) *
        roundsPerPair;

  const hasQuarterfinals = knockoutStage === 'quarterfinals' && tournamentTeams.length >= 8;
  const hasSemifinals =
    (knockoutStage === 'semifinals' || knockoutStage === 'quarterfinals') && tournamentTeams.length >= 4;
  const hasFinal = knockoutStage !== 'none' && tournamentTeams.length >= 2;
  const knockoutCount = (hasQuarterfinals ? 4 : 0) + (hasSemifinals ? 2 : 0) + (hasFinal ? 1 : 0);
  const totalMatches = leagueMatchesCount + knockoutCount;

  const validMatchDates = useMemo(
    () => getValidMatchDates(scheduleConfig.startDate, scheduleConfig.endDate, scheduleConfig.allowedDays),
    [scheduleConfig.startDate, scheduleConfig.endDate, scheduleConfig.allowedDays],
  );

  const computedSlots = validMatchDates.length * scheduleConfig.matchesPerDay;
  const availableSlots = shortageDemo ? Math.max(0, totalMatches - 3) : computedSlots;
  const slotDiff = availableSlots - totalMatches;

  const toggleWeekday = (day: string) => {
    setScheduleConfig((prev) => {
      const exists = prev.allowedDays.includes(day);
      const nextDays = exists
        ? prev.allowedDays.filter((d) => d !== day)
        : [...prev.allowedDays, day];
      return { ...prev, allowedDays: nextDays };
    });
    setShortageDemo(false);
  };

  const handleAddSlot = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newSlot.trim();
    if (!cleaned) return;
    if (!scheduleConfig.timeSlots.includes(cleaned)) {
      setScheduleConfig((prev) => ({ ...prev, timeSlots: [...prev.timeSlots, cleaned] }));
    }
    setNewSlot('');
    setShowSlotInput(false);
  };

  const handleRemoveSlot = (slot: string) => {
    setScheduleConfig((prev) => ({
      ...prev,
      timeSlots: prev.timeSlots.filter((s) => s !== slot),
    }));
  };

  const handleRandomDraw = () => {
    const shuffled = [...tournamentTeams].sort(() => Math.random() - 0.5);
    const half = Math.ceil(shuffled.length / 2);
    shuffled.forEach((team, idx) => {
      updateTeam(team.id, { group: idx < half ? 'Group A' : 'Group B' });
    });
    setScheduleConfig((prev) => ({ ...prev, drawMode: 'random' }));
  };

  const handleDropToGroup = (targetGroup: Team['group']) => {
    if (!draggedTeamId) return;
    updateTeam(draggedTeamId, { group: targetGroup });
    setDraggedTeamId(null);
  };

  const handleApplyPrompt = (textOverride?: string) => {
    const text = (textOverride ?? promptInput).trim();
    if (!text) return;
    if (textOverride) setPromptInput(text);
    const parsed = parseFormatPrompt(text);
    setScheduleConfig((prev) => {
      const nextGrouping = parsed.groupingMode ?? prev.groupingMode ?? 'none';
      const nextRounds = parsed.roundsPerPair ?? prev.roundsPerPair ?? 1;
      const nextKnockout = parsed.knockoutStage ?? prev.knockoutStage ?? 'semifinals';
      const groupLabel = nextGrouping === 'none' ? 'No groups (All-play-all)' : '2 groups (A & B)';
      const roundLabel = nextRounds === 2 ? 'Play twice' : 'Play once';
      const koLabel =
        nextKnockout === 'none'
          ? 'League only'
          : nextKnockout === 'final-only'
            ? 'Top 2 to Final'
            : nextKnockout === 'quarterfinals'
              ? 'QF + SF + Final'
              : 'Semi-finals + Final';
      setPromptAppliedNote(`Applied: ${groupLabel} • ${roundLabel} • ${koLabel}`);
      return {
        ...prev,
        groupingMode: nextGrouping,
        roundsPerPair: nextRounds,
        knockoutStage: nextKnockout,
        formatPrompt: text,
      };
    });
    setShortageDemo(false);
  };

  const handleGenerateSchedule = () => {
    if (tournamentTeams.length < 2) return;

    const enabledGrounds = grounds.filter((g) => g.enabled);
    const groundNames = enabledGrounds.length > 0 ? enabledGrounds.map((g) => g.name) : ['Central Oval'];
    const slots = scheduleConfig.timeSlots.length > 0 ? scheduleConfig.timeSlots : ['14:30 IST'];
    const perDay = Math.max(1, scheduleConfig.matchesPerDay);

    const generated: ScheduledFixture[] = [];
    let idx = 1;
    const pushLeagueMatch = (teamA: Team, teamB: Team, stageName: string) => {
      const mCode = `M-${String(idx).padStart(2, '0')}`;
      const dateIdx = Math.floor((idx - 1) / perDay) % validMatchDates.length;
      const matchDate = validMatchDates[dateIdx] ?? scheduleConfig.startDate;
      generated.push({
        id: `fx-${tournament.id}-${idx}`,
        matchCode: mCode,
        tournamentId: tournament.id,
        stage: stageName,
        teamAId: teamA.id,
        teamBId: teamB.id,
        title: `${teamA.name} vs ${teamB.name}`,
        date: matchDate,
        dateLabel: formatShortDate(matchDate),
        timeSlot: slots[(idx - 1) % slots.length],
        ground: groundNames[(idx - 1) % groundNames.length],
        umpires: 'R. Iyer, K. Das',
        scorer: 'A. Verma',
        status: 'Scheduled',
      });
      idx++;
    };

    const buildRoundRobin = (list: Team[], stageName: string) => {
      for (let round = 1; round <= roundsPerPair; round++) {
        for (let i = 0; i < list.length; i++) {
          for (let j = i + 1; j < list.length; j++) {
            const first = round === 1 ? list[i] : list[j];
            const second = round === 1 ? list[j] : list[i];
            pushLeagueMatch(first, second, stageName);
          }
        }
      }
    };

    if (groupingMode === 'none') {
      buildRoundRobin(tournamentTeams, 'League Stage');
    } else {
      buildRoundRobin(groupA, 'Group A');
      buildRoundRobin(groupB, 'Group B');
    }

    if (hasQuarterfinals) {
      const qfLabels =
        groupingMode === 'two-groups'
          ? ['A1 vs B4', 'B1 vs A4', 'A2 vs B3', 'B2 vs A3']
          : ['Rank 1 vs Rank 8', 'Rank 2 vs Rank 7', 'Rank 3 vs Rank 6', 'Rank 4 vs Rank 5'];
      qfLabels.forEach((title, qIdx) => {
        generated.push({
          id: `fx-${tournament.id}-qf${qIdx + 1}`,
          matchCode: `M-${String(idx).padStart(2, '0')}`,
          tournamentId: tournament.id,
          stage: `Quarter-final ${qIdx + 1}`,
          title,
          date: quarterfinalDate,
          dateLabel: formatShortDate(quarterfinalDate),
          timeSlot: slots[qIdx % slots.length],
          ground: groundNames[qIdx % groundNames.length],
          umpires: 'TBD',
          scorer: 'TBD',
          status: 'Placeholder',
        });
        idx++;
      });
    }

    if (hasSemifinals) {
      const sf1Title = hasQuarterfinals
        ? 'Winner QF1 vs Winner QF4'
        : groupingMode === 'two-groups'
          ? 'A1 vs B2'
          : 'Rank 1 vs Rank 4';
      const sf2Title = hasQuarterfinals
        ? 'Winner QF2 vs Winner QF3'
        : groupingMode === 'two-groups'
          ? 'B1 vs A2'
          : 'Rank 2 vs Rank 3';
      generated.push(
        {
          id: `fx-${tournament.id}-sf1`,
          matchCode: `M-${String(idx).padStart(2, '0')}`,
          tournamentId: tournament.id,
          stage: 'Semi-final 1',
          title: sf1Title,
          date: scheduleConfig.semifinalDate,
          dateLabel: formatShortDate(scheduleConfig.semifinalDate),
          timeSlot: slots[1] ?? slots[0],
          ground: groundNames[0],
          umpires: 'TBD',
          scorer: 'TBD',
          status: 'Placeholder',
        },
        {
          id: `fx-${tournament.id}-sf2`,
          matchCode: `M-${String(idx + 1).padStart(2, '0')}`,
          tournamentId: tournament.id,
          stage: 'Semi-final 2',
          title: sf2Title,
          date: scheduleConfig.semifinalDate,
          dateLabel: formatShortDate(scheduleConfig.semifinalDate),
          timeSlot: slots[2] ?? slots[0],
          ground: groundNames[0],
          umpires: 'TBD',
          scorer: 'TBD',
          status: 'Placeholder',
        },
      );
      idx += 2;
    }

    if (hasFinal) {
      const finalTitle = hasSemifinals
        ? 'Winner SF1 vs Winner SF2'
        : groupingMode === 'two-groups'
          ? 'Group A #1 vs Group B #1'
          : 'Top 1 vs Top 2';
      generated.push({
        id: `fx-${tournament.id}-fin`,
        matchCode: `M-${String(idx).padStart(2, '0')}`,
        tournamentId: tournament.id,
        stage: 'Final',
        title: finalTitle,
        date: scheduleConfig.finalDate,
        dateLabel: formatShortDate(scheduleConfig.finalDate),
        timeSlot: slots[2] ?? slots[0],
        ground: groundNames[0],
        umpires: 'TBD',
        scorer: 'TBD',
        status: 'Placeholder',
      });
    }

    setFixtures((prev) => [...prev.filter((f) => f.tournamentId !== tournament.id), ...generated]);

    updateTournament(tournament.id, {
      scheduleGenerated: true,
      totalMatches: generated.length,
    });
    navigate({ page: 'schedule-editor', tournamentId: tournament.id });
  };

  return (
    <Shell activeNav="tournaments" tournamentLabelOverride={tournament.name}>
      {/* Header */}
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() => navigate({ page: 'tournament-detail', tournamentId: tournament.id, tab: 'overview' })}
          className="inline-flex items-center gap-1.5 text-on-surface-variant hover:text-on-surface transition-colors duration-state-change w-fit cursor-pointer"
        >
          <Icon name="arrow_back" className="text-[18px]" />
          <span className="font-body text-label-md">Back to {tournament.name}</span>
        </button>
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">Schedule Configuration</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Configure match dates, time slots, ground availability, rest rules, and group draws.
          </p>
        </div>
      </div>

      {/* Two-Column Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side Form */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          {/* 0. Tournament Format & Prompt */}
          <section className="bg-surface border border-outline-variant rounded p-5 flex flex-col gap-4 shadow-sm">
            <div className="flex flex-col gap-1">
              <h2 className="font-body text-title-lg text-on-surface">Tournament format &amp; rules</h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Describe how you want teams to play (groups or all-play-all, once or twice, and knockouts) or pick options below.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleApplyPrompt();
                  }
                }}
                placeholder="e.g. No groups, every team plays twice, top 2 qualify for Final"
                className="flex-1 px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
              <button
                type="button"
                onClick={() => handleApplyPrompt()}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover transition-colors cursor-pointer shrink-0"
              >
                <Icon name="auto_fix_high" className="text-[16px]" />
                <span className="font-body text-label-md">Apply prompt</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {PROMPT_EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => handleApplyPrompt(ex)}
                  className="px-2.5 py-1 rounded-full border border-outline-variant bg-surface-subtle hover:border-primary text-body-sm font-body text-on-surface-variant hover:text-on-surface cursor-pointer transition-colors"
                >
                  {ex}
                </button>
              ))}
            </div>

            {promptAppliedNote && (
              <div className="px-3 py-2 rounded bg-primary-container border border-primary/30 text-on-primary-container font-body text-label-md">
                {promptAppliedNote}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-outline-variant">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="grouping-mode" className="font-body text-label-md text-on-surface">
                  Grouping
                </label>
                <select
                  id="grouping-mode"
                  value={groupingMode}
                  onChange={(e) => setScheduleConfig((p) => ({ ...p, groupingMode: e.target.value as GroupingMode }))}
                  className="w-full px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface focus:outline-none focus:border-primary"
                >
                  <option value="none">No groups (All-play-all)</option>
                  <option value="two-groups">2 Groups (Group A &amp; B)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="rounds-per-pair" className="font-body text-label-md text-on-surface">
                  Matches per pairing
                </label>
                <select
                  id="rounds-per-pair"
                  value={roundsPerPair}
                  onChange={(e) => setScheduleConfig((p) => ({ ...p, roundsPerPair: Number(e.target.value) === 2 ? 2 : 1 }))}
                  className="w-full px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface focus:outline-none focus:border-primary"
                >
                  <option value={1}>Play once (Single)</option>
                  <option value={2}>Play twice (Home &amp; Away)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="knockout-stage" className="font-body text-label-md text-on-surface">
                  Knockout stage
                </label>
                <select
                  id="knockout-stage"
                  value={knockoutStage}
                  onChange={(e) =>
                    setScheduleConfig((p) => ({ ...p, knockoutStage: e.target.value as KnockoutStageOption }))
                  }
                  className="w-full px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface focus:outline-none focus:border-primary"
                >
                  <option value="final-only">Top 2 to Final (No SF)</option>
                  <option value="semifinals">Semi-finals + Final</option>
                  <option value="quarterfinals">Quarter-finals + SF + Final</option>
                  <option value="none">No knockout (League only)</option>
                </select>
              </div>
            </div>
            {knockoutStage === 'quarterfinals' && tournamentTeams.length < 8 && (
              <p className="font-body text-body-sm text-amber-highlight">
                Quarter-finals require at least 8 teams (currently {tournamentTeams.length}). Semi-finals + Final will be used until 8 teams are added.
              </p>
            )}
          </section>

          {/* 1. Dates, Weekdays & Cadence */}
          <section className="bg-surface border border-outline-variant rounded p-5 flex flex-col gap-5 shadow-sm">
            <h2 className="font-body text-title-lg text-on-surface">Match dates &amp; time slots</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="start-date" className="font-body text-label-md text-on-surface">
                  Start date
                </label>
                <input
                  id="start-date"
                  type="date"
                  value={scheduleConfig.startDate}
                  onChange={(e) => setScheduleConfig((p) => ({ ...p, startDate: e.target.value }))}
                  className="w-full px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="end-date" className="font-body text-label-md text-on-surface">
                  End date
                </label>
                <input
                  id="end-date"
                  type="date"
                  value={scheduleConfig.endDate}
                  onChange={(e) => setScheduleConfig((p) => ({ ...p, endDate: e.target.value }))}
                  className="w-full px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>

            {/* Allowed Weekdays */}
            <div className="flex flex-col gap-2">
              <span className="font-body text-label-md text-on-surface">Allowed weekdays</span>
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Allowed weekdays">
                {WEEKDAYS.map((day) => {
                  const active = scheduleConfig.allowedDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleWeekday(day)}
                      className={`px-3 py-1.5 rounded border transition-colors duration-state-change cursor-pointer ${
                        active
                          ? 'border-primary bg-primary text-on-primary'
                          : 'border-outline-variant bg-surface text-on-surface-variant hover:bg-surface-subtle'
                      }`}
                    >
                      <span className="font-body text-label-md">{day}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Matches per day & Minimum rest days */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="matches-per-day" className="font-body text-label-md text-on-surface">
                  Matches per day
                </label>
                <input
                  id="matches-per-day"
                  type="number"
                  min={1}
                  max={6}
                  value={scheduleConfig.matchesPerDay}
                  onChange={(e) => {
                    const val = Math.max(1, Math.min(6, Number(e.target.value) || 1));
                    setScheduleConfig((p) => ({ ...p, matchesPerDay: val }));
                    setShortageDemo(false);
                  }}
                  className="w-full px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="min-rest-days" className="font-body text-label-md text-on-surface">
                  Minimum rest days per team
                </label>
                <input
                  id="min-rest-days"
                  type="number"
                  min={0}
                  max={7}
                  value={scheduleConfig.minRestDays}
                  onChange={(e) => {
                    const val = Math.max(0, Math.min(7, Number(e.target.value) || 0));
                    setScheduleConfig((p) => ({ ...p, minRestDays: val }));
                  }}
                  className="w-full px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>

            {/* Time Slots */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-body text-label-md text-on-surface">Time slots</span>
                <button
                  type="button"
                  onClick={() => setShowSlotInput((s) => !s)}
                  className="inline-flex items-center gap-1 text-primary hover:underline cursor-pointer"
                >
                  <Icon name="add" className="text-[16px]" />
                  <span className="font-body text-label-md">Add time slot</span>
                </button>
              </div>

              {showSlotInput && (
                <form onSubmit={handleAddSlot} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newSlot}
                    onChange={(e) => setNewSlot(e.target.value)}
                    placeholder="e.g. 20:00 IST"
                    className="px-3 py-1.5 rounded border border-outline-variant bg-surface text-body-sm font-mono text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded bg-primary text-on-primary font-body text-label-sm cursor-pointer"
                  >
                    Add
                  </button>
                </form>
              )}

              <div className="flex flex-wrap items-center gap-2">
                {scheduleConfig.timeSlots.map((slot) => (
                  <span
                    key={slot}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-surface-subtle border border-outline-variant tabular-nums"
                  >
                    <span className="font-mono text-mono-sm text-on-surface">{slot}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSlot(slot)}
                      aria-label={`Remove ${slot}`}
                      className="text-on-surface-variant hover:text-on-surface cursor-pointer"
                    >
                      <Icon name="close" className="text-[16px]" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* 2. Grounds with Availability */}
          <section className="bg-surface border border-outline-variant rounded p-5 flex flex-col gap-4 shadow-sm">
            <h2 className="font-body text-title-lg text-on-surface">Grounds &amp; availability</h2>
            <div className="flex flex-col gap-2.5">
              {grounds.map((g) => (
                <label
                  key={g.id}
                  className="flex items-center justify-between gap-4 p-3 rounded border border-outline-variant hover:bg-surface-subtle cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={g.enabled}
                      onChange={() => updateGround(g.id, { enabled: !g.enabled })}
                      className="w-4 h-4 rounded-sm border-outline-variant text-primary focus:ring-primary"
                    />
                    <span className="flex flex-col">
                      <span className="font-body text-title-md text-on-surface">{g.name}</span>
                      <span className="font-body text-body-sm text-on-surface-variant">{g.pitches}</span>
                    </span>
                  </span>
                  <span className={`px-2.5 py-1 rounded-full ${g.availabilityBadgeClass}`}>
                    <span className="font-body text-label-sm whitespace-nowrap">{g.availability}</span>
                  </span>
                </label>
              ))}
            </div>
          </section>

          {/* 3. Group Draw & Knockout Dates */}
          <section className="bg-surface border border-outline-variant rounded p-5 flex flex-col gap-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-body text-title-lg text-on-surface">
                {groupingMode === 'two-groups' ? 'Group draw & knockout dates' : 'Knockout dates'}
              </h2>
              {groupingMode === 'two-groups' && (
                <div
                  className="inline-flex items-center gap-1 p-1 rounded bg-surface-subtle border border-outline-variant"
                  role="tablist"
                  aria-label="Group draw mode"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={scheduleConfig.drawMode === 'random'}
                    onClick={handleRandomDraw}
                    className={`px-3 py-1 rounded-sm cursor-pointer transition-colors duration-state-change whitespace-nowrap ${
                      scheduleConfig.drawMode === 'random'
                        ? 'bg-primary text-on-primary'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <span className="font-body text-label-md">Random draw</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={scheduleConfig.drawMode === 'manual'}
                    onClick={() => setScheduleConfig((p) => ({ ...p, drawMode: 'manual' }))}
                    className={`px-3 py-1 rounded-sm cursor-pointer transition-colors duration-state-change whitespace-nowrap ${
                      scheduleConfig.drawMode === 'manual'
                        ? 'bg-primary text-on-primary'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <span className="font-body text-label-md">Manual drag &amp; drop</span>
                  </button>
                </div>
              )}
            </div>

            {groupingMode === 'none' ? (
              <p className="font-body text-body-md text-on-surface-variant">
                All {tournamentTeams.length} teams will compete in a single league table ({roundsPerPair === 2 ? 'each pair plays twice' : 'each pair plays once'}).
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Group A */}
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleDropToGroup('Group A')}
                  className="border border-outline-variant rounded p-3.5 bg-surface-subtle flex flex-col gap-2"
                >
                  <span className="font-body text-label-md text-on-surface tabular-nums">
                    Group A ({groupA.length} teams)
                  </span>
                  <div className="flex flex-col gap-1.5">
                    {groupA.map((tm) => (
                      <div
                        key={tm.id}
                        draggable
                        onDragStart={() => setDraggedTeamId(tm.id)}
                        className="bg-surface border border-outline-variant rounded px-3 py-2 flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing"
                      >
                        <span className="font-body text-body-md text-on-surface">{tm.name}</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => updateTeam(tm.id, { group: 'Group B' })}
                            title="Move to Group B"
                            className="text-on-surface-variant hover:text-primary cursor-pointer"
                          >
                            <Icon name="arrow_forward" className="text-[16px]" />
                          </button>
                          <Icon name="drag_indicator" className="text-[18px] text-on-surface-variant" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Group B */}
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleDropToGroup('Group B')}
                  className="border border-outline-variant rounded p-3.5 bg-surface-subtle flex flex-col gap-2"
                >
                  <span className="font-body text-label-md text-on-surface tabular-nums">
                    Group B ({groupB.length} teams)
                  </span>
                  <div className="flex flex-col gap-1.5">
                    {groupB.map((tm) => (
                      <div
                        key={tm.id}
                        draggable
                        onDragStart={() => setDraggedTeamId(tm.id)}
                        className="bg-surface border border-outline-variant rounded px-3 py-2 flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing"
                      >
                        <span className="font-body text-body-md text-on-surface">{tm.name}</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => updateTeam(tm.id, { group: 'Group A' })}
                            title="Move to Group A"
                            className="text-on-surface-variant hover:text-primary cursor-pointer"
                          >
                            <Icon name="arrow_back" className="text-[16px]" />
                          </button>
                          <Icon name="drag_indicator" className="text-[18px] text-on-surface-variant" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Knockout Dates */}
            {knockoutStage !== 'none' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-outline-variant">
                {knockoutStage === 'quarterfinals' && (
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="quarterfinal-date" className="font-body text-label-md text-on-surface">
                      Quarter-finals date
                    </label>
                    <input
                      id="quarterfinal-date"
                      type="date"
                      value={quarterfinalDate}
                      onChange={(e) => setScheduleConfig((p) => ({ ...p, quarterfinalDate: e.target.value }))}
                      className="w-full px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </div>
                )}
                {(knockoutStage === 'semifinals' || knockoutStage === 'quarterfinals') && (
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="semifinal-date" className="font-body text-label-md text-on-surface">
                      Semi-finals date
                    </label>
                    <input
                      id="semifinal-date"
                      type="date"
                      value={scheduleConfig.semifinalDate}
                      onChange={(e) => setScheduleConfig((p) => ({ ...p, semifinalDate: e.target.value }))}
                      className="w-full px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </div>
                )}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="final-date" className="font-body text-label-md text-on-surface">
                    Final date
                  </label>
                  <input
                    id="final-date"
                    type="date"
                    value={scheduleConfig.finalDate}
                    onChange={(e) => setScheduleConfig((p) => ({ ...p, finalDate: e.target.value }))}
                    className="w-full px-3 py-2 rounded border border-outline-variant bg-surface text-body-md font-body text-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Right Side Live Summary */}
        <aside className="lg:col-span-4 lg:sticky lg:top-20 flex flex-col gap-4">
          <div className="bg-surface border border-outline-variant rounded p-5 flex flex-col gap-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-on-surface">Live summary</h2>
              <button
                type="button"
                onClick={() => setShortageDemo((s) => !s)}
                className="text-label-sm font-body text-on-surface-variant hover:text-on-surface underline cursor-pointer"
              >
                {shortageDemo ? 'Reset fit' : 'Test shortage'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded bg-surface-subtle flex flex-col gap-1">
                <span className="font-body text-body-sm text-on-surface-variant">Total matches</span>
                <span className="font-headline text-headline-lg text-on-surface tabular-nums">{totalMatches}</span>
              </div>
              <div className="p-3.5 rounded bg-surface-subtle flex flex-col gap-1">
                <span className="font-body text-body-sm text-on-surface-variant">Available slots</span>
                <span className="font-headline text-headline-lg text-on-surface tabular-nums">{availableSlots}</span>
              </div>
            </div>

            {slotDiff >= 0 ? (
              <div
                role="status"
                className="bg-primary-container border border-primary text-on-primary-container rounded p-3.5 flex items-center gap-2.5"
              >
                <Icon name="check_circle" className="text-[20px] text-primary shrink-0" />
                <div className="flex flex-col">
                  <span className="font-body text-label-md text-on-primary-container">Schedule fits</span>
                  <span className="font-body text-body-sm text-on-primary-container tabular-nums">
                    {slotDiff} buffer {slotDiff === 1 ? 'slot' : 'slots'} available for rain reserve.
                  </span>
                </div>
              </div>
            ) : (
              <div
                role="alert"
                className="bg-red-container border border-wicket-red text-on-red-container rounded p-3.5 flex items-center gap-2.5"
              >
                <Icon name="error" className="text-[20px] text-wicket-red shrink-0" />
                <div className="flex flex-col">
                  <span className="font-body text-label-md text-on-red-container tabular-nums">
                    Not enough slots, add {Math.abs(slotDiff)} more
                  </span>
                  <span className="font-body text-body-sm text-on-red-container">
                    Enable another weekday or increase matches per day.
                  </span>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2 pt-2 border-t border-outline-variant tabular-nums">
              <div className="flex items-center justify-between">
                <span className="font-body text-body-md text-on-surface-variant">
                  {groupingMode === 'none'
                    ? `League stage (${tournamentTeams.length} teams, ${roundsPerPair === 2 ? '2x' : '1x'})`
                    : `Group stage (${groupA.length} + ${groupB.length} teams, ${roundsPerPair === 2 ? '2x' : '1x'})`}
                </span>
                <span className="font-body text-label-md text-on-surface">{leagueMatchesCount} matches</span>
              </div>
              {hasQuarterfinals && (
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-md text-on-surface-variant">Quarter-finals</span>
                  <span className="font-body text-label-md text-on-surface">4 matches</span>
                </div>
              )}
              {hasSemifinals && (
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-md text-on-surface-variant">Semi-finals</span>
                  <span className="font-body text-label-md text-on-surface">2 matches</span>
                </div>
              )}
              {hasFinal && (
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-md text-on-surface-variant">Final</span>
                  <span className="font-body text-label-md text-on-surface">1 match</span>
                </div>
              )}
              {knockoutStage === 'none' && (
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-md text-on-surface-variant">Knockout</span>
                  <span className="font-body text-label-md text-on-surface">None (League topper)</span>
                </div>
              )}
            </div>

            {tournamentTeams.length < 2 && (
              <div role="alert" className="bg-amber-container border border-amber-highlight rounded p-3 text-body-sm text-on-amber-container">
                Add at least 2 teams to {tournament.name} before generating a schedule.
              </div>
            )}

            <button
              type="button"
              disabled={tournamentTeams.length < 2}
              onClick={handleGenerateSchedule}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Icon name="auto_fix_high" />
              <span className="font-body text-label-lg whitespace-nowrap">Generate schedule</span>
            </button>
          </div>
        </aside>
      </div>
    </Shell>
  );
}
