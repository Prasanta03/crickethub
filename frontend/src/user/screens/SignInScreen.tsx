import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';

export const SignInScreen: React.FC = () => {
  const { navigate, signInWithPhone } = useApp();
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [countryCode, setCountryCode] = useState('+91');
  const [mobile, setMobile] = useState('98765 43210');
  const [otp, setOtp] = useState(['4', '8', '2', '9']);
  const [secondsLeft, setSecondsLeft] = useState(28);
  const [errorMsg, setErrorMsg] = useState('');
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (step !== 'otp' || secondsLeft <= 0) return;
    const t = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [step, secondsLeft]);

  const [submitting, setSubmitting] = useState(false);

  const handleSendOtp = async () => {
    if (mobile.replace(/\D/g, '').length < 7) {
      setErrorMsg('Please enter a valid mobile number.');
      return;
    }
    setErrorMsg('');
    setSubmitting(true);
    const fullPhone = `${countryCode} ${mobile.trim()}`;
    try {
      const res = await fetch('/api/user/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: fullPhone }),
      });
      if (res.ok) {
        const data = (await res.json()) as { devOtp?: string };
        if (data.devOtp && data.devOtp.length === 4) {
          setOtp(data.devOtp.split(''));
        }
      }
    } catch {
      // Offline fallback keeps demo OTP
    } finally {
      setSubmitting(false);
      setSecondsLeft(28);
      setStep('otp');
    }
  };

  const handleOtpChange = (index: number, val: string) => {
    const digit = val.replace(/\D/g, '').slice(-1);
    const next = [...otp];
    next[index] = digit;
    setOtp(next);
    if (digit && index < 3) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleVerify = async () => {
    if (otp.some((d) => !d)) {
      setErrorMsg('Enter all 4 OTP digits.');
      return;
    }
    setErrorMsg('');
    setSubmitting(true);
    const fullPhone = `${countryCode} ${mobile.trim() || '98765 43210'}`;
    try {
      const res = await fetch('/api/user/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: fullPhone, code: otp.join('') }),
      });
      if (res.status === 401) {
        const errData = (await res.json()) as { error?: string };
        setErrorMsg(errData.error || 'Invalid or expired OTP code.');
        setSubmitting(false);
        return;
      }
    } catch {
      // Offline fallback
    }
    setSubmitting(false);
    signInWithPhone(fullPhone);
    navigate({ screen: 'home' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 h-14 px-4 md:px-6 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-md mx-auto h-full flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate({ screen: 'onboarding' })}
            aria-label="Back to favourites"
            className="w-9 h-9 rounded-full bg-light-surface-subtle dark:bg-dark-surface-subtle text-light-on-surface dark:text-dark-on-surface flex items-center justify-center transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
              arrow_back
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate({ screen: 'home' })}
            className="px-3 py-1.5 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-subtle dark:hover:bg-dark-surface-subtle transition-colors cursor-pointer"
          >
            <span className="font-body text-label-lg">Skip</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-md mx-auto px-4 pt-6 pb-8 flex flex-col justify-between gap-6">
        <div className="flex flex-col gap-6">
          <section className="flex flex-col gap-3">
            <div className="w-12 h-12 rounded-md bg-primary text-on-primary flex items-center justify-center">
              <span className="material-symbols-outlined icon-filled text-[26px]" aria-hidden="true">
                sports_cricket
              </span>
            </div>
            <div className="flex flex-col gap-1.5">
              <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                Sign in with mobile
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                Sync your followed teams and match notifications. Optional — you can continue as a guest anytime.
              </p>
            </div>
          </section>

          {step === 'phone' ? (
            <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 flex flex-col gap-4 shadow-sm">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="mobile-number" className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Mobile number
                </label>
                <div className="flex items-center gap-2">
                  <label htmlFor="country-code" className="sr-only">
                    Country code
                  </label>
                  <select
                    id="country-code"
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="w-20 pl-3 pr-2 py-3 rounded bg-light-surface-subtle dark:bg-dark-surface-subtle border border-light-outline-variant dark:border-dark-outline-variant text-body-md font-body text-light-on-surface dark:text-dark-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  >
                    <option value="+91">+91</option>
                    <option value="+44">+44</option>
                    <option value="+61">+61</option>
                    <option value="+1">+1</option>
                  </select>
                  <input
                    id="mobile-number"
                    type="tel"
                    inputMode="numeric"
                    placeholder="98765 43210"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="flex-1 px-3.5 py-3 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-body-lg font-body text-light-on-surface dark:text-dark-on-surface tabular-nums placeholder:text-light-on-surface-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>

              {errorMsg && <p className="text-body-sm text-wicket-red font-medium">{errorMsg}</p>}

              <button
                type="button"
                onClick={handleSendOtp}
                className="w-full py-3.5 px-5 rounded-md bg-primary text-on-primary hover:bg-primary-hover flex items-center justify-center gap-2 transition-colors duration-150 shadow-sm cursor-pointer"
              >
                <span className="font-body text-label-lg">Send OTP</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  sms
                </span>
              </button>
            </section>
          ) : (
            <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 flex flex-col gap-4 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  Code sent to {countryCode} {mobile || '98765 43210'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setStep('phone');
                    setErrorMsg('');
                  }}
                  className="text-primary dark:text-dark-on-primary-container cursor-pointer font-body text-label-md"
                >
                  Change
                </button>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="otp-0" className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Enter 4-digit OTP
                </label>
                <div className="grid grid-cols-4 gap-3 tabular-nums">
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      id={`otp-${i}`}
                      ref={(el) => {
                        otpRefs.current[i] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(i, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Backspace' && !otp[i] && i > 0) {
                          otpRefs.current[i - 1]?.focus();
                        }
                      }}
                      aria-label={`OTP digit ${i + 1}`}
                      className="h-12 text-center rounded bg-light-surface-subtle dark:bg-dark-surface-subtle border border-light-outline-variant dark:border-dark-outline-variant font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  ))}
                </div>
              </div>

              {errorMsg && <p className="text-body-sm text-wicket-red font-medium">{errorMsg}</p>}

              <button
                type="button"
                onClick={handleVerify}
                className="w-full py-3.5 px-5 rounded-md bg-primary text-on-primary hover:bg-primary-hover flex items-center justify-center gap-2 transition-colors duration-150 shadow-sm cursor-pointer"
              >
                <span className="font-body text-label-lg">Verify &amp; continue</span>
              </button>

              <div className="flex items-center justify-center">
                {secondsLeft > 0 ? (
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    Resend OTP in 0:{secondsLeft < 10 ? `0${secondsLeft}` : secondsLeft}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSecondsLeft(28)}
                    className="font-body text-label-md text-primary dark:text-dark-on-primary-container cursor-pointer"
                  >
                    Resend OTP
                  </button>
                )}
              </div>
            </section>
          )}
        </div>

        <footer className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => navigate({ screen: 'home' })}
            className="w-full py-3 px-5 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-subtle dark:hover:bg-dark-surface-subtle text-light-on-surface dark:text-dark-on-surface flex items-center justify-center transition-colors duration-150 cursor-pointer"
          >
            <span className="font-body text-label-lg">Continue as guest</span>
          </button>
        </footer>
      </main>
    </div>
  );
};
