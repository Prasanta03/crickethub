import React, { useState } from 'react';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { useApp } from '../context/AppContext';
import { TOURNAMENTS } from '../data/cricketData';
import { MatchCentreTab } from '../types/cricket';

const TABS: { key: MatchCentreTab; label: string }[] = [
  { key: 'live', label: 'Live' },
  { key: 'scorecard', label: 'Scorecard' },
  { key: 'commentary', label: 'Commentary' },
  { key: 'info', label: 'Info' },
  { key: 'squads', label: 'Squads' },
];

export const MatchCentreScreen: React.FC = () => {
  const { route, matches, prefs, toggleDarkMode, goBack, navigate, openPlayer, openTournament, simulateNextBall } =
    useApp();

  const match = matches.find((m) => m.id === route.matchId) || matches[0];
  const activeTab = route.matchTab;
  const [selectedInningsIdx, setSelectedInningsIdx] = useState(0);
  const [commFilter, setCommFilter] = useState<'all' | 'boundaries' | 'wickets'>('all');

  if (!match) {
    return (
      <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
        <header className="sticky top-0 z-20 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant shadow-sm">
          <div className="max-w-5xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={goBack}
              aria-label="Back to Matches"
              className="w-9 h-9 rounded-full bg-light-surface-subtle dark:bg-dark-surface-subtle text-light-on-surface dark:text-dark-on-surface flex items-center justify-center shrink-0 cursor-pointer hover:bg-light-outline-variant/60 dark:hover:bg-dark-outline-variant/60 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_back
              </span>
            </button>
            <span className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
              Match Centre
            </span>
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label="Toggle dark mode"
              className="w-9 h-9 rounded-full bg-light-surface-subtle dark:bg-dark-surface-subtle text-light-on-surface dark:text-dark-on-surface flex items-center justify-center cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {prefs.darkMode ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
          </div>
        </header>
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 py-12 flex flex-col items-center justify-center gap-3 text-center">
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {matches.length === 0 ? 'Loading match details...' : 'Match not found.'}
          </p>
          <button
            type="button"
            onClick={goBack}
            className="px-4 py-2 rounded-full bg-primary text-on-primary font-body text-label-md cursor-pointer"
          >
            Back to Matches
          </button>
        </main>
      </div>
    );
  }

  const isLive = match.status === 'live';
  const isCompleted = match.status === 'completed';
  const activeInnings = match.innings[selectedInningsIdx] || match.innings[0];
  const liveInnings = match.innings[match.innings.length - 1];

  const primaryTeamLine =
    match.currentBattingId === match.teamBId && match.teamBScore
      ? `${match.teamBShort} ${match.teamBScore}`
      : match.teamAScore
        ? `${match.teamAShort} ${match.teamAScore}`
        : match.shortTitle;

  const primaryOversLine =
    match.currentBattingId === match.teamBId && match.teamBOvers
      ? `(${match.teamBOvers} ov)`
      : match.teamAOvers
        ? `(${match.teamAOvers} ov)`
        : match.timeText;

  const secondaryTeamLine =
    match.currentBattingId === match.teamBId && match.teamAScore
      ? `${match.teamAShort} ${match.teamAScore} (${match.teamAOvers})`
      : match.teamBScore
        ? `${match.teamBShort} ${match.teamBScore} (${match.teamBOvers})`
        : match.tournamentName;

  const filteredCommentary = match.recentCommentary.filter((item) => {
    if (commFilter === 'boundaries') return item.kind === 'boundary';
    if (commFilter === 'wickets') return item.kind === 'wicket';
    return true;
  });

  const renderBallChipClass = (kind: 'dot' | 'run' | 'boundary' | 'wicket', size = 'w-9 h-9 text-label-md') => {
    if (kind === 'boundary') {
      return `${size} rounded-full bg-amber-highlight text-on-amber-highlight flex items-center justify-center font-body shrink-0`;
    }
    if (kind === 'wicket') {
      return `${size} rounded-full bg-wicket-red text-on-wicket-red flex items-center justify-center font-body shrink-0`;
    }
    return `${size} rounded-full bg-light-surface-subtle dark:bg-dark-surface-subtle border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface flex items-center justify-center font-body shrink-0`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
      {/* Sticky Score Header + Tabs */}
      <header className="sticky top-0 z-20 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant shadow-sm">
        <div className="max-w-5xl mx-auto">
          {/* Top Nav Row */}
          <div className="px-4 md:px-6 pt-3 pb-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={goBack}
                aria-label="Back to Matches"
                className="w-9 h-9 rounded-full bg-light-surface-subtle dark:bg-dark-surface-subtle text-light-on-surface dark:text-dark-on-surface flex items-center justify-center shrink-0 cursor-pointer hover:bg-light-outline-variant/60 dark:hover:bg-dark-outline-variant/60 transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_back
                </span>
              </button>
              <div className="flex flex-col min-w-0">
                <span className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface leading-tight truncate">
                  {match.shortTitle}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                  {match.stageLabel}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {isLive ? (
                <span
                  role="status"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-wicket-red text-on-wicket-red"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-on-wicket-red" aria-hidden="true" />
                  <span className="font-body text-label-sm uppercase">LIVE</span>
                </span>
              ) : isCompleted ? (
                <span className="px-2.5 py-0.5 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container">
                  <span className="font-body text-label-sm">Completed</span>
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full bg-light-amber-container dark:bg-dark-amber-container text-light-on-amber-container dark:text-dark-on-amber-container">
                  <span className="font-body text-label-sm tabular-nums">{match.timeText}</span>
                </span>
              )}

              <button
                type="button"
                onClick={toggleDarkMode}
                aria-label="Toggle dark mode"
                className="w-9 h-9 rounded-full bg-light-surface-subtle dark:bg-dark-surface-subtle text-light-on-surface dark:text-dark-on-surface flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {prefs.darkMode ? 'light_mode' : 'dark_mode'}
                </span>
              </button>
            </div>
          </div>

          {/* Sticky Score Summary */}
          <div className="px-4 md:px-6 pb-3 flex flex-col gap-1.5 tabular-nums">
            {isCompleted && match.teamAScore && match.teamBScore ? (
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-baseline gap-2">
                  <span className="font-body text-title-lg text-light-on-surface dark:text-dark-on-surface">
                    {match.teamAShort} {match.teamAScore}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    ({match.teamAOvers})
                  </span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-body text-title-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {match.teamBShort} {match.teamBScore}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    ({match.teamBOvers})
                  </span>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <span className="font-headline text-display-lg-mobile text-light-on-surface dark:text-dark-on-surface">
                      {primaryTeamLine}
                    </span>
                    <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {primaryOversLine}
                    </span>
                  </div>
                  <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {secondaryTeamLine}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="font-body text-label-md text-primary dark:text-dark-on-primary-container">
                    {match.statusText}
                  </span>
                  <div className="flex items-center gap-3 shrink-0">
                    {match.crr && match.rrr && (
                      <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        CRR {match.crr} • RRR {match.rrr}
                      </span>
                    )}
                    {isLive && (
                      <button
                        type="button"
                        onClick={() => simulateNextBall(match.id)}
                        className="px-2.5 py-1 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-body text-label-sm hover:opacity-90 cursor-pointer"
                      >
                        + Next ball
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Match Centre Tabs */}
          <nav
            aria-label="Match centre sections"
            className="flex items-center gap-1 px-4 md:px-6 overflow-x-auto no-scrollbar border-t border-light-outline-variant dark:border-dark-outline-variant"
          >
            {TABS.map((t) => {
              const selected = activeTab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => navigate({ screen: 'match-centre', matchId: match.id, matchTab: t.key })}
                  aria-current={selected ? 'page' : undefined}
                  className={`shrink-0 px-3 py-2.5 border-b-2 cursor-pointer transition-colors ${
                    selected
                      ? 'border-primary text-primary dark:text-dark-on-primary-container'
                      : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  <span className="font-body text-label-md whitespace-nowrap">{t.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 pt-4 pb-10 flex flex-col gap-4">
        {/* LIVE TAB */}
        {activeTab === 'live' && (
          <>
            {match.innings.length === 0 ? (
              <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-6 text-center flex flex-col gap-2">
                <span className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Match starts at {match.timeText}
                </span>
                <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Live ball-by-ball scoring will begin once the first ball is bowled at {match.venue}.
                </span>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-7 flex flex-col gap-4">
                  {/* Batters & Bowler Card */}
                  <article className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-hidden shadow-sm">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-light-surface-subtle dark:bg-dark-surface-subtle border-b border-light-outline-variant dark:border-dark-outline-variant">
                        <tr>
                          <th scope="col" className="px-3.5 py-2 text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                            Batter
                          </th>
                          <th scope="col" className="px-2 py-2 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                            R
                          </th>
                          <th scope="col" className="px-2 py-2 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                            B
                          </th>
                          <th scope="col" className="px-2 py-2 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                            4s
                          </th>
                          <th scope="col" className="px-2 py-2 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                            6s
                          </th>
                          <th scope="col" className="px-3.5 py-2 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                            SR
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant tabular-nums">
                        {liveInnings.batters
                          .filter((b) => b.notOut)
                          .map((b, idx) => (
                            <tr
                              key={b.playerId}
                              className={idx === 0 ? 'bg-light-primary-container/35 dark:bg-dark-primary-container/25' : ''}
                            >
                              <td className="px-3.5 py-2.5">
                                <button
                                  type="button"
                                  onClick={() => openPlayer(b.playerId)}
                                  className="font-body text-label-lg text-light-on-surface dark:text-dark-on-surface hover:text-primary hover:underline cursor-pointer text-left"
                                >
                                  {b.name}
                                </button>
                              </td>
                              <td className="px-2 py-2.5 text-right font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
                                {b.runs}
                              </td>
                              <td className="px-2 py-2.5 text-right font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                {b.balls}
                              </td>
                              <td className="px-2 py-2.5 text-right font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                {b.fours}
                              </td>
                              <td className="px-2 py-2.5 text-right font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                {b.sixes}
                              </td>
                              <td className="px-3.5 py-2.5 text-right font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                                {b.sr}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>

                    {/* Current Bowler */}
                    <table className="w-full text-left border-collapse border-t border-light-outline-variant dark:border-dark-outline-variant">
                      <thead className="bg-light-surface-subtle dark:bg-dark-surface-subtle border-b border-light-outline-variant dark:border-dark-outline-variant">
                        <tr>
                          <th scope="col" className="px-3.5 py-2 text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                            Bowler
                          </th>
                          <th scope="col" className="px-2 py-2 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                            O
                          </th>
                          <th scope="col" className="px-2 py-2 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                            M
                          </th>
                          <th scope="col" className="px-2 py-2 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                            R
                          </th>
                          <th scope="col" className="px-2 py-2 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                            W
                          </th>
                          <th scope="col" className="px-3.5 py-2 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                            Eco
                          </th>
                        </tr>
                      </thead>
                      <tbody className="tabular-nums">
                        {liveInnings.bowlers.slice(0, 1).map((bw) => (
                          <tr key={bw.name}>
                            <td className="px-3.5 py-2.5">
                              <button
                                type="button"
                                onClick={() => openPlayer(bw.playerId)}
                                className="font-body text-label-lg text-light-on-surface dark:text-dark-on-surface hover:text-primary hover:underline cursor-pointer text-left"
                              >
                                {bw.name}
                              </button>
                            </td>
                            <td className="px-2 py-2.5 text-right font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                              {bw.overs}
                            </td>
                            <td className="px-2 py-2.5 text-right font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              {bw.maidens}
                            </td>
                            <td className="px-2 py-2.5 text-right font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                              {bw.runs}
                            </td>
                            <td className="px-2 py-2.5 text-right font-body text-title-md text-wicket-red">
                              {bw.wickets}
                            </td>
                            <td className="px-3.5 py-2.5 text-right font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              {bw.economy}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </article>

                  {/* Partnership & Last Wicket */}
                  {match.partnershipSummary && (
                    <section className="grid grid-cols-2 gap-3 tabular-nums">
                      <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-3.5 flex flex-col gap-1">
                        <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          Partnership
                        </span>
                        <span className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
                          {match.partnershipSummary}{' '}
                          <span className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {match.partnershipBalls}
                          </span>
                        </span>
                      </div>
                      <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-3.5 flex flex-col gap-1">
                        <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          Last wicket
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                          {match.lastWicketSummary}
                        </span>
                      </div>
                    </section>
                  )}

                  {/* This Over */}
                  {match.thisOverBalls && (
                    <section
                      aria-label="This over"
                      className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 flex flex-col gap-3 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                          {match.thisOverTitle}
                        </span>
                        <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          {match.thisOverSummary}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar tabular-nums">
                        {match.thisOverBalls.map((ball, i) => (
                          <span key={i} className={renderBallChipClass(ball.kind)}>
                            {ball.label}
                          </span>
                        ))}
                      </div>
                    </section>
                  )}
                </div>

                {/* Recent Ball-by-Ball Commentary */}
                <section
                  aria-labelledby="recent-comm-heading"
                  className="lg:col-span-5 bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-hidden shadow-sm"
                >
                  <header className="px-4 py-3 bg-light-surface-subtle dark:bg-dark-surface-subtle border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
                    <h2 id="recent-comm-heading" className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
                      Recent commentary
                    </h2>
                    <button
                      type="button"
                      onClick={() => navigate({ screen: 'match-centre', matchId: match.id, matchTab: 'commentary' })}
                      className="font-body text-label-sm text-primary dark:text-dark-on-primary-container cursor-pointer hover:underline"
                    >
                      Full feed
                    </button>
                  </header>

                  <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                    {match.recentCommentary.map((ball, idx) => (
                      <div key={idx} className="p-3.5 flex items-start gap-3">
                        <div className="flex flex-col items-center gap-1 shrink-0 pt-0.5 tabular-nums">
                          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {ball.overBall}
                          </span>
                          <span className={renderBallChipClass(ball.kind, 'w-7 h-7 text-label-sm')}>{ball.symbol}</span>
                        </div>
                        <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface text-pretty">
                          {ball.boldPrefix && (
                            <strong className={`font-semibold mr-1 ${ball.isWicketText ? 'text-wicket-red' : ''}`}>
                              {ball.boldPrefix}
                            </strong>
                          )}
                          {ball.text}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}
          </>
        )}

        {/* SCORECARD TAB */}
        {activeTab === 'scorecard' && (
          <div className="flex flex-col gap-4">
            {match.innings.length === 0 ? (
              <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-6 text-center">
                <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Scorecard will appear once play begins.
                </span>
              </div>
            ) : (
              <>
                {/* Innings Switcher */}
                <div
                  role="tablist"
                  aria-label="Select innings"
                  className={`grid gap-1.5 p-1 rounded bg-light-surface-subtle dark:bg-dark-surface-subtle tabular-nums ${
                    match.innings.length === 1 ? 'grid-cols-1 max-w-xs' : 'grid-cols-2 max-w-lg'
                  }`}
                >
                  {match.innings.map((inn, idx) => {
                    const selected = selectedInningsIdx === idx;
                    return (
                      <button
                        key={inn.teamId}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setSelectedInningsIdx(idx)}
                        className={`py-2 px-2.5 rounded cursor-pointer transition-colors ${
                          selected
                            ? 'bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface shadow-sm'
                            : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                        }`}
                      >
                        <span className="font-body text-label-md">
                          {inn.shortCode} {inn.scoreLabel} ({inn.oversLabel.replace(' ov', '')})
                        </span>
                      </button>
                    );
                  })}
                </div>

                {activeInnings && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                    {/* Left Column: Batting + Extras + Fall of Wickets */}
                    <div className="lg:col-span-7 flex flex-col gap-4">
                      <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-hidden shadow-sm">
                        <table className="w-full text-left border-collapse">
                          <thead className="bg-light-surface-subtle dark:bg-dark-surface-subtle border-b border-light-outline-variant dark:border-dark-outline-variant">
                            <tr>
                              <th scope="col" className="px-3.5 py-2.5 text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                                Batter
                              </th>
                              <th scope="col" className="px-1.5 py-2.5 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                                R
                              </th>
                              <th scope="col" className="px-1.5 py-2.5 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                                B
                              </th>
                              <th scope="col" className="px-1.5 py-2.5 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                                4s
                              </th>
                              <th scope="col" className="px-1.5 py-2.5 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                                6s
                              </th>
                              <th scope="col" className="px-3 py-2.5 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                                SR
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant tabular-nums">
                            {activeInnings.batters.map((b) => (
                              <tr key={b.name}>
                                <td className="px-3.5 py-2.5">
                                  <div className="flex flex-col">
                                    <button
                                      type="button"
                                      onClick={() => openPlayer(b.playerId)}
                                      className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface hover:text-primary hover:underline cursor-pointer text-left"
                                    >
                                      {b.name}
                                    </button>
                                    <span
                                      className={`font-body text-body-sm ${
                                        b.notOut
                                          ? 'text-primary dark:text-dark-on-primary-container'
                                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                                      }`}
                                    >
                                      {b.dismissal}
                                    </span>
                                  </div>
                                </td>
                                <td className="px-1.5 py-2.5 text-right font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
                                  {b.runs}
                                </td>
                                <td className="px-1.5 py-2.5 text-right font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                  {b.balls}
                                </td>
                                <td className="px-1.5 py-2.5 text-right font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                  {b.fours}
                                </td>
                                <td className="px-1.5 py-2.5 text-right font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                  {b.sixes}
                                </td>
                                <td className="px-3 py-2.5 text-right font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                                  {b.sr}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>

                        {/* Extras & Total */}
                        <div className="border-t border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant tabular-nums">
                          <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                            <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              Extras
                            </span>
                            <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                              <strong className="font-semibold">{activeInnings.extrasTotal}</strong> {activeInnings.extrasDetail}
                            </span>
                          </div>
                          <div className="px-3.5 py-3 bg-light-surface-subtle dark:bg-dark-surface-subtle flex items-center justify-between gap-2">
                            <span className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">Total</span>
                            <span className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
                              {activeInnings.scoreLabel}{' '}
                              <span className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                ({activeInnings.oversLabel} • RR {activeInnings.runRate})
                              </span>
                            </span>
                          </div>
                          <div className="px-3.5 py-2.5 flex flex-col gap-1">
                            <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              Did not bat
                            </span>
                            <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                              {activeInnings.didNotBat}
                            </span>
                          </div>
                        </div>
                      </section>

                      {/* Fall of Wickets */}
                      <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 flex flex-col gap-2.5 shadow-sm">
                        <h2 className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
                          Fall of wickets
                        </h2>
                        <div className="flex flex-wrap gap-2 tabular-nums">
                          {activeInnings.fallOfWickets.map((fow, i) => (
                            <span
                              key={i}
                              className="px-2.5 py-1 rounded bg-light-surface-subtle dark:bg-dark-surface-subtle border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-sm text-light-on-surface dark:text-dark-on-surface"
                            >
                              {fow}
                            </span>
                          ))}
                        </div>
                      </section>
                    </div>

                    {/* Right Column: Bowling + Partnerships */}
                    <div className="lg:col-span-5 flex flex-col gap-4">
                      <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-hidden shadow-sm">
                        <table className="w-full text-left border-collapse">
                          <thead className="bg-light-surface-subtle dark:bg-dark-surface-subtle border-b border-light-outline-variant dark:border-dark-outline-variant">
                            <tr>
                              <th scope="col" className="px-3.5 py-2.5 text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                                Bowler
                              </th>
                              <th scope="col" className="px-1.5 py-2.5 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                                O
                              </th>
                              <th scope="col" className="px-1.5 py-2.5 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                                M
                              </th>
                              <th scope="col" className="px-1.5 py-2.5 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                                R
                              </th>
                              <th scope="col" className="px-1.5 py-2.5 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                                W
                              </th>
                              <th scope="col" className="px-3 py-2.5 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
                                Econ
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant tabular-nums">
                            {activeInnings.bowlers.map((bw) => (
                              <tr key={bw.name}>
                                <td className="px-3.5 py-2.5 font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                                  <button
                                    type="button"
                                    onClick={() => openPlayer(bw.playerId)}
                                    className="hover:text-primary hover:underline cursor-pointer text-left"
                                  >
                                    {bw.name}
                                  </button>
                                </td>
                                <td className="px-1.5 py-2.5 text-right font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                                  {bw.overs}
                                </td>
                                <td className="px-1.5 py-2.5 text-right font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                  {bw.maidens}
                                </td>
                                <td className="px-1.5 py-2.5 text-right font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                                  {bw.runs}
                                </td>
                                <td
                                  className={`px-1.5 py-2.5 text-right font-body text-title-md ${
                                    bw.wickets > 0
                                      ? 'text-wicket-red'
                                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                                  }`}
                                >
                                  {bw.wickets}
                                </td>
                                <td className="px-3 py-2.5 text-right font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                  {bw.economy}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </section>

                      <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 flex flex-col gap-3 shadow-sm">
                        <h2 className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
                          Partnerships
                        </h2>
                        <div className="flex flex-col gap-2.5 tabular-nums">
                          {activeInnings.partnerships.map((p, idx) => (
                            <div
                              key={idx}
                              className={`flex items-center justify-between gap-2 ${
                                p.active ? 'pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant' : ''
                              }`}
                            >
                              <span
                                className={`font-body ${
                                  p.active
                                    ? 'text-label-md text-primary dark:text-dark-on-primary-container'
                                    : 'text-body-sm text-light-on-surface dark:text-dark-on-surface'
                                }`}
                              >
                                {p.label}
                              </span>
                              <span
                                className={`font-body text-label-md ${
                                  p.active
                                    ? 'text-primary dark:text-dark-on-primary-container'
                                    : 'text-light-on-surface dark:text-dark-on-surface'
                                }`}
                              >
                                {p.value}
                              </span>
                            </div>
                          ))}
                        </div>
                      </section>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* COMMENTARY TAB */}
        {activeTab === 'commentary' && (
          <div className="flex flex-col gap-4 max-w-3xl">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <h2 className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
                Full Over-by-Over Feed
              </h2>
              <div className="flex items-center gap-1.5">
                {(['all', 'boundaries', 'wickets'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setCommFilter(f)}
                    className={`px-3 py-1 rounded-full font-body text-label-sm capitalize cursor-pointer transition-colors ${
                      commFilter === f
                        ? 'bg-primary text-on-primary'
                        : 'bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {match.overSummaries.length > 0 && (
              <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 flex flex-col gap-2.5 shadow-sm">
                <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Over summaries
                </span>
                <div className="flex flex-col gap-2">
                  {match.overSummaries.map((s, idx) => (
                    <p key={idx} className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                      {s}
                    </p>
                  ))}
                </div>
              </section>
            )}

            <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-hidden shadow-sm">
              <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {filteredCommentary.length === 0 ? (
                  <p className="p-6 text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    No deliveries match this filter yet.
                  </p>
                ) : (
                  filteredCommentary.map((ball, idx) => (
                    <div key={idx} className="p-3.5 flex items-start gap-3">
                      <div className="flex flex-col items-center gap-1 shrink-0 pt-0.5 tabular-nums">
                        <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {ball.overBall}
                        </span>
                        <span className={renderBallChipClass(ball.kind, 'w-7 h-7 text-label-sm')}>{ball.symbol}</span>
                      </div>
                      <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface text-pretty">
                        {ball.boldPrefix && (
                          <strong className={`font-semibold mr-1 ${ball.isWicketText ? 'text-wicket-red' : ''}`}>
                            {ball.boldPrefix}
                          </strong>
                        )}
                        {ball.text}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        )}

        {/* INFO TAB */}
        {activeTab === 'info' && (
          <div className="flex flex-col gap-4 max-w-3xl">
            {isCompleted && (
              <section
                role="status"
                className="bg-light-primary-container dark:bg-dark-primary-container border border-primary/25 rounded-md p-4 flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined icon-filled text-[20px]" aria-hidden="true">
                    emoji_events
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-body text-label-sm text-light-on-primary-container dark:text-dark-on-primary-container uppercase">
                    Final Result
                  </span>
                  <span className="font-body text-title-md text-light-on-primary-container dark:text-dark-on-primary-container">
                    {match.statusText}
                  </span>
                </div>
              </section>
            )}

            {match.potm && (
              <section
                aria-labelledby="potm-heading"
                className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 flex flex-col gap-3 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <h2
                    id="potm-heading"
                    className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >
                    Player of the Match
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-light-amber-container dark:bg-dark-amber-container text-light-on-amber-container dark:text-dark-on-amber-container">
                    <span className="font-body text-label-sm">POTM</span>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => openPlayer(match.potm!.playerId)}
                  className="flex items-center gap-3.5 text-left cursor-pointer group"
                >
                  <PlayerAvatar src={match.potm.avatarUrl} name={match.potm.name} sizeClass="w-14 h-14" />
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface group-hover:text-primary group-hover:underline">
                      {match.potm.name}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {match.potm.teamName}
                    </span>
                    <span className="font-body text-label-md text-primary dark:text-dark-on-primary-container tabular-nums">
                      {match.potm.summary}
                    </span>
                  </div>
                </button>
              </section>
            )}

            <section
              aria-labelledby="match-info-heading"
              className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-hidden shadow-sm"
            >
              <header className="px-4 py-3 bg-light-surface-subtle dark:bg-dark-surface-subtle border-b border-light-outline-variant dark:border-dark-outline-variant">
                <h2 id="match-info-heading" className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Match information
                </h2>
              </header>

              <dl className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                <div className="px-4 py-3 flex items-center justify-between gap-4">
                  <dt className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Tournament
                  </dt>
                  <dd className="text-right">
                    <button
                      type="button"
                      onClick={() => TOURNAMENTS[match.tournamentId] && openTournament(match.tournamentId)}
                      className="font-body text-label-md text-primary dark:text-dark-on-primary-container hover:underline cursor-pointer"
                    >
                      {match.tournamentName}
                    </button>
                  </dd>
                </div>
                <div className="px-4 py-3 flex items-center justify-between gap-4">
                  <dt className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Stage
                  </dt>
                  <dd className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface text-right">
                    {match.stageLabel.split('•')[0].trim()}
                  </dd>
                </div>
                <div className="px-4 py-3 flex items-center justify-between gap-4 tabular-nums">
                  <dt className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Date
                  </dt>
                  <dd className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface text-right">
                    {match.dateText}
                  </dd>
                </div>
                <div className="px-4 py-3 flex items-center justify-between gap-4 tabular-nums">
                  <dt className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Time
                  </dt>
                  <dd className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface text-right">
                    {match.timeText}
                  </dd>
                </div>
                <div className="px-4 py-3 flex items-center justify-between gap-4">
                  <dt className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Ground
                  </dt>
                  <dd className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface text-right">
                    {match.venue}
                  </dd>
                </div>
                <div className="px-4 py-3 flex flex-col gap-1">
                  <dt className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Toss
                  </dt>
                  <dd className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">{match.toss}</dd>
                </div>
                <div className="px-4 py-3 flex flex-col gap-1">
                  <dt className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Umpires
                  </dt>
                  <dd className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                    {match.umpires}
                  </dd>
                </div>
              </dl>
            </section>
          </div>
        )}

        {/* SQUADS TAB */}
        {activeTab === 'squads' && (
          <div className="flex flex-col gap-5 max-w-3xl">
            <section aria-labelledby="playing-xi-heading" className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h1 id="playing-xi-heading" className="font-body text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  Playing XI
                </h1>
                <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  11 players each
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-light-primary-container dark:bg-dark-primary-container rounded p-2.5 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0 font-body text-label-sm">
                    {match.teamBShort}
                  </span>
                  <span className="font-body text-label-md text-light-on-primary-container dark:text-dark-on-primary-container truncate">
                    {match.teamBName}
                  </span>
                </div>
                <div className="bg-light-surface-subtle dark:bg-dark-surface-subtle rounded p-2.5 flex items-center justify-end gap-2">
                  <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
                    {match.teamAName}
                  </span>
                  <span className="w-6 h-6 rounded-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface flex items-center justify-center shrink-0 font-body text-label-sm">
                    {match.teamAShort}
                  </span>
                </div>
              </div>

              <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md divide-y divide-light-outline-variant dark:divide-dark-outline-variant shadow-sm">
                {Array.from({
                  length: Math.max(match.playingXI.teamA.length, match.playingXI.teamB.length),
                }).map((_, idx) => {
                  const left = match.playingXI.teamA[idx];
                  const right = match.playingXI.teamB[idx];
                  return (
                    <div key={idx} className="grid grid-cols-2 divide-x divide-light-outline-variant dark:divide-dark-outline-variant">
                      {left ? (
                        <button
                          type="button"
                          onClick={() => openPlayer(left.playerId)}
                          className="p-3 flex flex-col gap-0.5 text-left hover:bg-light-surface-subtle/50 dark:hover:bg-dark-surface-subtle/50 cursor-pointer"
                        >
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                              {left.name}
                            </span>
                            {left.badge && (
                              <span
                                className={`px-1.5 py-0.5 rounded font-body text-label-sm ${
                                  left.badge === 'C'
                                    ? 'bg-light-amber-container dark:bg-dark-amber-container text-light-on-amber-container dark:text-dark-on-amber-container'
                                    : 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                                }`}
                              >
                                {left.badge}
                              </span>
                            )}
                          </div>
                          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {left.role}
                          </span>
                        </button>
                      ) : (
                        <div />
                      )}

                      {right ? (
                        <button
                          type="button"
                          onClick={() => openPlayer(right.playerId)}
                          className="p-3 flex flex-col items-end text-right gap-0.5 hover:bg-light-surface-subtle/50 dark:hover:bg-dark-surface-subtle/50 cursor-pointer"
                        >
                          <div className="flex items-center gap-1.5 flex-wrap justify-end">
                            {right.badge && (
                              <span
                                className={`px-1.5 py-0.5 rounded font-body text-label-sm ${
                                  right.badge === 'C'
                                    ? 'bg-light-amber-container dark:bg-dark-amber-container text-light-on-amber-container dark:text-dark-on-amber-container'
                                    : 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                                }`}
                              >
                                {right.badge}
                              </span>
                            )}
                            <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                              {right.name}
                            </span>
                          </div>
                          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {right.role}
                          </span>
                        </button>
                      ) : (
                        <div className="p-3" />
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {match.bench.teamA.length > 0 && (
              <section aria-labelledby="bench-heading" className="flex flex-col gap-3">
                <h2 id="bench-heading" className="font-body text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  Bench
                </h2>
                <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md divide-y divide-light-outline-variant dark:divide-dark-outline-variant shadow-sm">
                  {match.bench.teamA.map((left, idx) => {
                    const right = match.bench.teamB[idx];
                    return (
                      <div key={idx} className="grid grid-cols-2 divide-x divide-light-outline-variant dark:divide-dark-outline-variant">
                        <div className="p-3 flex flex-col gap-0.5">
                          <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                            {left.name}
                          </span>
                          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {left.role}
                          </span>
                        </div>
                        {right && (
                          <div className="p-3 flex flex-col items-end text-right gap-0.5">
                            <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                              {right.name}
                            </span>
                            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              {right.role}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
