import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

interface TitanAIBuddyProps {
  visible: boolean;
  chatOpen: boolean;
  onTapBuddy: () => void;
  onHideBuddy: () => void;
}

const BUBBLES = [
  'Patrolling SRPCE! Tap for AI',
  'TitanHack 2026 is live!',
  'Scan complete: All systems nominal',
  'Need help? Tap me!',
];

// Predefined horizontal patrol waypoints (percentage of usable bottom track)
const PATROL_ROUTE = [0.16, 0.42, 0.72, 0.86, 0.56, 0.26];

export function EchoHoodedLogo({
  className = 'h-7 w-7',
  withLegs = false,
  isWalking = false,
}: {
  className?: string;
  withLegs?: boolean;
  isWalking?: boolean;
}) {
  return (
    <svg
      viewBox={withLegs ? '0 0 96 122' : '0 0 96 98'}
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="titanBotBody" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#DCE3EE" />
        </linearGradient>
        <linearGradient id="titanBotBlue" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>

      {/* Antenna */}
      <rect x="46.5" y="10" width="3" height="8" rx="1.5" fill="#94A3B8" />
      <circle cx="48" cy="7" r="5" fill="url(#titanBotBlue)" />
      <rect x="40" y="17" width="16" height="4" rx="2" fill="url(#titanBotBlue)" />

      {/* Left & Right Blue Ear Pods */}
      <rect x="13" y="31" width="7" height="18" rx="3.5" fill="url(#titanBotBlue)" />
      <rect x="76" y="31" width="7" height="18" rx="3.5" fill="url(#titanBotBlue)" />

      {/* Head Shell */}
      <rect
        x="18"
        y="20"
        width="60"
        height="42"
        rx="15"
        fill="url(#titanBotBody)"
        stroke="#CBD5E1"
        strokeWidth="1.2"
      />

      {/* Dark Visor Screen */}
      <rect x="25" y="27" width="46" height="28" rx="10" fill="#0F172A" />

      {/* Happy Glowing Blue Eyes (^ ^) */}
      <path
        d="M 32 37 Q 37 31 42 37"
        fill="none"
        stroke="#60A5FA"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M 54 37 Q 59 31 64 37"
        fill="none"
        stroke="#60A5FA"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Glowing Friendly Smile */}
      <path d="M 38 43 Q 48 53 58 43 Z" fill="#BFDBFE" />

      {/* Left Raised Waving / Blaster Arm */}
      <path
        d="M 28 69 Q 17 69 14 58"
        fill="none"
        stroke="#94A3B8"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <rect
        x="10"
        y="54"
        width="9"
        height="7"
        rx="2.5"
        fill="url(#titanBotBlue)"
        transform="rotate(-28 14 57)"
      />
      <path
        d="M 9 50 C 7 45 12 43 15 47"
        fill="none"
        stroke="#64748B"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Right Arm */}
      <path
        d="M 68 69 Q 79 69 81 80"
        fill="none"
        stroke="#94A3B8"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <rect
        x="75"
        y="75"
        width="9"
        height="7"
        rx="2.5"
        fill="url(#titanBotBlue)"
        transform="rotate(20 79 78)"
      />

      {/* Animated Walking Legs */}
      {withLegs && (
        <g>
          <motion.g
            animate={isWalking ? { rotate: [-18, 18, -18], y: [0, -2, 0] } : { rotate: 0, y: 0 }}
            transition={{ duration: 0.45, repeat: isWalking ? Infinity : 0, ease: 'easeInOut' }}
            style={{ transformOrigin: '39px 90px' }}
          >
            <rect x="35.5" y="89" width="6.5" height="17" rx="3.2" fill="#94A3B8" />
            <rect x="32.5" y="103" width="12.5" height="7" rx="3.5" fill="url(#titanBotBlue)" />
          </motion.g>
          <motion.g
            animate={isWalking ? { rotate: [18, -18, 18], y: [-2, 0, -2] } : { rotate: 0, y: 0 }}
            transition={{ duration: 0.45, repeat: isWalking ? Infinity : 0, ease: 'easeInOut' }}
            style={{ transformOrigin: '57px 90px' }}
          >
            <rect x="54" y="89" width="6.5" height="17" rx="3.2" fill="#94A3B8" />
            <rect x="51" y="103" width="12.5" height="7" rx="3.5" fill="url(#titanBotBlue)" />
          </motion.g>
        </g>
      )}

      {/* Rounded White Torso */}
      <rect
        x="30"
        y="62"
        width="36"
        height="30"
        rx="15"
        fill="url(#titanBotBody)"
        stroke="#CBD5E1"
        strokeWidth="1.2"
      />
    </svg>
  );
}

