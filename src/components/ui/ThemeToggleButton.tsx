import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

interface ThemeToggleButtonProps {
  className?: string;
}

export function ThemeToggleButton({ className = '' }: ThemeToggleButtonProps) {
  const { isDark, toggleTheme } = useTheme();
  const label = isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={`theme-toggle-btn inline-flex h-10 w-10 min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3366FF]/60 ${
        isDark
          ? 'border border-[#4F75FF]/35 bg-[#0C1538] text-[#B4F73E] hover:border-[#B4F73E]/60 hover:bg-[#111E4F] hover:shadow-[0_0_16px_rgba(180,247,62,0.28)]'
          : 'border border-[#DCE4F2] bg-white text-[#0B1E5B] hover:border-[#2F5BFF]/60 hover:bg-[#EEF2FF] hover:text-[#2F5BFF] hover:shadow-[0_2px_10px_rgba(47,91,255,0.16)]'
      } ${className}`}
    >
      {isDark ? (
        <Sun className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
      ) : (
        <Moon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
      )}
    </button>
  );
}
