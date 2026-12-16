/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArenaProvider, useArena } from './context/ArenaContext';
import { LoginPage } from './pages/auth/LoginPage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { PlayersDirectoryPage, SettingsPage, TeamsDirectoryPage } from './pages/directory/DirectoryPages';
import { InningsBreakPage } from './pages/matches/InningsBreakPage';
import { LiveScoringPage } from './pages/matches/LiveScoringPage';
import { MatchResultPage } from './pages/matches/MatchResultPage';
import { MatchSetupPage } from './pages/matches/MatchSetupPage';
import { ScheduleConfigPage } from './pages/schedule/ScheduleConfigPage';
import { ScheduleEditorPage } from './pages/schedule/ScheduleEditorPage';
import { TeamSquadPage } from './pages/teams/TeamSquadPage';
import { TournamentDetailPage } from './pages/tournaments/TournamentDetailPage';
import { TournamentsPage } from './pages/tournaments/TournamentsPage';
import { AdminUsersPage } from './pages/users/AdminUsersPage';

function ArenaRouter() {
  const { route, isAuthenticated } = useArena();

  if (!isAuthenticated || route.page === 'login') {
    return <LoginPage />;
  }

  switch (route.page) {
    case 'dashboard':
      return <DashboardPage />;
    case 'tournaments':
      return <TournamentsPage />;
    case 'tournament-detail':
      return <TournamentDetailPage tournamentId={route.tournamentId} initialTab={route.tab} />;
    case 'teams':
      return <TeamsDirectoryPage />;
    case 'team-squad':
      return <TeamSquadPage teamId={route.teamId} />;
    case 'players':
      return <PlayersDirectoryPage />;
    case 'schedule-config':
      return <ScheduleConfigPage tournamentId={route.tournamentId} />;
    case 'schedule-editor':
      return <ScheduleEditorPage tournamentId={route.tournamentId} />;
    case 'match-setup':
      return <MatchSetupPage matchId={route.matchId} />;
    case 'live-scoring':
      return <LiveScoringPage matchId={route.matchId} />;
    case 'innings-break':
      return <InningsBreakPage matchId={route.matchId} />;
    case 'match-result':
      return <MatchResultPage matchId={route.matchId} />;
    case 'users':
      return <AdminUsersPage />;
    case 'settings':
      return <SettingsPage />;
    default:
      return <DashboardPage />;
  }
}

export default function App() {
  return (
    <ArenaProvider>
      <ArenaRouter />
    </ArenaProvider>
  );
}
