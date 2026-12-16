import React, { useState } from 'react';
import { Icon } from '../../components/Icon';
import { CRICKET_GROUND_BG_URL } from '../../data/initialData';
import { useArena } from '../../context/ArenaContext';

export function LoginPage() {
  const { login } = useArena();
  const [identifier, setIdentifier] = useState('arjun.mehta@cricarena.in');
  const [password, setPassword] = useState('cricarena2026');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorVisible, setErrorVisible] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || password.length < 6 || password === 'incorrect-pass') {
      setErrorVisible(true);
      return;
    }
    setErrorVisible(false);
    login();
  };

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-center p-6 bg-background overflow-hidden">
      <img
        src={CRICKET_GROUND_BG_URL}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none"
      />

      <main className="relative z-10 w-full max-w-md">
        <div className="bg-surface border border-outline-variant rounded p-8 shadow-md flex flex-col gap-6">
          <header className="flex flex-col items-center text-center gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded bg-primary text-on-primary flex items-center justify-center shrink-0 shadow-sm">
                <Icon name="sports_cricket" className="text-[24px]" />
              </div>
              <div className="flex flex-col items-start text-left">
                <span className="font-headline text-headline-md text-on-surface leading-tight">CricArena</span>
                <span className="font-body text-label-sm text-on-surface-variant">Admin Console</span>
              </div>
            </div>
            <div className="flex flex-col gap-1 pt-1">
              <h1 className="font-headline text-headline-lg text-on-surface">Sign in to your account</h1>
              <p className="font-body text-body-md text-on-surface-variant">
                Manage tournaments, fixtures, and live match scoring.
              </p>
            </div>
          </header>

          {errorVisible && (
            <div
              role="alert"
              className="bg-red-container border border-wicket-red text-on-red-container rounded p-3.5 flex items-start gap-2.5"
            >
              <Icon name="error" className="text-[20px] text-wicket-red shrink-0 mt-0.5" />
              <div className="flex flex-col gap-0.5">
                <span className="font-body text-label-md text-on-red-container">Invalid credentials</span>
                <span className="font-body text-body-sm text-on-red-container">
                  Email/mobile number or password is incorrect. Please try again.
                </span>
              </div>
            </div>
          )}

          {forgotSent && (
            <div
              role="status"
              className="bg-primary-container border border-primary text-on-primary-container rounded p-3.5 flex items-start gap-2.5"
            >
              <Icon name="mark_email_read" className="text-[20px] text-primary shrink-0 mt-0.5" />
              <span className="font-body text-body-sm">
                Password reset instructions have been sent to {identifier || 'your registered email'}.
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="login-identifier" className="font-body text-label-md text-on-surface">
                Email or mobile number
              </label>
              <input
                id="login-identifier"
                name="identifier"
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  if (errorVisible) setErrorVisible(false);
                }}
                placeholder="name@league.org or +91 98765 43210"
                className={`w-full px-3.5 py-2.5 rounded border bg-surface text-body-md font-body text-on-surface placeholder:text-on-surface-variant tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary ${
                  errorVisible ? 'border-wicket-red' : 'border-outline-variant'
                }`}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="login-password" className="font-body text-label-md text-on-surface">
                Password
              </label>
              <div className="relative flex items-center">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errorVisible) setErrorVisible(false);
                  }}
                  placeholder="Enter your password"
                  className={`w-full pl-3.5 pr-11 py-2.5 rounded border bg-surface text-body-md font-body text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary ${
                    errorVisible ? 'border-wicket-red' : 'border-outline-variant'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="absolute right-2 w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-subtle transition-colors duration-state-change cursor-pointer"
                >
                  <Icon name={showPassword ? 'visibility_off' : 'visibility'} />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <label htmlFor="remember-me" className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  id="remember-me"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded-sm border-outline-variant text-primary focus:ring-primary"
                />
                <span className="font-body text-body-md text-on-surface">Remember me</span>
              </label>

              <button
                type="button"
                onClick={() => setForgotSent(true)}
                className="font-body text-label-md text-primary hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              className="w-full mt-2 inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change shadow-sm cursor-pointer"
            >
              <span className="font-body text-label-lg">Log in</span>
            </button>
          </form>

          <footer className="pt-3 border-t border-outline-variant flex items-center justify-between gap-2 text-center">
            <p className="font-body text-body-sm text-on-surface-variant">
              Authorized tournament organizers &amp; match referees only.
            </p>
            <button
              type="button"
              onClick={() => {
                setPassword('incorrect-pass');
                setErrorVisible(true);
              }}
              className="font-body text-body-sm text-on-surface-variant hover:text-on-surface underline shrink-0 cursor-pointer"
            >
              Test error
            </button>
          </footer>
        </div>
      </main>
    </div>
  );
}
