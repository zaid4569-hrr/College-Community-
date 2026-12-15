import { motion } from 'framer-motion';

interface FrameGlassArcsProps {
  position?: 'top-hero' | 'bottom-footer';
}

/**
 * 3D rotating & silently breathing translucent glass orbital rings.
 * Rendered at the top hero (first) and above the footer (last).
 */
export function FrameGlassArcs({ position = 'top-hero' }: FrameGlassArcsProps) {
  if (position === 'bottom-footer') {
    return (
      <div
        aria-hidden="true"
        style={{ perspective: '1000px' }}
        className="pointer-events-none relative h-40 w-full overflow-hidden sm:h-48"
      >
        <div
          style={{ transformStyle: 'preserve-3d' }}
          className="absolute inset-x-0 bottom-0 flex items-end justify-center"
        >
          <motion.div
            animate={{ scaleY: [0.96, 1.05, 0.96], rotateY: [-8, 8, -8], opacity: [0.55, 0.85, 0.55] }}
            transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -bottom-24 h-64 w-[540px] -translate-x-28 -rotate-12 rounded-t-full border border-lime-400/30 bg-gradient-to-t from-purple-600/18 via-violet-500/10 to-transparent shadow-[inset_0_2px_22px_rgba(163,230,53,0.16)] backdrop-blur-xs"
          />
          <motion.div
            animate={{ scaleY: [0.98, 1.06, 0.98], rotateX: [0, 14, 0], opacity: [0.65, 0.9, 0.65] }}
            transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
            className="absolute -bottom-24 h-72 w-[380px] -translate-x-10 -rotate-6 rounded-t-full border border-purple-400/40 bg-gradient-to-t from-purple-600/22 via-indigo-500/12 to-transparent shadow-[inset_0_2px_24px_rgba(167,139,250,0.25)] backdrop-blur-xs"
          />
          <motion.div
            animate={{ scaleY: [0.97, 1.07, 0.97], rotateY: [0, 18, 0], opacity: [0.75, 0.95, 0.75] }}
            transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -bottom-24 h-72 w-[260px] rounded-t-full border border-purple-300/45 bg-gradient-to-t from-purple-600/28 via-violet-500/14 to-transparent shadow-[inset_0_2px_26px_rgba(196,181,253,0.3)] backdrop-blur-xs"
          />
          <motion.div
            animate={{ scaleY: [0.98, 1.06, 0.98], rotateX: [0, -14, 0], opacity: [0.65, 0.9, 0.65] }}
            transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
            className="absolute -bottom-24 h-72 w-[380px] translate-x-10 rotate-6 rounded-t-full border border-purple-400/40 bg-gradient-to-t from-purple-600/22 via-indigo-500/12 to-transparent shadow-[inset_0_2px_24px_rgba(167,139,250,0.25)] backdrop-blur-xs"
          />
          <motion.div
            animate={{ scaleY: [0.96, 1.05, 0.96], rotateY: [8, -8, 8], opacity: [0.55, 0.85, 0.55] }}
            transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut', delay: 0.7 }}
            className="absolute -bottom-24 h-64 w-[540px] translate-x-28 rotate-12 rounded-t-full border border-lime-400/30 bg-gradient-to-t from-purple-600/18 via-violet-500/10 to-transparent shadow-[inset_0_2px_22px_rgba(163,230,53,0.16)] backdrop-blur-xs"
          />
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      style={{ perspective: '1100px' }}
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Outer 3D Rotating Orbital Glass Ring */}
      <motion.div
        animate={{
          rotateX: [58, 66, 58],
          rotateY: [-14, 14, -14],
          rotateZ: [0, 360],
        }}
        transition={{
          rotateX: { duration: 16, repeat: Infinity, ease: 'easeInOut' },
          rotateY: { duration: 20, repeat: Infinity, ease: 'easeInOut' },
          rotateZ: { duration: 48, repeat: Infinity, ease: 'linear' },
        }}
        style={{ transformStyle: 'preserve-3d' }}
        className="absolute -right-28 -top-16 h-[440px] w-[440px] rounded-full border-2 border-purple-400/30 bg-gradient-to-b from-lime-400/10 via-purple-600/10 to-transparent shadow-[inset_0_2px_32px_rgba(163,230,53,0.18)] backdrop-blur-[2px] sm:h-[580px] sm:w-[580px] dark:border-lime-300/25"
      />
      {/* Middle 3D Rotating Glass Ring */}
      <motion.div
        animate={{
          rotateX: [42, 54, 42],
          rotateY: [18, -18, 18],
          rotateZ: [360, 0],
        }}
        transition={{
          rotateX: { duration: 14, repeat: Infinity, ease: 'easeInOut' },
          rotateY: { duration: 18, repeat: Infinity, ease: 'easeInOut' },
          rotateZ: { duration: 36, repeat: Infinity, ease: 'linear' },
        }}
        style={{ transformStyle: 'preserve-3d' }}
        className="absolute -right-14 top-20 h-[360px] w-[360px] rounded-full border-2 border-purple-400/30 bg-gradient-to-b from-purple-300/12 via-violet-500/10 to-transparent shadow-[inset_0_2px_28px_rgba(167,139,250,0.22)] backdrop-blur-[2px] sm:h-[460px] sm:w-[460px] dark:border-purple-300/25"
      />
      {/* Inner 3D Foreground Gyro Ring */}
      <motion.div
        animate={{
          rotateX: [25, 40, 25],
          rotateY: [-22, 22, -22],
          rotateZ: [0, 360],
        }}
        transition={{
          rotateX: { duration: 12, repeat: Infinity, ease: 'easeInOut' },
          rotateY: { duration: 15, repeat: Infinity, ease: 'easeInOut' },
          rotateZ: { duration: 28, repeat: Infinity, ease: 'linear' },
        }}
        style={{ transformStyle: 'preserve-3d' }}
        className="absolute -right-4 top-52 h-[270px] w-[270px] rounded-full border-2 border-purple-300/35 bg-gradient-to-b from-purple-500/14 via-indigo-700/10 to-transparent shadow-[inset_0_2px_24px_rgba(124,58,237,0.22)] backdrop-blur-[2px] sm:h-[350px] sm:w-[350px] dark:border-purple-200/25"
      />
    </div>
  );
}
