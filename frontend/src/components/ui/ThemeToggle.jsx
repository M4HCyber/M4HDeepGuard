import { Moon, Sun, Monitor } from "lucide-react";
import { useThemeStore } from "../../store/themeStore";
import clsx from "clsx";

const OPTIONS = [
  { value: "light", icon: Sun, label: "Light" },
  { value: "dark", icon: Moon, label: "Dark" },
  { value: "system", icon: Monitor, label: "System" },
];

export function ThemeToggle() {
  const { theme, setTheme } = useThemeStore();

  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      className="inline-flex items-center rounded-xl border border-base-border bg-base-surface p-1 gap-0.5"
    >
      {OPTIONS.map(({ value, icon: Icon, label }) => (
        <button
          key={value}
          role="radio"
          aria-checked={theme === value}
          aria-label={label}
          onClick={() => setTheme(value)}
          className={clsx(
            "flex items-center justify-center h-7 w-7 rounded-lg transition-colors",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400",
            theme === value
              ? "bg-brand-600 text-white"
              : "text-ink-muted hover:text-ink hover:bg-veil/5"
          )}
        >
          <Icon className="h-3.5 w-3.5" />
        </button>
      ))}
    </div>
  );
}
