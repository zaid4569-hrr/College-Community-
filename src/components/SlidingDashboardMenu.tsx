import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  FolderKanban,
  Gauge,
  LogOut,
  QrCode,
  ShieldCheck,
  User,
  Users,
} from 'lucide-react';
import { downloadRuleBookPdf } from '../lib/rulebookPdf';

interface SlidingDashboardMenuProps {
  onClose: () => void;
  onSignOut: () => void;
}

type MenuPanel = 'root' | 'profile' | 'events';

export function SlidingDashboardMenu({
  onClose,
  onSignOut,
}: SlidingDashboardMenuProps) {
  const [panel, setPanel] = useState<MenuPanel>('root');
  const navigate = useNavigate();

  const go = (to: string) => {
    onClose();
    navigate(to);
  };

  return (
    <div className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-2 shadow-2xl backdrop-blur-2xl dark:border-white/15 dark:bg-[#111624]/95">
      <AnimatePresence mode="wait" initial={false}>
        {panel === 'root' && (
          <motion.div
            key="root"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.16 }}
            className="space-y-0.5 text-xs font-semibold text-[#0F172A] dark:text-slate-100"
          >
            <button
              type="button"
              onClick={() => go('/dashboard')}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition hover:bg-purple-50 hover:text-[#7C3AED] dark:hover:bg-white/10"
            >
              <Gauge className="h-4 w-4 text-slate-500 dark:text-slate-400" />
              <span>Dashboard</span>
            </button>

            <button
              type="button"
              onClick={() => setPanel('profile')}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition hover:bg-purple-50 hover:text-[#7C3AED] dark:hover:bg-white/10"
            >
              <span className="flex items-center gap-2.5">
                <User className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                <span>Profile</span>
              </span>
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={() => setPanel('events')}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition hover:bg-purple-50 hover:text-[#7C3AED] dark:hover:bg-white/10"
            >
              <span className="flex items-center gap-2.5">
                <FolderKanban className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                <span>Registrations</span>
              </span>
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={() => {
                downloadRuleBookPdf();
                onClose();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition hover:bg-purple-50 hover:text-[#7C3AED] dark:hover:bg-white/10"
            >
              <BookOpen className="h-4 w-4 text-slate-500 dark:text-slate-400" />
              <span>Rule Book (.pdf)</span>
            </button>

            <button
              type="button"
              onClick={() => go('/privacy')}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition hover:bg-purple-50 hover:text-[#7C3AED] dark:hover:bg-white/10"
            >
              <ShieldCheck className="h-4 w-4 text-slate-500 dark:text-slate-400" />
              <span>Privacy Policy</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onSignOut();
              }}
              className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </motion.div>
        )}

        {panel === 'profile' && (
          <motion.div
            key="profile"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 16 }}
            transition={{ duration: 0.16 }}
            className="space-y-0.5 text-xs font-semibold text-[#0F172A] dark:text-slate-100"
          >
            <button
              type="button"
              onClick={() => setPanel('root')}
              className="flex w-full items-center gap-2 rounded-xl bg-slate-100/80 px-3 py-2 text-left font-bold dark:bg-white/10"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Profile</span>
            </button>

            <button
              type="button"
              onClick={() => go('/dashboard?tab=profile')}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition hover:bg-purple-50 hover:text-[#7C3AED] dark:hover:bg-white/10"
            >
              <User className="h-4 w-4 text-[#7C3AED]" />
              <span>Personal information</span>
            </button>

            <button
              type="button"
              onClick={() => go('/dashboard?tab=teams')}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition hover:bg-purple-50 hover:text-[#7C3AED] dark:hover:bg-white/10"
            >
              <Users className="h-4 w-4 text-[#7C3AED]" />
              <span>Team members</span>
            </button>

            <button
              type="button"
              onClick={() => go('/dashboard?tab=receipts')}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition hover:bg-purple-50 hover:text-[#7C3AED] dark:hover:bg-white/10"
            >
              <Activity className="h-4 w-4 text-[#7C3AED]" />
              <span>Recent activity &amp; receipts</span>
            </button>
          </motion.div>
        )}

        {panel === 'events' && (
          <motion.div
            key="events"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 16 }}
            transition={{ duration: 0.16 }}
            className="space-y-0.5 text-xs font-semibold text-[#0F172A] dark:text-slate-100"
          >
            <button
              type="button"
              onClick={() => setPanel('root')}
              className="flex w-full items-center gap-2 rounded-xl bg-slate-100/80 px-3 py-2 text-left font-bold dark:bg-white/10"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Registrations</span>
            </button>

            <button
              type="button"
              onClick={() => go('/dashboard?tab=overview')}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition hover:bg-purple-50 hover:text-[#7C3AED] dark:hover:bg-white/10"
            >
              <QrCode className="h-4 w-4 text-[#7C3AED]" />
              <span>Active QR Passes</span>
            </button>

            <button
              type="button"
              onClick={() => go('/events')}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition hover:bg-purple-50 hover:text-[#7C3AED] dark:hover:bg-white/10"
            >
              <Calendar className="h-4 w-4 text-[#7C3AED]" />
              <span>Explore Events</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
