import { Link } from 'react-router-dom';
import { Lock, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function MemberRoute({ children }: { children: React.ReactNode }) {
  const { user } = useApp();

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs">
          <Lock className="mx-auto h-10 w-10 text-[#7C3AED]" />
          <h1 className="mt-4 text-2xl font-extrabold text-[#0F172A]">
            Member Sign-In Required
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Please sign in with your account to view your Digital Titan Pass and event
            confirmations.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/login"
              className="rounded-full bg-[#0F172A] px-6 py-2.5 text-sm font-bold text-white"
            >
              Go to Sign In
            </Link>
            <Link
              to="/"
              className="rounded-full border border-slate-300 px-6 py-2.5 text-sm font-bold text-slate-700"
            >
              Go Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, role } = useApp();

  if (!user || role !== 'admin') {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="rounded-3xl border border-red-200 bg-white p-8 shadow-xs">
          <ShieldAlert className="mx-auto h-10 w-10 text-red-600" />
          <h1 className="mt-4 text-2xl font-extrabold text-[#0F172A]">
            403 · Access Restricted
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            You do not have administrator permissions to view this page.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/login"
              className="rounded-full bg-[#0F172A] px-6 py-2.5 text-sm font-bold text-white"
            >
              Sign In
            </Link>
            <Link
              to="/"
              className="rounded-full border border-slate-300 px-6 py-2.5 text-sm font-bold text-slate-700"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
