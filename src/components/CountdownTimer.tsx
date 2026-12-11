import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

interface CountdownTimerProps {
  deadlineIso: string;
  compact?: boolean;
}

interface TimeParts {
  expired: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeRemaining(deadlineIso: string): TimeParts {
  const diff = new Date(deadlineIso).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { expired: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { expired: false, days, hours, minutes, seconds };
}

export function CountdownTimer({ deadlineIso, compact = false }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<TimeParts>(() => computeRemaining(deadlineIso));

  useEffect(() => {
    setTimeLeft(computeRemaining(deadlineIso));
    const timer = setInterval(() => {
      setTimeLeft(computeRemaining(deadlineIso));
    }, 30_000);
    return () => clearInterval(timer);
  }, [deadlineIso]);

  if (timeLeft.expired) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-slate-600">
        <Clock className="h-3 w-3" aria-hidden="true" />
        REGISTRATION CLOSED
      </span>
    );
  }

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-[#0F172A]/15 bg-[#A3E635]/25 px-2.5 py-1 font-mono font-semibold tracking-wide text-[#0F172A] ${
        compact ? 'text-[10px]' : 'text-[11px]'
      }`}
      aria-label={`Registration closes in ${timeLeft.days} days ${timeLeft.hours} hours ${timeLeft.minutes} minutes`}
    >
      <Clock className="h-3 w-3 text-[#0F172A]" aria-hidden="true" />
      CLOSES IN {pad(timeLeft.days)} DAYS {pad(timeLeft.hours)} HRS {pad(timeLeft.minutes)} MIN
    </span>
  );
}

interface DigitalCountdownProps {
  targetIso: string;
}

export function DigitalCountdown({ targetIso }: DigitalCountdownProps) {
  const [timeLeft, setTimeLeft] = useState<TimeParts>(() => computeRemaining(targetIso));

  useEffect(() => {
    setTimeLeft(computeRemaining(targetIso));
    const timer = setInterval(() => {
      setTimeLeft(computeRemaining(targetIso));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetIso]);

  const pad = (n: number) => String(n).padStart(2, '0');

  const segments = [
    { label: 'DAYS', value: pad(timeLeft.days) },
    { label: 'HOURS', value: pad(timeLeft.hours) },
    { label: 'MINS', value: pad(timeLeft.minutes) },
    { label: 'SECS', value: pad(timeLeft.seconds) },
  ];

  return (
    <div
      className="inline-flex items-center divide-x divide-amber-500/25 rounded-xl border border-amber-400/50 bg-[#050d10]/85 px-2 py-2.5 shadow-[0_0_25px_rgba(245,158,11,0.18)] backdrop-blur-md sm:px-3"
      aria-label="Flagship hackathon countdown"
    >
      {segments.map((seg) => (
        <div key={seg.label} className="flex min-w-[56px] flex-col items-center px-2.5 sm:min-w-[68px] sm:px-3.5">
          <span
            className="font-mono text-2xl font-black tracking-wider text-amber-400 tabular-nums sm:text-3xl"
            style={{
              textShadow: '0 0 12px rgba(251, 191, 36, 0.75)',
            }}
          >
            {seg.value}
          </span>
          <span className="mt-1 text-[9px] font-bold tracking-[0.2em] text-amber-200/70 sm:text-[10px]">
            {seg.label}
          </span>
        </div>
      ))}
    </div>
  );
}
