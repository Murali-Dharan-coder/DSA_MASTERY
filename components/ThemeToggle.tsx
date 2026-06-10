"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="w-10 h-10 rounded-full glass-card-sm flex items-center justify-center border border-[var(--border)]" />;
  }

  const themes = ['light', 'dark', 'purple', 'hacker'];
  
  const cycleTheme = () => {
    const currentIndex = themes.indexOf(theme || 'light');
    const nextIndex = (currentIndex + 1) % themes.length;
    setTheme(themes[nextIndex]);
  };

  return (
    <button
      onClick={cycleTheme}
      className="w-10 h-10 rounded-full glass-card-sm flex items-center justify-center border border-[var(--border)] hover:bg-[var(--glass-bg)] transition-all-smooth relative overflow-hidden"
      aria-label="Toggle theme"
    >
      <Sun className={`h-[1.2rem] w-[1.2rem] transition-all-smooth absolute ${theme === 'light' ? 'rotate-0 scale-100 opacity-100 text-[var(--accent-blue)]' : 'rotate-90 scale-0 opacity-0'}`} />
      <Moon className={`h-[1.2rem] w-[1.2rem] transition-all-smooth absolute ${theme === 'dark' ? 'rotate-0 scale-100 opacity-100 text-[var(--accent-cyan)]' : 'rotate-90 scale-0 opacity-0'}`} />
      <div className={`h-[1.2rem] w-[1.2rem] transition-all-smooth absolute flex items-center justify-center font-bold text-lg text-[#d8b4fe] ${theme === 'purple' ? 'rotate-0 scale-100 opacity-100' : 'rotate-90 scale-0 opacity-0'}`}>P</div>
      <div className={`h-[1.2rem] w-[1.2rem] transition-all-smooth absolute flex items-center justify-center font-bold text-lg text-[#22c55e] font-mono ${theme === 'hacker' ? 'rotate-0 scale-100 opacity-100' : 'rotate-90 scale-0 opacity-0'}`}>{'>_'}</div>
    </button>
  );
}
