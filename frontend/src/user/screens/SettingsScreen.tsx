import React from 'react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { TEAMS } from '../data/cricketData';
import { LanguageCode } from '../types/cricket';
import { navigateAppMode } from '../../navigation';

export const SettingsScreen: React.FC = () => {
  const { prefs, setDarkMode, updateNotificationPref, setLanguage, navigate, openTeam, signOut } = useApp();

  return (
    <AppShell activeTab="more" title="Settings">
      <div className="flex flex-col gap-5 max-w-3xl mx-auto">
        <div className="flex items-center justify-between">
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">Settings</h1>
          <button
            type="button"
            onClick={() => navigate({ screen: 'stats' })}
            className="font-body text-label-md text-primary dark:text-dark-on-primary-container hover:underline cursor-pointer"
          >
            Stats &amp; Leaderboards
          </button>
        </div>

        {/* Account Card */}
        <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 flex items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                person
              </span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                {prefs.signedInPhone ? prefs.signedInPhone : 'Guest fan'}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {prefs.signedInPhone
                  ? 'Synced across matches and notifications'
                  : 'Sign in with mobile OTP to sync preferences'}
              </span>
            </div>
          </div>

          {prefs.signedInPhone ? (
            <button
              type="button"
              onClick={signOut}
              className="px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-body text-label-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-subtle dark:hover:bg-dark-surface-subtle cursor-pointer shrink-0"
            >
              Sign out
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate({ screen: 'signin' })}
              className="px-3.5 py-1.5 rounded bg-primary text-on-primary hover:bg-primary-hover font-body text-label-md cursor-pointer shrink-0"
            >
              Sign in
            </button>
          )}
        </section>

        {/* Followed Teams */}
        <section
          aria-labelledby="followed-heading"
          className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 flex flex-col gap-3 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 id="followed-heading" className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
              Followed teams
            </h2>
            <button
              type="button"
              onClick={() => navigate({ screen: 'onboarding' })}
              className="font-body text-label-md text-primary dark:text-dark-on-primary-container cursor-pointer hover:underline"
            >
              Edit
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {prefs.followedTeamIds.length === 0 ? (
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No teams followed yet. Tap Edit to pick your favourites.
              </span>
            ) : (
              prefs.followedTeamIds.map((tid) => {
                const t = TEAMS[tid];
                if (!t) return null;
                return (
                  <button
                    key={tid}
                    type="button"
                    onClick={() => openTeam(tid)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container hover:opacity-90 cursor-pointer transition-opacity"
                  >
                    <span className="font-body text-label-md">{t.name}</span>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* Notification Toggles */}
        <section
          aria-labelledby="notif-settings-heading"
          className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-hidden shadow-sm"
        >
          <header className="px-4 py-3 bg-light-surface-subtle dark:bg-dark-surface-subtle border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
            <h2 id="notif-settings-heading" className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
              Match notifications
            </h2>
            <button
              type="button"
              onClick={() => navigate({ screen: 'notifications' })}
              className="font-body text-label-md text-primary dark:text-dark-on-primary-container cursor-pointer hover:underline"
            >
              View alerts
            </button>
          </header>

          <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            <label className="px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer">
              <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                Match start alerts
              </span>
              <input
                type="checkbox"
                checked={prefs.notifications.matchStart}
                onChange={(e) => updateNotificationPref('matchStart', e.target.checked)}
                className="w-5 h-5 rounded accent-primary border-light-outline dark:border-dark-outline focus:ring-primary cursor-pointer"
              />
            </label>

            <label className="px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer">
              <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">Toss updates</span>
              <input
                type="checkbox"
                checked={prefs.notifications.tossUpdates}
                onChange={(e) => updateNotificationPref('tossUpdates', e.target.checked)}
                className="w-5 h-5 rounded accent-primary border-light-outline dark:border-dark-outline focus:ring-primary cursor-pointer"
              />
            </label>

            <label className="px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer">
              <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                Wickets &amp; milestones
              </span>
              <input
                type="checkbox"
                checked={prefs.notifications.wicketsMilestones}
                onChange={(e) => updateNotificationPref('wicketsMilestones', e.target.checked)}
                className="w-5 h-5 rounded accent-primary border-light-outline dark:border-dark-outline focus:ring-primary cursor-pointer"
              />
            </label>

            <label className="px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer">
              <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                Final match results
              </span>
              <input
                type="checkbox"
                checked={prefs.notifications.finalResults}
                onChange={(e) => updateNotificationPref('finalResults', e.target.checked)}
                className="w-5 h-5 rounded accent-primary border-light-outline dark:border-dark-outline focus:ring-primary cursor-pointer"
              />
            </label>
          </div>
        </section>

        {/* Appearance & Language */}
        <section
          aria-labelledby="prefs-heading"
          className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-hidden shadow-sm"
        >
          <header className="px-4 py-3 bg-light-surface-subtle dark:bg-dark-surface-subtle border-b border-light-outline-variant dark:border-dark-outline-variant">
            <h2 id="prefs-heading" className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
              Preferences
            </h2>
          </header>

          <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            <label className="px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer">
              <div className="flex items-center gap-2.5">
                <span
                  className="material-symbols-outlined text-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  aria-hidden="true"
                >
                  dark_mode
                </span>
                <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">Dark mode</span>
              </div>
              <input
                type="checkbox"
                checked={prefs.darkMode}
                onChange={(e) => setDarkMode(e.target.checked)}
                aria-label="Toggle dark mode"
                className="w-5 h-5 rounded accent-primary border-light-outline dark:border-dark-outline focus:ring-primary cursor-pointer"
              />
            </label>

            <div className="px-4 py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className="material-symbols-outlined text-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  aria-hidden="true"
                >
                  language
                </span>
                <label htmlFor="language-select" className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                  Language
                </label>
              </div>
              <select
                id="language-select"
                value={prefs.language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="px-3 py-1.5 rounded bg-light-surface-subtle dark:bg-dark-surface-subtle border border-light-outline-variant dark:border-dark-outline-variant text-body-md font-body text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              >
                <option value="en">English</option>
                <option value="hi">Hindi</option>
                <option value="ta">Tamil</option>
                <option value="kn">Kannada</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => navigate({ screen: 'splash' })}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-light-surface-subtle/50 dark:hover:bg-dark-surface-subtle/50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="material-symbols-outlined text-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  aria-hidden="true"
                >
                  sports_cricket
                </span>
                <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                  View welcome &amp; onboarding flow
                </span>
              </div>
              <span
                className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
                aria-hidden="true"
              >
                chevron_right
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigateAppMode('admin')}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-light-surface-subtle/50 dark:hover:bg-dark-surface-subtle/50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="material-symbols-outlined text-[20px] text-primary dark:text-dark-on-primary-container"
                  aria-hidden="true"
                >
                  admin_panel_settings
                </span>
                <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                  Admin &amp; Scorer Console
                </span>
              </div>
              <span
                className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
                aria-hidden="true"
              >
                chevron_right
              </span>
            </button>
          </div>
        </section>
      </div>
    </AppShell>
  );
};
