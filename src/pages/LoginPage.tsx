import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { ThemeSwitch } from '../components/unlumen-ui/theme-switch';
import { useApp } from '../context/AppContext';
import {
  evaluatePasswordStrength,
  signInSchema,
  signUpSchema,
} from '../lib/security';
import {
  authService,
  EmailNotVerifiedError,
  VerificationSentResult,
} from '../services/auth';

const INPUT_CLASS =
  'input-animated w-full rounded-xl border border-slate-300/90 bg-white/90 px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#7C3AED] focus:outline-none dark:border-white/15 dark:bg-slate-950/75 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#A78BFA]';

export function LoginPage() {
  const { user, signIn, signInWithGoogle, signUp } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'signin';
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [error, setError] = useState('');
  const [infoNotice, setInfoNotice] = useState('');
  const [needsVerify, setNeedsVerify] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);

  // Fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneDigits, setPhoneDigits] = useState('');
  const [dpdpAccepted, setDpdpAccepted] = useState(false);

  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const strength = evaluatePasswordStrength(password);

  const strengthBarColor =
    strength.score === 0
      ? 'bg-slate-200 dark:bg-slate-700'
      : strength.score === 1
        ? 'bg-red-500'
        : strength.score === 2
          ? 'bg-amber-500'
          : strength.score === 3
            ? 'bg-[#A3E635]'
            : 'bg-emerald-500';

  const handleForgotPassword = async () => {
    setError('');
    setInfoNotice('');
    setResetBusy(true);
    try {
      const msg = await authService.sendPasswordReset(email);
      setInfoNotice(msg);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send reset link');
    } finally {
      setResetBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoNotice('');
    setNeedsVerify(false);

    try {
      if (mode === 'signin') {
        const parsed = signInSchema.safeParse({ email, password });
        if (!parsed.success) {
          setError(parsed.error.issues[0]?.message || 'Invalid credentials');
          return;
        }
        await signIn(parsed.data.email, parsed.data.password);
        navigate('/dashboard');
      } else {
        if (!dpdpAccepted) {
          setError('Please confirm age/parental consent and accept the Privacy Policy & Terms.');
          return;
        }
        const formattedPhone = `+91${phoneDigits}`;
        const parsed = signUpSchema.safeParse({
          fullName,
          email,
          password,
          phone: formattedPhone,
        });
        if (!parsed.success) {
          setError(parsed.error.issues[0]?.message || 'Please check your inputs');
          return;
        }
        await signUp({
          fullName: parsed.data.fullName,
          email: parsed.data.email,
          password: parsed.data.password,
          branch: 'Not set',
          year: 'Not set',
          phone: parsed.data.phone,
        });
        navigate('/dashboard');
      }
    } catch (err) {
      if (err instanceof VerificationSentResult) {
        setInfoNotice(err.message);
        setMode('signin');
        return;
      }
      if (err instanceof EmailNotVerifiedError) {
        setNeedsVerify(true);
        setError(err.message);
        return;
      }
      setError(err instanceof Error ? err.message : 'Authentication failed');
    }
  };

  return (
    <div className="hero-mesh relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-4 py-4">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#7C3AED]/16 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-[#A3E635]/12 blur-3xl"
      />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className={`relative z-10 w-full transition-all duration-300 ${
          mode === 'signup' ? 'max-w-xl' : 'max-w-lg'
        }`}
      >
        <div className="mb-3 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/80 px-3.5 py-1.5 text-xs font-bold text-[#0F172A] backdrop-blur-md transition hover:bg-white dark:border-white/15 dark:bg-white/10 dark:text-white dark:hover:bg-white/15"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Innovative Titans
          </Link>
          <ThemeSwitch />
        </div>

        {/* Glassmorphic Auth Card */}
        <div className="rounded-3xl border border-white/80 bg-white/85 p-5 shadow-2xl backdrop-blur-2xl sm:p-6 dark:border-white/15 dark:bg-[#0D1322]/88">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <Link
                to="/"
                aria-label="Go to Innovative Titans Home"
                className="rounded-lg transition hover:opacity-85 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]"
              >
                <BrandLogo variant="auto" compact />
              </Link>
              <div>
                <h1 className="text-lg font-extrabold tracking-tight text-[#0F172A] dark:text-white sm:text-xl">
                  {mode === 'signin' ? 'Sign in to your account' : 'Create your Titan account'}
                </h1>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  {mode === 'signin'
                    ? 'Access SRPCE hackathons, workshops & your Titan ID.'
                    : 'Register quickly; add your branch & academic year later in Profile.'}
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white/85 px-2.5 py-1 text-[10px] font-bold text-slate-600 dark:border-white/15 dark:bg-white/5 dark:text-slate-300">
              <Lock className="h-3 w-3 text-[#7C3AED] dark:text-[#A78BFA]" />
              Firebase Auth
            </span>
          </div>

          {/* Upper Mode Toggle: Lime in Light mode, Purple in Dark mode */}
          <div className="mt-4 grid grid-cols-2 rounded-xl border border-slate-200/80 bg-slate-100/80 p-1 dark:border-white/10 dark:bg-white/5">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setError('');
                setInfoNotice('');
              }}
              className={`rounded-lg py-2 text-xs font-extrabold transition ${
                mode === 'signin'
                  ? 'bg-[#A3E635] text-[#0F172A] shadow-sm dark:bg-[#7C3AED] dark:text-white'
                  : 'text-slate-600 hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError('');
                setInfoNotice('');
              }}
              className={`rounded-lg py-2 text-xs font-extrabold transition ${
                mode === 'signup'
                  ? 'bg-[#A3E635] text-[#0F172A] shadow-sm dark:bg-[#7C3AED] dark:text-white'
                  : 'text-slate-600 hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* First-Priority Centered Google OAuth Button at Top */}
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={async () => {
                setError('');
                try {
                  await signInWithGoogle();
                  navigate('/dashboard');
                } catch (err) {
                  setError(
                    err instanceof Error ? err.message : 'Google Sign-In failed'
                  );
                }
              }}
              className="btn-animated inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-slate-300/90 bg-white px-6 py-2.5 text-xs font-bold text-[#0F172A] shadow-xs transition hover:border-[#7C3AED]/50 hover:bg-slate-50 dark:border-white/20 dark:bg-white/10 dark:text-white dark:hover:bg-white/15"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              Continue with Google
            </button>
          </div>

          <div className="my-3.5 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              or continue with email
            </span>
            <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
          </div>

          {infoNotice && (
            <div
              role="status"
              className="mb-3 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50/90 p-2.5 text-xs font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-200"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{infoNotice}</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-3 space-y-2 rounded-xl border border-red-200 bg-red-50/90 p-2.5 text-xs font-medium text-red-700 dark:border-red-500/30 dark:bg-red-950/50 dark:text-red-200"
            >
              <div className="flex items-start gap-2">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
              {needsVerify && (
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await authService.resendVerificationEmail(email, password);
                      setError('');
                      setNeedsVerify(false);
                      setInfoNotice(
                        `Verification link resent to ${email}. Check your inbox & spam folder.`
                      );
                    } catch (e) {
                      setError(
                        e instanceof Error ? e.message : 'Could not resend email'
                      );
                    }
                  }}
                  className="rounded-full bg-[#7C3AED] px-3 py-1 text-[11px] font-bold text-white"
                >
                  Resend Verification Email
                </button>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === 'signup' ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="login-fullname"
                    className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Full Name
                  </label>
                  <input
                    id="login-fullname"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Aarav Deshmukh"
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label
                    htmlFor="login-email"
                    className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Email Address
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label
                    htmlFor="login-phone"
                    className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Mobile Number (+91)
                  </label>
                  <div className="flex items-center overflow-hidden rounded-xl border border-slate-300/90 bg-white/90 focus-within:border-[#7C3AED] focus-within:ring-2 focus-within:ring-[#7C3AED]/20 dark:border-white/15 dark:bg-slate-950/75">
                    <span className="shrink-0 border-r border-slate-200 bg-slate-100 px-3 py-2.5 text-xs font-extrabold text-[#0F172A] dark:border-white/10 dark:bg-white/10 dark:text-white">
                      +91
                    </span>
                    <input
                      id="login-phone"
                      type="tel"
                      inputMode="numeric"
                      required
                      maxLength={10}
                      pattern="[6-9][0-9]{9}"
                      value={phoneDigits}
                      onChange={(e) =>
                        setPhoneDigits(e.target.value.replace(/\D/g, '').slice(0, 10))
                      }
                      placeholder="10-digit number"
                      className="w-full bg-transparent px-3 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none dark:text-white dark:placeholder:text-slate-500"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Password (min. 8 characters)
                  </label>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 8 characters"
                      className={`${INPUT_CLASS} pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0F172A] dark:hover:text-white"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div>
                  <label
                    htmlFor="login-email"
                    className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Email Address
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label
                      htmlFor="login-password"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      disabled={resetBusy}
                      onClick={handleForgotPassword}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#7C3AED] hover:underline disabled:opacity-60 dark:text-[#C4B5FD]"
                    >
                      <KeyRound className="h-3 w-3" />
                      {resetBusy ? 'Sending link...' : 'Forgot password?'}
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className={`${INPUT_CLASS} pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0F172A] dark:hover:text-white"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </>
            )}

            {/* Password Strength Checker (when typing password in signup) */}
            {mode === 'signup' && password.length > 0 && (
              <div className="rounded-xl border border-slate-200/80 bg-white/80 p-2.5 dark:border-white/10 dark:bg-white/5">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="text-slate-600 dark:text-slate-300">Password Strength</span>
                  <span
                    className={
                      strength.score <= 1
                        ? 'text-red-500'
                        : strength.score === 2
                          ? 'text-amber-500'
                          : 'text-emerald-500'
                    }
                  >
                    {strength.label}
                  </span>
                </div>
                <div className="mt-1 grid grid-cols-4 gap-1">
                  {[1, 2, 3, 4].map((lvl) => (
                    <div
                      key={lvl}
                      className={`h-1.5 rounded-full transition-all ${
                        strength.score >= lvl ? strengthBarColor : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                    />
                  ))}
                </div>
                <ul className="mt-1.5 grid grid-cols-2 gap-x-2 gap-y-0.5 text-[10px] text-slate-600 sm:grid-cols-4 dark:text-slate-300">
                  <li className="flex items-center gap-1">
                    {strength.checks.minLength ? (
                      <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                    ) : (
                      <Circle className="h-3 w-3 text-slate-300 dark:text-slate-600" />
                    )}
                    8+ chars
                  </li>
                  <li className="flex items-center gap-1">
                    {strength.checks.hasUpper ? (
                      <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                    ) : (
                      <Circle className="h-3 w-3 text-slate-300 dark:text-slate-600" />
                    )}
                    Uppercase
                  </li>
                  <li className="flex items-center gap-1">
                    {strength.checks.hasNumber ? (
                      <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                    ) : (
                      <Circle className="h-3 w-3 text-slate-300 dark:text-slate-600" />
                    )}
                    Number
                  </li>
                  <li className="flex items-center gap-1">
                    {strength.checks.hasSpecial ? (
                      <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                    ) : (
                      <Circle className="h-3 w-3 text-slate-300 dark:text-slate-600" />
                    )}
                    Symbol
                  </li>
                </ul>
              </div>
            )}

            {mode === 'signup' && (
              <label className="flex items-start gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 text-[11px] text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={dpdpAccepted}
                  onChange={(e) => setDpdpAccepted(e.target.checked)}
                  className="mt-0.5 h-3.5 w-3.5 rounded accent-[#7C3AED]"
                  required
                />
                <span>
                  I confirm I am <strong>18+</strong> (or have parent/guardian consent under
                  India&apos;s DPDP Act 2023) and agree to the{' '}
                  <Link to="/privacy" className="font-bold text-[#7C3AED] hover:underline dark:text-[#A3E635]">
                    Privacy Policy
                  </Link>{' '}
                  and{' '}
                  <Link to="/terms" className="font-bold text-[#7C3AED] hover:underline dark:text-[#A3E635]">
                    Terms
                  </Link>
                  .
                </span>
              </label>
            )}

            <button
              type="submit"
              className="btn-animated mt-1 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#7C3AED] py-2.5 text-sm font-bold text-white shadow-[0_6px_20px_rgba(124,58,237,0.38)] transition hover:bg-[#6D28D9]"
            >
              <Sparkles className="h-4 w-4 text-[#A3E635]" />
              {mode === 'signin' ? 'Sign In' : 'Create Titan Account'}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
