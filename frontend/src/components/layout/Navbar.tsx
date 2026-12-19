import { Link } from 'react-router-dom'
import { useState } from 'react'
import { Menu, X, ArrowUpRight } from 'lucide-react'
import Logo from '../ui/Logo'
import ThemeToggle from '../ui/ThemeToggle'

interface NavbarProps {
  isDark: boolean
  onToggleTheme: () => void
}

const navigation = [
  { label: 'Home', href: '#home' },
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
]

export default function Navbar({
  isDark,
  onToggleTheme,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header
      className="sticky top-0 z-50 border-b
        border-slate-200 bg-white/90 backdrop-blur-xl
        dark:border-slate-800 dark:bg-slate-950/90"
    >
      <div
        className="mx-auto flex max-w-7xl
          items-center justify-between
          px-4 py-4 sm:px-6 lg:px-8"
      >
        <Logo />

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-8 md:flex"
        >
          {navigation.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="text-sm font-medium
                text-slate-600 transition-colors
                hover:text-cyan-600
                dark:text-slate-300
                dark:hover:text-cyan-400"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle
            isDark={isDark}
            onToggle={onToggleTheme}
          />

          
        <Link
        to="/dashboard"
        className="hidden items-center gap-2
          rounded-xl bg-cyan-500 px-5 py-3
          text-sm font-semibold text-slate-950
          transition-colors hover:bg-cyan-400
          lg:flex"
>
        Launch App
        <ArrowUpRight size={16} />
        </Link>


          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-900 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white md:hidden"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="space-y-2 border-t
            border-slate-200 px-4 py-4
            dark:border-slate-800 md:hidden"
        >
          {navigation.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="block rounded-lg px-4 py-3
                hover:bg-slate-100
                dark:hover:bg-slate-800"
            >
              {item.label}
            </a>
          ))}

<Link
  to="/dashboard"
  onClick={() => setMenuOpen(false)}
  className="block rounded-xl bg-cyan-500
    px-4 py-3 text-center font-semibold
    text-slate-950"
>
  Launch App
</Link>

        </nav>
      )}
    </header>
  )
}
