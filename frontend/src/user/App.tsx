/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { HomeScreen } from './screens/HomeScreen';
import { MatchCentreScreen } from './screens/MatchCentreScreen';
import { MatchesScreen } from './screens/MatchesScreen';
import { NotificationsScreen } from './screens/NotificationsScreen';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { PlayerDetailScreen } from './screens/PlayerDetailScreen';
import { SearchScreen } from './screens/SearchScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { SignInScreen } from './screens/SignInScreen';
import { SplashScreen } from './screens/SplashScreen';
import { StatsLeaderboardsScreen } from './screens/StatsLeaderboardsScreen';
import { TeamDetailScreen } from './screens/TeamDetailScreen';
import { TeamsScreen } from './screens/TeamsScreen';
import { TournamentDetailScreen } from './screens/TournamentDetailScreen';
import { TournamentsScreen } from './screens/TournamentsScreen';

const AppRouter: React.FC = () => {
  const { route } = useApp();

  switch (route.screen) {
    case 'splash':
      return <SplashScreen />;
    case 'onboarding':
      return <OnboardingScreen />;
    case 'signin':
      return <SignInScreen />;
    case 'home':
      return <HomeScreen />;
    case 'matches':
      return <MatchesScreen />;
    case 'tournaments':
      return <TournamentsScreen />;
    case 'tournament-detail':
      return <TournamentDetailScreen />;
    case 'stats':
      return <StatsLeaderboardsScreen />;
    case 'teams':
      return <TeamsScreen />;
    case 'team-detail':
      return <TeamDetailScreen />;
    case 'player-detail':
      return <PlayerDetailScreen />;
    case 'match-centre':
      return <MatchCentreScreen />;
    case 'search':
      return <SearchScreen />;
    case 'notifications':
      return <NotificationsScreen />;
    case 'settings':
      return <SettingsScreen />;
    default:
      return <MatchesScreen />;
  }
};

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
