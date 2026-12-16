import React, { useEffect, useState } from 'react';
import AdminApp from './admin/App';
import UserApp from './user/App';
import { APP_MODE_EVENT, AppMode, getAppModeFromPath } from './navigation';

export default function App() {
  const [mode, setMode] = useState<AppMode>(() => getAppModeFromPath());

  useEffect(() => {
    const syncFromLocation = () => {
      setMode(getAppModeFromPath());
    };
    const handleModeChange = (event: Event) => {
      const customEvent = event as CustomEvent<AppMode>;
      setMode(customEvent.detail ?? getAppModeFromPath());
    };

    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener(APP_MODE_EVENT, handleModeChange);
    return () => {
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener(APP_MODE_EVENT, handleModeChange);
    };
  }, []);

  useEffect(() => {
    if (mode === 'admin') {
      document.documentElement.classList.remove('dark');
      document.title = 'CricArena Admin — Tournament & Live Scoring Console';
    } else {
      document.title = 'CricArena — Live Local Cricket';
    }
  }, [mode]);

  if (mode === 'admin') {
    return (
      <div className="min-h-screen bg-background text-on-background">
        <AdminApp />
      </div>
    );
  }

  return (
    <div className="cric-user-theme min-h-screen bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
      <UserApp />
    </div>
  );
}
