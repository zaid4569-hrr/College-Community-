import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Lock,
  ShieldAlert,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  evaluatePasswordStrength,
  signInSchema,
  signUpSchema,
} from '../lib/security';

const BRANCHES = [
  'Computer Science & Engineering',
  'Information Technology',
  'Electronics & Telecommunication',
  'Artificial Intelligence & Data Science',
  'Mechanical Engineering',
  'Civil Engineering',
];

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

export function LoginPage() {
  const { user, signIn, signUp, demoLogin } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'signin';
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [branch, setBranch] = useState(BRANCHES[0]);
  const [year, setYear] = useState(YEARS[1]);
  const [enrollmentNo, setEnrollmentNo] = useState('');
  const [phone, setPhone] = useState('');

  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const strength = evaluatePasswordStrength(password);

  const strengthBarColor =
    strength.score === 0
      ? 'bg-slate-200'
      : strength.score === 1
        ? 'bg-red-500'
        : strength.score === 2
          ? 'bg-amber-500'
          : strength.score === 3
            ? 'bg-lime-500'
            : 'bg-emerald-600';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      if (mode === 'signin') {
        const parsed = signInSchema.safeParse({ email, password });
        if (!parsed.success) {
          setError(parsed.error.issues[0]?.message || 'Invalid credentials');
          return;
        }
        signIn(parsed.data.email, parsed.data.password);
        navigate('/dashboard');
      } else {
        const parsed = signUpSchema.safeParse({
          fullName,
          email,
          password,
          branch,
          year,
          enrollmentNo,
          phone,
        });
        if (!parsed.success) {
          setError(parsed.error.issues[0]?.message || 'Please check your inputs');
          return;
        }
        signUp({
          fullName: parsed.data.fullName,
          email: parsed.data.email,
          branch: parsed.data.branch,
          year: parsed.data.year,
          enrollmentNo: parsed.data.enrollmentNo,
          phone: parsed.data.phone,
        });
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    }
  };

  return (
    <div className="hero-mesh relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-4 py-10">
      {/* Subtle Ambient Glass Orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-16 h-72 w-72 rounded-full bg-[#A3E635]/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-16 h-80 w-80 rounded-full bg-[#7C3AED]/20 blur-3xl"
      />

      <div className="relative z-10 w-full max-w-md">
        <Link
          to="/"
          className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/70 px-3.5 py-1.5 text-xs font-bold text-[#0F172A] backdrop-blur-md transition hover:bg-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Innovative Titans
        </Link>

        {/* Glassmorphic Auth Card */}
        <div className="rounded-3xl border border-white/70 bg-white/75 p-7 shadow-xl backdrop-blur-xl sm:p-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F172A] text-xs font-extrabold text-[#A3E635]">
                IT
              </div>
              <div>
                <p className="text-xs font-extrabold tracking-wider text-[#0F172A]">
                  INNOVATIVE TITANS
                </p>
                <p className="text-[10px] font-semibold text-slate-500">
                  SRPCE · Secure Portal
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white/80 px-2.5 py-1 text-[10px] font-bold text-slate-600">
              <Lock className="h-3 w-3 text-[#7C3AED]" />
              TLS / RBAC
            </span>
          </div>

          <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-[#0F172A]">
            {mode === 'signin' ? 'Sign in to your account' : 'Create your Titan account'}
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            {mode === 'signin'
              ? 'Use your registered personal or college email address.'
              : 'Register with any valid email to join SRPCE hackathons & workshops.'}
          </p>

          {/* Mode Toggle */}
          <div className="mt-5 grid grid-cols-2 rounded-xl border border-slate-200/80 bg-slate-100/80 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setError('');
              }}
              className={`rounded-lg py-2 text-xs font-bold transition ${
                mode === 'signin'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError('');
              }}
              className={`rounded-lg py-2 text-xs font-bold transition ${
                mode === 'signup'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50/90 p-3 text-xs font-medium text-red-700"
            >
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
            {mode === 'signup' && (
              <div>
                <label
                  htmlFor="login-fullname"
                  className="mb-1 block text-xs font-semibold text-slate-700"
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
                  className="w-full rounded-xl border border-slate-300/90 bg-white/90 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#7C3AED] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="login-email"
                className="mb-1 block text-xs font-semibold text-slate-700"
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
                className="w-full rounded-xl border border-slate-300/90 bg-white/90 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#7C3AED] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1 block text-xs font-semibold text-slate-700"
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
                  placeholder="Enter at least 8 characters"
                  className="w-full rounded-xl border border-slate-300/90 bg-white/90 py-2.5 pl-3.5 pr-10 text-sm text-[#0F172A] focus:border-[#7C3AED] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0F172A]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>

              {/* Password Strength Level Checker */}
              {password.length > 0 && (
                <div className="mt-2.5 rounded-xl border border-slate-200/80 bg-white/80 p-3">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="text-slate-600">Password Strength</span>
                    <span
                      className={
                        strength.score <= 1
                          ? 'text-red-600'
                          : strength.score === 2
                            ? 'text-amber-600'
                            : 'text-emerald-700'
                      }
                    >
                      {strength.label}
                    </span>
                  </div>
                  <div className="mt-1.5 grid grid-cols-4 gap-1">
                    {[1, 2, 3, 4].map((lvl) => (
                      <div
                        key={lvl}
                        className={`h-1.5 rounded-full transition-all ${
                          strength.score >= lvl ? strengthBarColor : 'bg-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                  <ul className="mt-2 grid grid-cols-2 gap-1 text-[10px] text-slate-600">
                    <li className="flex items-center gap-1">
                      {strength.checks.minLength ? (
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                      ) : (
                        <Circle className="h-3 w-3 text-slate-300" />
                      )}
                      8+ characters
                    </li>
                    <li className="flex items-center gap-1">
                      {strength.checks.hasUpper ? (
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                      ) : (
                        <Circle className="h-3 w-3 text-slate-300" />
                      )}
                      Uppercase (A–Z)
                    </li>
                    <li className="flex items-center gap-1">
                      {strength.checks.hasNumber ? (
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                      ) : (
                        <Circle className="h-3 w-3 text-slate-300" />
                      )}
                      Number (0–9)
                    </li>
                    <li className="flex items-center gap-1">
                      {strength.checks.hasSpecial ? (
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                      ) : (
                        <Circle className="h-3 w-3 text-slate-300" />
                      )}
                      Symbol (!@#$)
                    </li>
                  </ul>
                </div>
              )}
            </div>

            {mode === 'signup' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="login-branch"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Branch
                    </label>
                    <select
                      id="login-branch"
                      value={branch}
                      onChange={(e) => setBranch(e.target.value)}
                      className="w-full rounded-xl border border-slate-300/90 bg-white/90 px-3 py-2.5 text-xs font-medium text-[#0F172A] focus:border-[#7C3AED] focus:outline-none"
                    >
                      {BRANCHES.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="login-year"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Academic Year
                    </label>
                    <select
                      id="login-year"
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className="w-full rounded-xl border border-slate-300/90 bg-white/90 px-3 py-2.5 text-xs font-medium text-[#0F172A] focus:border-[#7C3AED] focus:outline-none"
                    >
                      {YEARS.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="login-enroll"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Enrollment / Roll No.
                    </label>
                    <input
                      id="login-enroll"
                      type="text"
                      required
                      value={enrollmentNo}
                      onChange={(e) => setEnrollmentNo(e.target.value)}
                      placeholder="SRPCE25CSE042"
                      className="w-full rounded-xl border border-slate-300/90 bg-white/90 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#7C3AED] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="login-phone"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Phone Number
                    </label>
                    <input
                      id="login-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="9876543210"
                      className="w-full rounded-xl border border-slate-300/90 bg-white/90 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#7C3AED] focus:outline-none"
                    />
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F172A] py-3 text-sm font-bold text-white transition hover:bg-slate-800"
            >
              <Sparkles className="h-4 w-4 text-[#A3E635]" />
              {mode === 'signin' ? 'Sign In' : 'Create Titan Account'}
            </button>
          </form>

          {/* Subtle Student Demo Preview (No Admin credentials or /admin route disclosed) */}
          <div className="mt-5 border-t border-slate-200/80 pt-4 text-center">
            <button
              type="button"
              onClick={() => {
                demoLogin('member');
                navigate('/dashboard');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#7C3AED]"
            >
              <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
              Quick Preview as Student Member
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
