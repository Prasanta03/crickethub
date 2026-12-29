import React from 'react';
import { useApp } from '../context/AppContext';
import { Match } from '../types/cricket';

interface MatchCardProps {
  match: Match;
}

export const MatchCard: React.FC<MatchCardProps> = ({ match }) => {
  const { openMatch } = useApp();

  const isLive = match.status === 'live';
  const isUpcoming = match.status === 'upcoming';
  const isCompleted = match.status === 'completed';

  return (
    <article
      onClick={() => openMatch(match.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openMatch(match.id);
        }
      }}
      className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary dark:hover:border-primary rounded-md p-4 flex flex-col gap-3 shadow-sm cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-primary"
    >
      <header className="flex items-center justify-between gap-2">
        <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
          {match.stageLabel}
        </span>

        {isLive && (
          <span
            role="status"
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-wicket-red text-on-wicket-red shrink-0"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-on-wicket-red" aria-hidden="true" />
            <span className="font-body text-label-sm uppercase">LIVE</span>
          </span>
        )}

        {isUpcoming && (
          <span className="px-2 py-0.5 rounded-full bg-light-amber-container dark:bg-dark-amber-container text-light-on-amber-container dark:text-dark-on-amber-container shrink-0">
            <span className="font-body text-label-sm tabular-nums">{match.timeText}</span>
          </span>
        )}

        {isCompleted && (
          <span className="px-2 py-0.5 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container shrink-0">
            <span className="font-body text-label-sm">Completed</span>
          </span>
        )}
      </header>

      <div className="flex flex-col gap-2.5 tabular-nums">
        {/* Team A */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 font-body text-label-sm ${
                isCompleted && match.teamAId === match.battingFirstId
                  ? 'bg-primary text-on-primary'
                  : isUpcoming
                    ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                    : 'bg-light-surface-subtle dark:bg-dark-surface-subtle text-light-on-surface dark:text-dark-on-surface'
              }`}
            >
              {match.teamAShort}
            </span>
            <span
              className={`font-body text-title-md truncate ${
                isLive
                  ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  : 'text-light-on-surface dark:text-dark-on-surface'
              }`}
            >
              {match.teamAName}
            </span>
          </div>

          {match.teamAScore ? (
            <span
              className={`font-body text-title-md shrink-0 ${
                isLive
                  ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  : 'text-light-on-surface dark:text-dark-on-surface'
              }`}
            >
              {match.teamAScore}{' '}
              <span className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                ({match.teamAOvers})
              </span>
            </span>
          ) : (
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {isLive ? 'Yet to bat' : 'Home'}
            </span>
          )}
        </div>

        {/* Team B */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 font-body text-label-sm ${
                isLive
                  ? 'bg-primary text-on-primary'
                  : 'bg-light-surface-subtle dark:bg-dark-surface-subtle text-light-on-surface dark:text-dark-on-surface'
              }`}
            >
              {match.teamBShort}
            </span>
            <span
              className={`font-body text-title-md truncate ${
                isLive || isUpcoming
                  ? 'text-light-on-surface dark:text-dark-on-surface'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              {match.teamBName}
            </span>
          </div>

          {match.teamBScore ? (
            <span
              className={`font-body shrink-0 ${
                isLive
                  ? 'text-title-lg text-light-on-surface dark:text-dark-on-surface'
                  : 'text-title-md text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              {match.teamBScore}{' '}
              <span className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                ({match.teamBOvers})
              </span>
            </span>
          ) : (
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {isLive ? 'Yet to bat' : 'Away'}
            </span>
          )}
        </div>
      </div>

      <footer className="pt-2.5 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2">
        <span
          className={`font-body text-label-md tabular-nums ${
            isUpcoming
              ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant font-normal text-body-sm'
              : 'text-primary dark:text-dark-on-primary-container'
          }`}
        >
          {match.statusText}
        </span>
        <span className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" aria-hidden="true">
          chevron_right
        </span>
      </footer>
    </article>
  );
};
