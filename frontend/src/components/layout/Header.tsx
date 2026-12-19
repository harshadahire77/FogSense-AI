
import { Bell, Menu } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

import ThemeToggle from '../ui/ThemeToggle'
import { navigationGroups } from '../../constants/navigation'

interface HeaderProps {
  isDark: boolean
  onToggleTheme: () => void
  onOpenSidebar: () => void
  sidebarOpen: boolean
}

export default function Header({
  isDark,
  onToggleTheme,
  onOpenSidebar,
  sidebarOpen,
}: HeaderProps) {
  const location = useLocation()

  const currentPage = navigationGroups
    .flatMap((group) => group.items)
    .find((item) => item.path === location.pathname)

  return (
    <header className="sticky top-0 z-30
      border-b border-slate-200 bg-white/90
      backdrop-blur-xl dark:border-slate-800
      dark:bg-slate-950/90"
    >
      <div className="flex min-h-18 items-center
        justify-between gap-3 px-4 py-3 sm:px-6"
      >
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            aria-label="Open navigation"
            aria-expanded={sidebarOpen}
            aria-controls="app-sidebar"
            onClick={onOpenSidebar}
            className="rounded-lg p-2 lg:hidden"
          >
            <Menu size={24} />
          </button>

          <div className="min-w-0">
            <p className="hidden text-xs
              text-slate-500 sm:block"
            >
              Workspace
            </p>

            <h2 className="truncate text-sm
              font-semibold sm:text-base"
            >
              {currentPage?.label ?? 'FogSense AI'}
            </h2>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <span className="hidden rounded-full
            bg-cyan-500/10 px-3 py-2 text-xs
            font-semibold text-cyan-700
            dark:text-cyan-400 md:inline-block"
          >
            Prototype
          </span>

          <Link
            to="/notifications"
            aria-label="Notifications"
            className="flex h-10 w-10 items-center
              justify-center rounded-xl border
              border-slate-200 hover:bg-slate-100
              dark:border-slate-700 dark:hover:bg-slate-800"
          >
            <Bell size={19} />
          </Link>

          <ThemeToggle
            isDark={isDark}
            onToggle={onToggleTheme}
          />
        </div>
      </div>
    </header>
  )
}