export function TitanAIBuddy({
  visible,
  chatOpen,
  onTapBuddy,
  onHideBuddy,
}: TitanAIBuddyProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [xPos, setXPos] = useState(160);
  const [facingRight, setFacingRight] = useState(true);
  const [isWalking, setIsWalking] = useState(false);
  const [firing, setFiring] = useState(false);
  const prevXRef = useRef(160);

  useEffect(() => {
    if (!visible || chatOpen) return;

    const computeX = (ratio: number) => {
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
      const minX = vw < 1024 ? 20 : 140;
      const maxX = Math.max(minX + 60, vw - (vw < 1024 ? 90 : 140));
      return Math.round(minX + ratio * (maxX - minX));
    };

    setXPos(computeX(PATROL_ROUTE[0]));

    let walkEndTimer: ReturnType<typeof setTimeout> | null = null;
    let fireStartTimer: ReturnType<typeof setTimeout> | null = null;
    let fireEndTimer: ReturnType<typeof setTimeout> | null = null;

    const patrolTimer = setInterval(() => {
      setStepIdx((prev) => {
        const next = (prev + 1) % PATROL_ROUTE.length;
        const targetX = computeX(PATROL_ROUTE[next]);
        setFacingRight(targetX >= prevXRef.current);
        prevXRef.current = targetX;
        setXPos(targetX);
        setIsWalking(true);

        walkEndTimer = setTimeout(() => setIsWalking(false), 2100);

        // Fire energy beam all the way up to the top tabbar shortly after arriving
        fireStartTimer = setTimeout(() => {
          setFiring(true);
          fireEndTimer = setTimeout(() => setFiring(false), 780);
        }, 2150);

        return next;
      });
    }, 4300);

    return () => {
      clearInterval(patrolTimer);
      if (walkEndTimer) clearTimeout(walkEndTimer);
      if (fireStartTimer) clearTimeout(fireStartTimer);
      if (fireEndTimer) clearTimeout(fireEndTimer);
    };
  }, [visible, chatOpen]);

  if (!visible || chatOpen) return null;

  return (
    <div
      className="no-print pointer-events-none fixed inset-0 z-30 overflow-hidden"
      aria-live="polite"
    >
      {/* Subtle bottom patrol track */}
      <div className="absolute bottom-20 left-6 right-6 h-px bg-gradient-to-r from-transparent via-blue-500/30 to-transparent lg:bottom-2 lg:left-36 lg:right-28" />

      <motion.div
        animate={{ x: xPos }}
        transition={{ duration: 2.1, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-auto absolute bottom-20 left-0 flex flex-col items-center lg:bottom-3"
      >
        {/* Full-Height Laser / Energy Beam reaching the top Tabbar/Navbar */}
        <AnimatePresence>
          {firing && (
            <motion.div
              initial={{ opacity: 0, scaleY: 0 }}
              animate={{ opacity: [0.95, 1, 0], scaleY: [0.1, 1, 1] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.72, ease: 'easeOut' }}
              style={{ transformOrigin: 'bottom center' }}
              className="pointer-events-none absolute bottom-16 flex h-[calc(100vh-5.5rem)] w-6 flex-col items-center justify-between"
            >
              {/* Top Tabbar Impact Flash */}
              <span className="h-4 w-4 rounded-full bg-cyan-300 shadow-[0_0_22px_#38BDF8,0_0_40px_#7C3AED]" />
              {/* Vertical Plasma Beam */}
              <span className="w-1.5 flex-1 rounded-full bg-gradient-to-t from-[#7C3AED] via-[#3B82F6] to-[#67E8F9] shadow-[0_0_16px_rgba(56,189,248,0.85)]" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Status Speech Bubble */}
        <AnimatePresence mode="wait">
          <motion.div
            key={stepIdx % BUBBLES.length}
            initial={{ opacity: 0, y: 6, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.92 }}
            transition={{ duration: 0.22 }}
            className="mb-1 flex items-center gap-1.5 rounded-full border border-blue-400/50 bg-white/95 px-2.5 py-0.5 text-[10px] font-bold text-[#0F172A] shadow-md backdrop-blur-md dark:border-blue-400/40 dark:bg-[#111624]/95 dark:text-white"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse" />
            <span>{BUBBLES[stepIdx % BUBBLES.length]}</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onHideBuddy();
              }}
              title="Hide AI Buddy"
              aria-label="Hide AI Buddy"
              className="rounded-full p-0.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-900 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <X className="h-3 w-3" />
            </button>
          </motion.div>
        </AnimatePresence>

        {/* Walking White & Cobalt-Blue Robot Mascot */}
        <motion.button
          type="button"
          onClick={onTapBuddy}
          whileHover={{ scale: 1.12 }}
          whileTap={{ scale: 0.92 }}
          animate={{ y: isWalking ? [0, -3, 0] : [0, -5, 0] }}
          transition={{ duration: isWalking ? 0.45 : 1.8, repeat: Infinity, ease: 'easeInOut' }}
          aria-label="Tap Titan AI Buddy for help"
          title="Tap for Titan AI"
          className="group relative flex h-16 w-16 items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <div
            className="transition-transform duration-300 drop-shadow-[0_8px_16px_rgba(37,99,235,0.3)]"
            style={{ transform: facingRight ? 'scaleX(1)' : 'scaleX(-1)' }}
          >
            <EchoHoodedLogo className="h-16 w-16" withLegs isWalking={isWalking} />
          </div>
        </motion.button>
      </motion.div>
    </div>
  );
}
