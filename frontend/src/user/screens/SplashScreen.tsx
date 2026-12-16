import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';

export const SplashScreen: React.FC = () => {
  const { navigate } = useApp();
  const [progress, setProgress] = useState(65);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 100 : prev + 15));
    }, 300);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <main className="min-h-screen flex flex-col items-center justify-between px-6 py-12 bg-primary text-on-primary">
      <div className="w-full max-w-md flex justify-end">
        <button
          type="button"
          onClick={() => navigate({ screen: 'onboarding' })}
          className="px-3.5 py-2 rounded text-label-lg text-on-primary/90 hover:bg-on-primary/10 transition-colors cursor-pointer"
        >
          Continue
        </button>
      </div>

      <section className="flex flex-col items-center text-center gap-5">
        <div className="w-24 h-24 rounded-lg bg-light-surface text-primary flex items-center justify-center shadow-lg">
          <span className="material-symbols-outlined icon-filled text-[48px]" aria-hidden="true">
            sports_cricket
          </span>
        </div>

        <div className="flex flex-col items-center gap-2">
          <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-on-primary tracking-tight">
            CricArena
          </h1>
          <p className="font-body text-body-lg text-on-primary/90">Live local cricket. Every ball.</p>
        </div>

        <div className="flex items-center gap-3 mt-2">
          <button
            type="button"
            onClick={() => navigate({ screen: 'onboarding' })}
            className="px-5 py-2.5 rounded-md bg-light-surface text-primary font-body text-label-lg hover:bg-light-surface-subtle transition-colors cursor-pointer shadow-sm"
          >
            Personalise feed
          </button>
          <button
            type="button"
            onClick={() => navigate({ screen: 'matches' })}
            className="px-5 py-2.5 rounded-md border border-on-primary/40 text-on-primary font-body text-label-lg hover:bg-on-primary/10 transition-colors cursor-pointer"
          >
            Go to Matches
          </button>
        </div>
      </section>

      <footer className="flex flex-col items-center gap-4 w-full max-w-[240px]">
        <div
          className="w-full h-1.5 rounded-full bg-on-primary/20 overflow-hidden"
          role="progressbar"
          aria-label="Loading CricArena"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-amber-highlight transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="font-body text-label-sm text-on-primary/80">Loading live matchday feeds</span>
      </footer>
    </main>
  );
};
