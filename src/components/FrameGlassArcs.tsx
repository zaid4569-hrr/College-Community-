import { motion } from 'framer-motion';

interface FrameGlassArcsProps {
  position?: 'top-hero' | 'bottom-footer';
}

/**
 * Silent-moving translucent glass orbital & fan arcs.
 * Rendered at the top hero (first) and above the footer (last).
 */
export function FrameGlassArcs({ position = 'top-hero' }: FrameGlassArcsProps) {
  if (position === 'bottom-footer') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none relative h-36 w-full overflow-hidden sm:h-44"
      >
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-center">
          <motion.div
            animate={{ scaleY: [1, 1.04, 1], opacity: [0.65, 0.85, 0.65] }}
            transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -bottom-24 h-64 w-[520px] -translate-x-28 -rotate-12 rounded-t-full border border-lime-400/30 bg-gradient-to-t from-purple-600/15 via-violet-500/10 to-transparent shadow-[inset_0_2px_20px_rgba(163,230,53,0.18)] backdrop-blur-xs"
          />
          <motion.div
            animate={{ scaleY: [1, 1.05, 1], opacity: [0.7, 0.9, 0.7] }}
            transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
            className="absolute -bottom-24 h-72 w-[360px] -translate-x-10 -rotate-6 rounded-t-full border border-purple-400/40 bg-gradient-to-t from-purple-600/20 via-indigo-500/10 to-transparent shadow-[inset_0_2px_22px_rgba(167,139,250,0.25)] backdrop-blur-xs"
          />
          <motion.div
            animate={{ scaleY: [1, 1.06, 1] }}
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -bottom-24 h-72 w-[260px] rounded-t-full border border-purple-300/45 bg-gradient-to-t from-purple-600/25 via-violet-500/12 to-transparent shadow-[inset_0_2px_24px_rgba(196,181,253,0.3)] backdrop-blur-xs"
          />
          <motion.div
            animate={{ scaleY: [1, 1.05, 1], opacity: [0.7, 0.9, 0.7] }}
            transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
            className="absolute -bottom-24 h-72 w-[360px] translate-x-10 rotate-6 rounded-t-full border border-purple-400/40 bg-gradient-to-t from-purple-600/20 via-indigo-500/10 to-transparent shadow-[inset_0_2px_22px_rgba(167,139,250,0.25)] backdrop-blur-xs"
          />
          <motion.div
            animate={{ scaleY: [1, 1.04, 1], opacity: [0.65, 0.85, 0.65] }}
            transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
            className="absolute -bottom-24 h-64 w-[520px] translate-x-28 rotate-12 rounded-t-full border border-lime-400/30 bg-gradient-to-t from-purple-600/15 via-violet-500/10 to-transparent shadow-[inset_0_2px_20px_rgba(163,230,53,0.18)] backdrop-blur-xs"
          />
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Outer Glass Arc */}
      <motion.div
        animate={{ y: [0, -14, 0], x: [0, 8, 0], scale: [1, 1.02, 1] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -right-28 -top-16 h-[420px] w-[420px] rounded-full border border-purple-400/22 bg-gradient-to-b from-lime-400/8 via-purple-600/8 to-transparent shadow-[inset_0_2px_28px_rgba(163,230,53,0.16)] backdrop-blur-[2px] sm:h-[540px] sm:w-[540px] dark:border-lime-300/18 dark:from-lime-400/8 dark:via-purple-700/14"
      />
      {/* Middle Glass Arc */}
      <motion.div
        animate={{ y: [0, 12, 0], x: [0, -10, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -right-16 top-24 h-[340px] w-[340px] rounded-full border border-purple-400/22 bg-gradient-to-b from-purple-300/10 via-violet-500/8 to-transparent shadow-[inset_0_2px_24px_rgba(167,139,250,0.18)] backdrop-blur-[2px] sm:h-[440px] sm:w-[440px] dark:border-purple-300/18 dark:via-purple-600/14"
      />
      {/* Inner Foreground Arc */}
      <motion.div
        animate={{ y: [0, -10, 0], scale: [1, 1.03, 1] }}
        transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -right-8 top-56 h-[260px] w-[260px] rounded-full border border-purple-300/25 bg-gradient-to-b from-purple-500/10 via-indigo-700/8 to-transparent shadow-[inset_0_2px_20px_rgba(124,58,237,0.18)] backdrop-blur-[2px] sm:h-[340px] sm:w-[340px] dark:border-purple-200/18 dark:via-purple-700/18"
      />
    </div>
  );
}
