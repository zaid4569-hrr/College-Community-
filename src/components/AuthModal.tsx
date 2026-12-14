import { useState, useEffect, useRef } from 'react';
import { Lock, ShieldAlert, Sparkles, UserCheck, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { signInSchema, signUpSchema } from '../lib/security';
import { EmailNotVerifiedError, VerificationSentResult } from '../services/auth';

const BRANCHES = [
  'Computer Science & Engineering',
  'Information Technology',
  'Electronics & Telecommunication',
  'Artificial Intelligence & Data Science',
  'Mechanical Engineering',
  'Civil Engineering',
];

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

export function AuthModal() {
  const {
    authModalOpen,
    authModalMode,
    closeAuthModal,
    signIn,
    signInWithGoogle,
    signUp,
    demoLogin,
  } = useApp();

  const [mode, setMode] = useState<'signin' | 'signup'>(authModalMode);
  const [error, setError] = useState<string>('');
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  // Form fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [branch, setBranch] = useState(BRANCHES[0]);
  const [year, setYear] = useState(YEARS[1]);
  const [enrollmentNo, setEnrollmentNo] = useState('');
  const [phone, setPhone] = useState('');

  useEffect(() => {
    setMode(authModalMode);
    setError('');
  }, [authModalMode, authModalOpen]);

  useEffect(() => {
    if (authModalOpen) {
      closeBtnRef.current?.focus();
    }
  }, [authModalOpen]);

  if (!authModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      if (mode === 'signin') {
        const parsed = signInSchema.safeParse({ email, password });
        if (!parsed.success) {
          setError(parsed.error.issues[0]?.message || 'Invalid credentials');
          return;
        }
        await signIn(parsed.data.email, parsed.data.password);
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
        await signUp({
          fullName: parsed.data.fullName,
          email: parsed.data.email,
          password: parsed.data.password,
          branch: parsed.data.branch,
          year: parsed.data.year,
          enrollmentNo: parsed.data.enrollmentNo,
          phone: parsed.data.phone,
        });
      }
    } catch (err) {
      if (err instanceof VerificationSentResult || err instanceof EmailNotVerifiedError) {
        setError(err.message);
        setMode('signin');
        return;
      }
      setError(err instanceof Error ? err.message : 'Authentication failed');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="relative w-full max-w-md max-h-[92vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <button
          ref={closeBtnRef}
          type="button"
          onClick={closeAuthModal}
          aria-label="Close authentication modal"
          className="absolute right-4 top-4 rounded-full p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#0F172A]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
            <Lock className="h-3 w-3 text-[#7C3AED]" aria-hidden="true" />
            SRPCE · RBAC Protected Session
          </span>
          <h2 id="auth-modal-title" className="mt-3 text-2xl font-extrabold tracking-tight text-[#0F172A]">
            {mode === 'signin' ? 'Welcome back, Titan' : 'Join Innovative Titans'}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {mode === 'signin'
              ? 'Sign in with your srpce.ac.in email to access events & your Titan ID.'
              : 'Create your SRPCE community profile to register for hackathons & workshops.'}
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="mb-5 grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-50 p-1">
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
            Join Community
          </button>
        </div>

        {/* Google & Student Quick Preview */}
        <div className="mb-5 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <button
            type="button"
            onClick={async () => {
              setError('');
              try {
                await signInWithGoogle();
              } catch (err) {
                setError(
                  err instanceof Error ? err.message : 'Google Sign-In failed'
                );
              }
            }}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-[#0F172A] hover:bg-slate-100"
          >
            Continue with Google
          </button>
          <button
            type="button"
            onClick={() => demoLogin('member')}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#0F172A]"
          >
            <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
            Quick Preview as Student Member
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700"
          >
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'signup' && (
            <div>
              <label htmlFor="auth-fullname" className="block text-xs font-semibold text-slate-700 mb-1">
                Full Name
              </label>
              <input
                id="auth-fullname"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Aarav Deshmukh"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#7C3AED] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-semibold text-slate-700 mb-1">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#7C3AED] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-xs font-semibold text-slate-700 mb-1">
              Password (min. 8 characters)
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#7C3AED] focus:outline-none"
            />
          </div>

          {mode === 'signup' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="auth-branch" className="block text-xs font-semibold text-slate-700 mb-1">
                    Branch
                  </label>
                  <select
                    id="auth-branch"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-medium text-[#0F172A] focus:border-[#7C3AED] focus:outline-none"
                  >
                    {BRANCHES.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="auth-year" className="block text-xs font-semibold text-slate-700 mb-1">
                    Academic Year
                  </label>
                  <select
                    id="auth-year"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-medium text-[#0F172A] focus:border-[#7C3AED] focus:outline-none"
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
                  <label htmlFor="auth-enroll" className="block text-xs font-semibold text-slate-700 mb-1">
                    Enrollment / Roll No.
                  </label>
                  <input
                    id="auth-enroll"
                    type="text"
                    required
                    value={enrollmentNo}
                    onChange={(e) => setEnrollmentNo(e.target.value)}
                    placeholder="SRPCE25CSE042"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#7C3AED] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="auth-phone" className="block text-xs font-semibold text-slate-700 mb-1">
                    WhatsApp / Phone
                  </label>
                  <input
                    id="auth-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#7C3AED] focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F172A] py-3 text-sm font-bold text-white transition hover:bg-slate-800"
          >
            <Sparkles className="h-4 w-4 text-[#C4B5FD]" aria-hidden="true" />
            {mode === 'signin' ? 'Sign In to Innovative Titans' : 'Create Titan Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
