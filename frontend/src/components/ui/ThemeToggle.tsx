
import { Moon, Sun } from 'lucide-react'

interface ThemeToggleProps {
  isDark: boolean
  onToggle: () => void
}

export default function ThemeToggle({
  isDark,
  onToggle,
}: ThemeToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={
        isDark
          ? 'Switch to light mode'
          : 'Switch to dark mode'
      }
      className="flex h-10 w-10 items-center
        justify-center rounded-xl border
        border-slate-200 bg-white text-slate-700
        transition-colors hover:bg-slate-100
        dark:border-slate-700 dark:bg-slate-900
        dark:text-yellow-400
        dark:hover:bg-slate-800"
    >
      {isDark ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  )
}
