import React from 'react';
import { useApp } from '../context/AppContext';
import { NotificationItem } from '../types/cricket';

export const NotificationsScreen: React.FC = () => {
  const { notifications, unreadCount, markAllNotificationsRead, goBack, openMatch } = useApp();

  const getVisuals = (type: NotificationItem['type']) => {
    switch (type) {
      case 'wicket':
        return {
          containerClass:
            'bg-light-red-container dark:bg-dark-red-container text-light-on-red-container dark:text-dark-on-red-container',
          labelClass: 'text-wicket-red',
          icon: 'sports_cricket',
          filled: false,
        };
      case 'toss':
        return {
          containerClass:
            'bg-light-amber-container dark:bg-dark-amber-container text-light-on-amber-container dark:text-dark-on-amber-container',
          labelClass: 'text-light-on-amber-container dark:text-dark-on-amber-container',
          icon: 'toll',
          filled: false,
        };
      case 'start':
        return {
          containerClass:
            'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container',
          labelClass: 'text-primary dark:text-dark-on-primary-container',
          icon: 'play_arrow',
          filled: false,
        };
      case 'result':
        return {
          containerClass:
            'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container',
          labelClass: 'text-primary dark:text-dark-on-primary-container',
          icon: 'emoji_events',
          filled: true,
        };
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
      {/* Sticky Header */}
      <header className="sticky top-0 z-20 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-3xl mx-auto h-14 px-4 md:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={goBack}
              aria-label="Back"
              className="w-8 h-8 rounded-full bg-light-surface-subtle dark:bg-dark-surface-subtle text-light-on-surface dark:text-dark-on-surface flex items-center justify-center shrink-0 cursor-pointer hover:bg-light-outline-variant/60 dark:hover:bg-dark-outline-variant/60 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_back
              </span>
            </button>
            <h1 className="font-body text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Notifications
            </h1>
          </div>

          <button
            type="button"
            onClick={markAllNotificationsRead}
            disabled={unreadCount === 0}
            className="text-primary dark:text-dark-on-primary-container font-body text-label-md cursor-pointer disabled:opacity-50 disabled:cursor-default hover:underline"
          >
            Mark all read
          </button>
        </div>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 md:px-6 pt-4 pb-10 flex flex-col gap-4">
        <div className="flex flex-col gap-2.5">
          {notifications.map((notif) => {
            const visuals = getVisuals(notif.type);
            return (
              <button
                key={notif.id}
                type="button"
                onClick={() => {
                  if (notif.matchId) openMatch(notif.matchId);
                }}
                className="w-full text-left bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary rounded-md p-3.5 flex items-start gap-3 shadow-sm cursor-pointer transition-colors"
              >
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${visuals.containerClass}`}
                >
                  <span
                    className={`material-symbols-outlined text-[18px] ${visuals.filled ? 'icon-filled' : ''}`}
                    aria-hidden="true"
                  >
                    {visuals.icon}
                  </span>
                </div>

                <div className="flex-1 flex flex-col gap-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`font-body text-label-sm uppercase ${visuals.labelClass}`}>
                      {notif.typeLabel}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {notif.timeAgo}
                    </span>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface text-pretty">
                    {notif.messageLead && <strong className="font-semibold">{notif.messageLead} </strong>}
                    {notif.message}
                  </p>
                </div>

                {notif.unread && (
                  <span className="w-2 h-2 rounded-full bg-primary shrink-0 mt-1.5" aria-label="Unread" />
                )}
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
};
