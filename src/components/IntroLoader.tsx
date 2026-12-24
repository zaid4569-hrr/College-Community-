import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

const INTRO_SEEN_KEY = 'it_srpce_intro_seen_v1';

/**
 * First-load intro splash animation featuring the Innovative Titans emblem
 * with staggered letter reveal and a purple-lime energy bar.
 */
export function IntroLoader() {
  const { theme } = useTheme();
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !sessionStorage.getItem(INTRO_SEEN_KEY);
  });

  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => {
      sessionStorage.setItem(INTRO_SEEN_KEY, '1');
      setVisible(false);
    }, 4000);
    return () => clearTimeout(timer);
  }, [visible]);

  const mainInk = theme === 'dark' ? '#FFFFFF' : '#0B0F1A';
  const subInk = theme === 'dark' ? '#CBD5E1' : '#475569';
  const titleLetters = 'TITANS'.split('');

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03, transition: { duration: 0.38, ease: 'easeInOut' } }}
          className="no-print fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#F4F7FB] dark:bg-[#070B14]"
          aria-hidden="true"
        >
          {/* Ambient glow behind logo */}
          <motion.div
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1.15 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="pointer-events-none absolute h-64 w-64 rounded-full bg-gradient-to-tr from-[#7C3AED]/20 via-[#A3E635]/15 to-transparent blur-3xl"
          />

          <div className="relative flex items-center gap-4">
            <motion.svg
              viewBox="0 0 68 48"
              className="h-14 w-20 sm:h-16 sm:w-22"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            >
              <motion.path
                d="M5 7H63L55 17H39V41H29V17H13L5 7Z"
                fill={mainInk}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.08 }}
              />
              <motion.path
                d="M7 31H24V41H2L7 31Z"
                fill="#7C3AED"
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ type: 'spring', stiffness: 280, damping: 20, delay: 0.22 }}
              />
              <motion.path
                d="M44 31H61L66 41H44V31Z"
                fill="#7C3AED"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ type: 'spring', stiffness: 280, damping: 20, delay: 0.22 }}
              />
            </motion.svg>

            <motion.div
              className="w-[3px] rounded-full bg-gradient-to-b from-[#A3E635] via-[#7C3AED] to-[#7C3AED]"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 52, opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.28 }}
            />

            <div className="flex flex-col leading-none">
              <motion.span
                initial={{ opacity: 0, letterSpacing: '0.5em' }}
                animate={{ opacity: 1, letterSpacing: '0.32em' }}
                transition={{ duration: 0.55, delay: 0.3 }}
                className="text-xs font-bold uppercase"
                style={{ color: subInk }}
              >
                INNOVATIVE
              </motion.span>
              <div className="mt-1 flex items-center">
                {titleLetters.map((char, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ opacity: 0, y: 12, scale: 0.85 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      type: 'spring',
                      stiffness: 360,
                      damping: 22,
                      delay: 0.38 + idx * 0.055,
                    }}
                    className="text-2xl font-black tracking-tight sm:text-3xl"
                    style={{ color: mainInk }}
                  >
                    {char}
                  </motion.span>
                ))}
              </div>
            </div>
          </div>

          {/* Energy Scanline Bar (4s) */}
          <div className="mt-6 h-1 w-48 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: '0%' }}
              transition={{ duration: 3.6, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
              className="h-full w-full rounded-full bg-gradient-to-r from-[#7C3AED] via-[#A3E635] to-[#7C3AED]"
            />
          </div>

          <motion.p
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.55 }}
            className="mt-2.5 text-[10px] font-bold uppercase tracking-[0.26em] text-[#7C3AED] dark:text-[#A3E635]"
          >
            SRPCE · Tech &amp; Innovation Community
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
