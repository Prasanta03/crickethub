import React from 'react';
import { useApp } from '../context/AppContext';
import { ScreenId } from '../types/cricket';

interface AppShellProps {
  activeTab: 'home' | 'matches' | 'tournaments' | 'teams' | 'more';
  title?: string;
  children: React.ReactNode;
  subHeader?: React.ReactNode;
}

const NAV_ITEMS: { id: ScreenId; tab: AppShellProps['activeTab']; label: string; icon: string }[] = [
  { id: 'home', tab: 'home', label: 'Home', icon: 'home' },
  { id: 'matches', tab: 'matches', label: 'Matches', icon: 'sports_cricket' },
  { id: 'tournaments', tab: 'tournaments', label: 'Tournaments', icon: 'emoji_events' },
  { id: 'teams', tab: 'teams', label: 'Teams', icon: 'groups' },
  { id: 'settings', tab: 'more', label: 'More', icon: 'menu' },
];

export const AppShell: React.FC<AppShellProps> = ({ activeTab, title, children, subHeader }) => {
  const { prefs, toggleDarkMode, navigate, unreadCount } = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
      {/* Top Sticky Header */}
      <header className="sticky top-0 z-30 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-6xl mx-auto h-14 md:h-16 px-4 md:px-6 flex items-center justify-between gap-4 md:gap-8">
          {/* Brand Zone */}
          <button
            type="button"
            onClick={() => navigate({ screen: 'matches' })}
            className="flex items-center gap-2.5 shrink-0 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-primary rounded"
          >
            <div className="w-8 h-8 rounded bg-primary text-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                sports_cricket
              </span>
            </div>
            <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
              {title || 'CricArena'}
            </span>
          </button>

          {/* Desktop Navigation Links */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.tab;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate({ screen: item.id })}
                  aria-current={isActive ? 'page' : undefined}
                  className={`py-2 text-body-md font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-primary ${
                    isActive
                      ? 'border-primary text-primary dark:text-dark-on-primary-container font-semibold'
                      : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Utility Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate({ screen: 'notifications' })}
              aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
              className="relative w-10 h-10 md:w-9 md:h-9 rounded-full bg-light-surface-subtle dark:bg-dark-surface-subtle text-light-on-surface dark:text-dark-on-surface hover:bg-light-outline-variant/60 dark:hover:bg-dark-outline-variant/60 flex items-center justify-center transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-primary"
            >
              <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                notifications
              </span>
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-wicket-red" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label="Toggle dark mode"
              className="w-10 h-10 md:w-9 md:h-9 rounded-full bg-light-surface-subtle dark:bg-dark-surface-subtle text-light-on-surface dark:text-dark-on-surface hover:bg-light-outline-variant/60 dark:hover:bg-dark-outline-variant/60 flex items-center justify-center transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-primary"
            >
              <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                {prefs.darkMode ? 'light_mode' : 'dark_mode'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate({ screen: 'search' })}
              aria-label="Search matches, teams, and players"
              className="w-10 h-10 md:w-9 md:h-9 rounded-full bg-light-surface-subtle dark:bg-dark-surface-subtle text-light-on-surface dark:text-dark-on-surface hover:bg-light-outline-variant/60 dark:hover:bg-dark-outline-variant/60 flex items-center justify-center transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-primary"
            >
              <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                search
              </span>
            </button>
          </div>
        </div>

        {subHeader}
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 md:px-6 pt-4 md:pt-6 pb-24 md:pb-12">
        {children}
      </main>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        aria-label="Bottom navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-16 bg-light-surface dark:bg-dark-surface border-t border-light-outline-variant dark:border-dark-outline-variant px-2 flex items-center justify-around"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.tab;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate({ screen: item.id })}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[44px] min-w-[44px] flex flex-col items-center justify-center gap-0.5 px-2.5 py-1 rounded cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-primary ${
                isActive
                  ? 'text-primary dark:text-dark-on-primary-container'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[22px] ${isActive ? 'icon-filled' : ''}`}
                aria-hidden="true"
              >
                {item.icon}
              </span>
              <span className="font-body text-label-sm whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
