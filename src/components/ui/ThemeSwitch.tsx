import { motion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export function ThemeSwitch() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      role="switch"
      aria-checked={isDark}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      className="relative inline-flex h-9 w-16 shrink-0 items-center rounded-full border border-slate-200/80 bg-white/80 p-1 shadow-xs backdrop-blur-md transition-colors hover:border-[#7C3AED]/50 dark:border-white/15 dark:bg-[#13111C]/85"
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 500, damping: 32 }}
        className={`flex h-7 w-7 items-center justify-center rounded-full shadow-sm ${
          isDark
            ? 'translate-x-7 bg-[#7C3AED] text-white'
            : 'translate-x-0 bg-[#0F172A] text-white'
        }`}
      >
        {isDark ? (
          <Moon className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <Sun className="h-3.5 w-3.5" aria-hidden="true" />
        )}
      </motion.span>
    </button>
  );
}
