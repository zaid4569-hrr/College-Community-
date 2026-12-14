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
      <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/90 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-slate-700 backdrop-blur-md">
        <Clock className="h-3 w-3" aria-hidden="true" />
        REGISTRATION CLOSED
      </span>
    );
  }

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-[#7C3AED]/40 bg-[#7C3AED]/90 px-2.5 py-1 font-mono font-semibold tracking-wide text-white shadow-xs backdrop-blur-md ${
        compact ? 'text-[10px]' : 'text-[11px]'
      }`}
      aria-label={`Registration closes in ${timeLeft.days} days ${timeLeft.hours} hours ${timeLeft.minutes} minutes`}
    >
      <Clock className="h-3 w-3 text-purple-100" aria-hidden="true" />
      CLOSES IN {pad(timeLeft.days)} DAYS {pad(timeLeft.hours)} HRS {pad(timeLeft.minutes)} MIN
    </span>
  );
}

export function DigitalCountdown({ targetIso }: { targetIso: string }) {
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
    <div className="inline-flex items-center divide-x divide-purple-400/25 rounded-xl border border-[#7C3AED]/40 bg-[#0B0914]/85 px-2 py-2.5 backdrop-blur-md sm:px-3">
      {segments.map((seg) => (
        <div key={seg.label} className="flex min-w-[56px] flex-col items-center px-2.5 sm:min-w-[68px] sm:px-3.5">
          <span className="font-mono text-2xl font-black tracking-wider text-white tabular-nums sm:text-3xl">
            {seg.value}
          </span>
          <span className="mt-1 text-[9px] font-bold tracking-[0.2em] text-purple-300 sm:text-[10px]">
            {seg.label}
          </span>
        </div>
      ))}
    </div>
  );
}
