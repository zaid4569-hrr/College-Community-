import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

interface TitanAIBuddyProps {
  visible: boolean;
  chatOpen: boolean;
  onTapBuddy: () => void;
  onHideBuddy: () => void;
}

type EyeMood = 'normal' | 'love' | 'star' | 'dizzy';

const SHORT_BUBBLES = [
  'Welcome to SRPCE!',
  'Tap for AI!',
  'TitanHack!',
  'Need a pass?',
];

const PATROL_ROUTE = [0.16, 0.42, 0.68, 0.48, 0.24];

export function EchoHoodedLogo({
  className = 'h-7 w-7',
  withLegs = false,
  isWalking = false,
  hoodColor = '#A3E635',
  eyeMood = 'normal',
  gestureWave = false,
}: {
  className?: string;
  withLegs?: boolean;
  isWalking?: boolean;
  hoodColor?: string;
  eyeMood?: EyeMood;
  gestureWave?: boolean;
}) {
  return (
    <svg
      viewBox={withLegs ? '0 0 88 88' : '0 0 80 64'}
      className={className}
      aria-hidden="true"
    >
      {/* Hooded Mascot Body */}
      <path
        d="M 12 50 C 12 26 26 14 42 14 C 50 14 57 18 62 22 C 68 24 74 19 76 14 C 77 23 72 30 66 32 C 69 38 71 44 71 50 C 71 56 60 58 42 58 C 24 58 12 56 12 50 Z"
        fill={hoodColor}
        stroke="#0F172A"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      {/* Dark Face Visor */}
      <ellipse cx="41" cy="40" rx="20" ry="13" fill="#0B111E" />

      {/* Animated Eye Expressions */}
      {eyeMood === 'love' ? (
        <g fill="#FB7185">
          <path d="M 34 38 C 34 35 30 35 30 38 C 30 41 34 43 34 44 C 34 43 38 41 38 38 C 38 35 34 35 34 38 Z" />
          <path d="M 48 38 C 48 35 44 35 44 38 C 44 41 48 43 48 44 C 48 43 52 41 52 38 C 52 35 48 35 48 38 Z" />
        </g>
      ) : eyeMood === 'star' ? (
        <g fill="#FACC15">
          <polygon points="34,33 35.5,37 39.5,37 36.2,39.5 37.5,43.5 34,41 30.5,43.5 31.8,39.5 28.5,37 32.5,37" />
          <polygon points="48,33 49.5,37 53.5,37 50.2,39.5 51.5,43.5 48,41 44.5,43.5 45.8,39.5 42.5,37 46.5,37" />
        </g>
      ) : eyeMood === 'dizzy' ? (
        <g stroke="#F87171" strokeWidth="2.4" strokeLinecap="round">
          <line x1="31" y1="36" x2="37" y2="42" />
          <line x1="37" y1="36" x2="31" y2="42" />
          <line x1="45" y1="36" x2="51" y2="42" />
          <line x1="51" y1="36" x2="45" y2="42" />
        </g>
      ) : (
        <g>
          <motion.ellipse
            cx="34"
            cy="39"
            rx="3.3"
            ry="5.2"
            fill="#FFFFFF"
            animate={{ scaleY: [1, 1, 0.15, 1] }}
            transition={{ duration: 3.4, repeat: Infinity, times: [0, 0.9, 0.95, 1] }}
            style={{ transformOrigin: '34px 39px' }}
          />
          <motion.ellipse
            cx="48"
            cy="39"
            rx="3.3"
            ry="5.2"
            fill="#FFFFFF"
            animate={{ scaleY: [1, 1, 0.15, 1] }}
            transition={{ duration: 3.4, repeat: Infinity, times: [0, 0.9, 0.95, 1] }}
            style={{ transformOrigin: '48px 39px' }}
          />
        </g>
      )}

      {/* Animated Hand Gestures + Walking Legs */}
      {withLegs && (
        <g>
          <motion.g
            animate={
              gestureWave
                ? { rotate: [-18, 22, -18, 22, 0] }
                : { rotate: [-4, 6, -4] }
            }
            transition={{ duration: gestureWave ? 1.0 : 2.6, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '14px 48px' }}
          >
            <path d="M 14 48 Q 5 42 7 34" fill="none" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="7" cy="33" r="3.5" fill={hoodColor} stroke="#0F172A" strokeWidth="2" />
          </motion.g>

          <motion.g
            animate={{ rotate: [0, -8, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '69px 48px' }}
          >
            <path d="M 69 48 Q 78 46 80 39" fill="none" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
            <rect x="76" y="34" width="7" height="4.5" rx="1.5" fill="#334155" stroke="#0F172A" strokeWidth="1.5" />
          </motion.g>

          <motion.g
            animate={isWalking ? { rotate: [-15, 15, -15], y: [0, -2, 0] } : { rotate: 0, y: 0 }}
            transition={{ duration: 0.55, repeat: isWalking ? Infinity : 0, ease: 'easeInOut' }}
            style={{ transformOrigin: '33px 58px' }}
          >
            <rect x="29" y="57" width="7" height="15" rx="3.5" fill="#0F172A" />
            <rect x="26" y="69" width="12" height="6" rx="3" fill={hoodColor} stroke="#0F172A" strokeWidth="2.4" />
          </motion.g>
          <motion.g
            animate={isWalking ? { rotate: [15, -15, 15], y: [-2, 0, -2] } : { rotate: 0, y: 0 }}
            transition={{ duration: 0.55, repeat: isWalking ? Infinity : 0, ease: 'easeInOut' }}
            style={{ transformOrigin: '50px 58px' }}
          >
            <rect x="47" y="57" width="7" height="15" rx="3.5" fill="#0F172A" />
            <rect x="45" y="69" width="12" height="6" rx="3" fill={hoodColor} stroke="#0F172A" strokeWidth="2.4" />
          </motion.g>
        </g>
      )}
    </svg>
  );
}

export function TitanAIBuddy({
  visible,
  chatOpen,
  onTapBuddy,
  onHideBuddy,
}: TitanAIBuddyProps) {
  const [, setStepIdx] = useState(0);
  const [xPos, setXPos] = useState(120);
  const [facingRight, setFacingRight] = useState(true);
  const [isWalking, setIsWalking] = useState(false);
  const [firing, setFiring] = useState(false);
  const [weakened, setWeakened] = useState(false);
  const [eyeMood, setEyeMood] = useState<EyeMood>('love');
  const [gestureWave, setGestureWave] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [intruderActive, setIntruderActive] = useState(false);
  const [intruderFiring, setIntruderFiring] = useState(false);
  const [intruderDefeated, setIntruderDefeated] = useState(false);
  const [bubbleText, setBubbleText] = useState('Welcome to SRPCE!');
  const prevXRef = useRef(120);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 1024);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Cinematic Movie Timeline:
  // 0s-20s: Welcome -> 20s: Intruder arrives -> 10s fight (exchange fire -> weakened -> comeback -> defeat) -> 1 min later second wave
  useEffect(() => {
    if (!visible || chatOpen || isMobile) return;

    const timers: ReturnType<typeof setTimeout>[] = [];
    const schedule = (fn: () => void, ms: number) => {
      timers.push(setTimeout(fn, ms));
    };

    const runMovieBattle = (startDelay: number) => {
      // Phase 1 (0s): Intruder enters
      schedule(() => {
        setIntruderActive(true);
        setIntruderDefeated(false);
        setFacingRight(true);
        setGestureWave(false);
        setEyeMood('star');
        setBubbleText('Intruder!');
        setIntruderFiring(true);
      }, startDelay);

      // Phase 2 (2s): Hero returns fire
      schedule(() => {
        setFiring(true);
      }, startDelay + 1800);

      // Phase 3 (4s): Hero gets weakened!
      schedule(() => {
        setFiring(false);
        setWeakened(true);
        setEyeMood('dizzy');
        setBubbleText('Ugh... low HP!');
      }, startDelay + 4000);

      // Phase 4 (7s): Comeback & counter-fire!
      schedule(() => {
        setWeakened(false);
        setIntruderFiring(false);
        setEyeMood('star');
        setFiring(true);
        setBubbleText('Titan Comeback!');
      }, startDelay + 7000);

      // Phase 5 (9s): Intruder defeated!
      schedule(() => {
        setFiring(false);
        setIntruderDefeated(true);
        setEyeMood('love');
        setGestureWave(true);
        setBubbleText('Victory! All clear!');
      }, startDelay + 9000);

      // Phase 6 (10.5s): Intruder exits
      schedule(() => {
        setIntruderActive(false);
        setIntruderDefeated(false);
      }, startDelay + 10500);

      // Return to calm welcome state
      schedule(() => {
        setGestureWave(false);
        setEyeMood('normal');
        setBubbleText('Tap for AI!');
      }, startDelay + 13500);
    };

    // First battle after 20s welcome; second battle 1 minute later (20s + 10.5s + 60s = 90.5s)
    runMovieBattle(20_000);
    runMovieBattle(90_500);

    return () => {
      timers.forEach(clearTimeout);
    };
  }, [visible, chatOpen, isMobile]);

  // Calm patrol on desktop; left-side idle on mobile
  useEffect(() => {
    if (!visible || chatOpen) return;

    if (isMobile) {
      setXPos(16);
      const moodTimer = setInterval(() => {
        const moods: EyeMood[] = ['normal', 'love', 'star'];
        setEyeMood((prev) => moods[(moods.indexOf(prev) + 1) % moods.length]);
        setStepIdx((i) => {
          const next = (i + 1) % SHORT_BUBBLES.length;
          setBubbleText(SHORT_BUBBLES[next]);
          return next;
        });
      }, 5200);
      return () => clearInterval(moodTimer);
    }

    const computeX = (ratio: number) => {
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
      const minX = 120;
      const maxX = Math.max(minX + 80, vw - 160);
      return Math.round(minX + ratio * (maxX - minX));
    };

    setXPos(computeX(PATROL_ROUTE[0]));

    let walkEndTimer: ReturnType<typeof setTimeout> | null = null;
    const patrolTimer = setInterval(() => {
      if (intruderActive) return;
      setStepIdx((prev) => {
        const next = (prev + 1) % PATROL_ROUTE.length;
        const targetX = computeX(PATROL_ROUTE[next]);
        setFacingRight(targetX >= prevXRef.current);
        prevXRef.current = targetX;
        setXPos(targetX);
        setIsWalking(true);
        setBubbleText(SHORT_BUBBLES[next % SHORT_BUBBLES.length]);
        walkEndTimer = setTimeout(() => setIsWalking(false), 3800);
        return next;
      });
    }, 7000);

    return () => {
      clearInterval(patrolTimer);
      if (walkEndTimer) clearTimeout(walkEndTimer);
    };
  }, [visible, chatOpen, isMobile, intruderActive]);

  if (!visible || chatOpen) return null;

  return (
    <div
      className="no-print pointer-events-none fixed inset-0 z-30 overflow-hidden"
      aria-live="polite"
    >
      {/* Lime Hero Bot */}
      <motion.div
        animate={{
          x: xPos,
          rotate: weakened ? -14 : 0,
          y: weakened ? 8 : 0,
        }}
        transition={{
          x: { duration: isMobile ? 0.6 : 3.8, ease: [0.22, 1, 0.36, 1] },
          rotate: { duration: 0.4 },
          y: { duration: 0.4 },
        }}
        className="pointer-events-auto absolute bottom-20 left-0 flex flex-col items-center lg:bottom-3"
      >
        {/* Horizontal Tracer Fire during Duel + Vertical Tracer to Top Tabbar */}
        <AnimatePresence>
          {firing && (
            <>
              {intruderActive && (
                <motion.div
                  initial={{ x: 24, opacity: 1 }}
                  animate={{ x: 340, opacity: [1, 1, 0] }}
                  transition={{ duration: 0.38, repeat: Infinity, ease: 'linear' }}
                  className="pointer-events-none absolute top-9 left-12 h-1 w-9 rounded-full bg-gradient-to-r from-amber-300 to-yellow-100 shadow-[0_0_8px_#F59E0B]"
                />
              )}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="pointer-events-none absolute bottom-16 flex h-[calc(100vh-5.5rem)] w-8 flex-col items-center justify-between"
              >
                <motion.span
                  initial={{ opacity: 0, scale: 0.4 }}
                  animate={{ opacity: [0, 1, 0], scale: [0.5, 1.4, 0.8] }}
                  transition={{ duration: 0.45, repeat: Infinity }}
                  className="h-3 w-3 rounded-full bg-amber-300 shadow-[0_0_12px_#F59E0B]"
                />
                <motion.span
                  initial={{ y: 240, opacity: 1 }}
                  animate={{ y: -240, opacity: [1, 1, 0] }}
                  transition={{ duration: 0.32, repeat: Infinity, ease: 'linear' }}
                  className="h-14 w-0.5 rounded-full bg-gradient-to-t from-transparent via-amber-400 to-amber-100 shadow-[0_0_8px_#F59E0B]"
                />
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Short Entertaining Speech Bubble */}
        <AnimatePresence mode="wait">
          <motion.div
            key={bubbleText}
            initial={{ opacity: 0, y: 4, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.92 }}
            transition={{ duration: 0.2 }}
            className="mb-1 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold text-[#0F172A] shadow-md backdrop-blur-md dark:bg-[#111624]/95 dark:text-white"
          >
            <span>{bubbleText}</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onHideBuddy();
              }}
              title="Hide AI Buddy"
              aria-label="Hide AI Buddy"
              className="rounded-full p-0.5 text-slate-400 hover:text-slate-900 dark:hover:text-white"
            >
              <X className="h-3 w-3" />
            </button>
          </motion.div>
        </AnimatePresence>

        <motion.button
          type="button"
          onClick={onTapBuddy}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.92 }}
          animate={{ y: isWalking ? [0, -3, 0] : [0, -4, 0] }}
          transition={{ duration: isWalking ? 0.55 : 2.2, repeat: Infinity, ease: 'easeInOut' }}
          aria-label="Tap Titan AI Buddy for help"
          title="Tap for Titan AI"
          className="relative flex h-16 w-16 items-center justify-center rounded-full focus:outline-none"
        >
          <div
            className="transition-transform duration-500 drop-shadow-[0_8px_14px_rgba(15,23,42,0.22)]"
            style={{ transform: facingRight ? 'scaleX(1)' : 'scaleX(-1)' }}
          >
            <EchoHoodedLogo
              className="h-16 w-16"
              withLegs
              isWalking={isWalking}
              eyeMood={eyeMood}
              gestureWave={gestureWave}
            />
          </div>
        </motion.button>
      </motion.div>

      {/* Orange Intruder Bot */}
      <AnimatePresence>
        {intruderActive && (
          <motion.div
            initial={{ x: '105vw', opacity: 0, rotate: 0 }}
            animate={{
              x: intruderDefeated ? '95vw' : '74vw',
              opacity: intruderDefeated ? 0 : 1,
              rotate: intruderDefeated ? 90 : 0,
              y: intruderDefeated ? 24 : 0,
            }}
            exit={{ x: '108vw', opacity: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute bottom-3 left-0 flex flex-col items-center"
          >
            <div className="mb-1 rounded-full bg-orange-500 px-2 py-0.5 text-[10px] font-extrabold text-white shadow-md">
              {intruderDefeated ? 'K.O.!' : 'Intruder!'}
            </div>

            {intruderFiring && !intruderDefeated && (
              <motion.div
                initial={{ x: 0, opacity: 1 }}
                animate={{ x: -340, opacity: [1, 1, 0] }}
                transition={{ duration: 0.42, repeat: Infinity, ease: 'linear' }}
                className="absolute top-8 right-14 h-1 w-9 rounded-full bg-gradient-to-l from-orange-400 to-amber-200 shadow-[0_0_8px_#F97316]"
              />
            )}

            <div style={{ transform: 'scaleX(-1)' }}>
              <EchoHoodedLogo
                className="h-16 w-16"
                withLegs
                isWalking={!intruderDefeated}
                hoodColor="#F97316"
                eyeMood={intruderDefeated ? 'dizzy' : 'star'}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
