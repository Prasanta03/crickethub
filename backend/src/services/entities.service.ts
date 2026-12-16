import { prisma } from '../config/prisma.js';

export async function upsertTournamentRecord(t: {
  id: string;
  name: string;
  format: string;
  oversPerSide: number;
  status: string;
  dateRange: string;
  startDate: string;
  endDate: string;
  maxTeams: number;
  matchesPlayed: number;
  totalMatches: number;
  icon: string;
  accentClass: string;
  grounds: string[];
  rosterDeadline: string;
  maxSquadSize: number;
  scheduleGenerated: boolean;
  schedulePublished: boolean;
}) {
  return prisma.tournament.upsert({
    where: { id: t.id },
    create: {
      id: t.id,
      name: t.name,
      format: t.format,
      oversPerSide: t.oversPerSide,
      status: t.status,
      dateRange: t.dateRange,
      startDate: t.startDate,
      endDate: t.endDate,
      maxTeams: t.maxTeams,
      matchesPlayed: t.matchesPlayed,
      totalMatches: t.totalMatches,
      icon: t.icon,
      accentClass: t.accentClass,
      groundsJson: JSON.stringify(t.grounds ?? []),
      rosterDeadline: t.rosterDeadline,
      maxSquadSize: t.maxSquadSize,
      scheduleGenerated: Boolean(t.scheduleGenerated),
      schedulePublished: Boolean(t.schedulePublished),
    },
    update: {
      name: t.name,
      format: t.format,
      oversPerSide: t.oversPerSide,
      status: t.status,
      dateRange: t.dateRange,
      startDate: t.startDate,
      endDate: t.endDate,
      maxTeams: t.maxTeams,
      matchesPlayed: t.matchesPlayed,
      totalMatches: t.totalMatches,
      icon: t.icon,
      accentClass: t.accentClass,
      groundsJson: JSON.stringify(t.grounds ?? []),
      rosterDeadline: t.rosterDeadline,
      maxSquadSize: t.maxSquadSize,
      scheduleGenerated: Boolean(t.scheduleGenerated),
      schedulePublished: Boolean(t.schedulePublished),
    },
  });
}

export async function deleteTournamentRecord(id: string) {
  await prisma.tournament.deleteMany({ where: { id } });
}

export async function upsertTeamRecord(tm: {
  id: string;
  name: string;
  code: string;
  colorClass: string;
  tournamentId: string;
  homeGround: string;
  managerContact: string;
  group: string;
  squadMax: number;
  squadTarget?: number;
  statusOverride?: string;
}) {
  return prisma.team.upsert({
    where: { id: tm.id },
    create: {
      id: tm.id,
      name: tm.name,
      code: tm.code,
      colorClass: tm.colorClass,
      tournamentId: tm.tournamentId,
      homeGround: tm.homeGround,
      managerContact: tm.managerContact,
      groupName: tm.group,
      squadMax: tm.squadMax,
      squadTarget: tm.squadTarget ?? null,
      statusOverride: tm.statusOverride ?? null,
    },
    update: {
      name: tm.name,
      code: tm.code,
      colorClass: tm.colorClass,
      tournamentId: tm.tournamentId,
      homeGround: tm.homeGround,
      managerContact: tm.managerContact,
      groupName: tm.group,
      squadMax: tm.squadMax,
      squadTarget: tm.squadTarget ?? null,
      statusOverride: tm.statusOverride ?? null,
    },
  });
}

export async function upsertPlayerRecord(p: {
  id: string;
  name: string;
  jersey: number;
  role: string;
  battingStyle: string;
  bowlingStyle: string;
  teamId: string;
  isCaptain?: boolean;
  isViceCaptain?: boolean;
  avatarUrl?: string;
  avg?: number;
}) {
  return prisma.player.upsert({
    where: { id: p.id },
    create: {
      id: p.id,
      name: p.name,
      jersey: p.jersey,
      role: p.role,
      battingStyle: p.battingStyle,
      bowlingStyle: p.bowlingStyle,
      teamId: p.teamId,
      isCaptain: Boolean(p.isCaptain),
      isViceCaptain: Boolean(p.isViceCaptain),
      avatarUrl: p.avatarUrl ?? null,
      avg: p.avg ?? null,
    },
    update: {
      name: p.name,
      jersey: p.jersey,
      role: p.role,
      battingStyle: p.battingStyle,
      bowlingStyle: p.bowlingStyle,
      teamId: p.teamId,
      isCaptain: Boolean(p.isCaptain),
      isViceCaptain: Boolean(p.isViceCaptain),
      avatarUrl: p.avatarUrl ?? null,
      avg: p.avg ?? null,
    },
  });
}

export async function deletePlayerRecord(id: string) {
  await prisma.player.deleteMany({ where: { id } });
}

export async function patchGroundRecord(id: string, patch: { enabled?: boolean; availability?: string }) {
  return prisma.ground.update({
    where: { id },
    data: {
      ...(patch.enabled !== undefined ? { enabled: patch.enabled } : {}),
      ...(patch.availability !== undefined ? { availability: patch.availability } : {}),
    },
  });
}

export async function patchFixtureRecord(
  id: string,
  patch: Partial<{
    date: string;
    dateLabel: string;
    timeSlot: string;
    ground: string;
    umpires: string;
    scorer: string;
    status: string;
    title: string;
  }>,
) {
  return prisma.scheduledFixture.update({
    where: { id },
    data: patch,
  });
}
