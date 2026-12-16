/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArenaProvider, useArena } from './context/ArenaContext';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { TournamentsPage } from './pages/TournamentsPage';
import { TournamentDetailPage } from './pages/TournamentDetailPage';
import { TeamSquadPage } from './pages/TeamSquadPage';
import { PlayersDirectoryPage, SettingsPage, TeamsDirectoryPage } from './pages/DirectoryPages';
import { ScheduleConfigPage } from './pages/ScheduleConfigPage';
import { ScheduleEditorPage } from './pages/ScheduleEditorPage';
import { MatchSetupPage } from './pages/MatchSetupPage';
import { LiveScoringPage } from './pages/LiveScoringPage';
import { InningsBreakPage } from './pages/InningsBreakPage';
import { MatchResultPage } from './pages/MatchResultPage';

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
