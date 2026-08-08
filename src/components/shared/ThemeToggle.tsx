import { Sun, Moon, Monitor } from 'lucide-react';
import { useThemeStore } from '@/app/store/useThemeStore';
import type { ThemeMode } from '@/types/theme';
import './ThemeToggle.css';

const cycle: ThemeMode[] = ['light', 'dark', 'system'];

export function ThemeToggle() {
  const mode = useThemeStore((state) => state.mode);
  const setMode = useThemeStore((state) => state.setMode);

  const handleClick = () => {
    const idx = cycle.indexOf(mode);
    const next = cycle[(idx + 1) % cycle.length];
    setMode(next);
  };

  const Icon = mode === 'dark' ? Moon : mode === 'light' ? Sun : Monitor;
  const label = mode === 'dark' ? 'Dark' : mode === 'light' ? 'Light' : 'System';

  return (
    <button
      type="button"
      className="themeToggleButton"
      onClick={handleClick}
      aria-label={`Theme: ${label}. Click to change.`}
      title={`Theme: ${label}`}
    >
      <Icon size={16} />
    </button>
  );
}
