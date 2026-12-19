
import { NavLink } from 'react-router-dom'
import { X, ArrowLeft } from 'lucide-react'

import Logo from '../ui/Logo'
import { navigationGroups } from '../../constants/navigation'

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

export default function Sidebar({
  isOpen,
  onClose,
}: SidebarProps) {
  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40
            bg-slate-950/60 lg:hidden"
        />
      )}

      <aside
        id="app-sidebar"
        className={`fixed inset-y-0 left-0 z-50
          flex w-64 flex-col border-r
          border-slate-200 bg-white
          transition-transform duration-300
          dark:border-slate-800 dark:bg-slate-900
          lg:translate-x-0
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          ${isOpen ? 'visible' : 'invisible lg:visible'}`}
      >
        <div className="flex items-center
          justify-between border-b border-slate-200
          p-4 dark:border-slate-800"
        >
          <Logo />

          <button
            type="button"
            aria-label="Close sidebar"
            onClick={onClose}
            className="rounded-lg p-1 lg:hidden"
          >
            <X size={22} />
          </button>
        </div>

        <nav
          aria-label="Application navigation"
          className="flex-1 overflow-y-auto px-3 py-5"
        >
          {navigationGroups.map((group) => (
            <div key={group.title} className="mb-6">
              <p className="mb-3 px-3 text-[10px]
                font-semibold uppercase tracking-widest
                text-slate-500"
              >
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center gap-3
                      rounded-xl px-3 py-3 text-sm
                      font-medium transition-colors ${
                        isActive
                          ? 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-400'
                          : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                      }`
                    }
                  >
                    <item.icon size={19} />
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-slate-200
          p-4 dark:border-slate-800"
        >
          <NavLink
            to="/"
            onClick={onClose}
            className="flex items-center gap-3
              text-sm text-slate-500 hover:text-cyan-500"
          >
            <ArrowLeft size={18} />
            Back to Homepage
          </NavLink>

          <p className="mt-4 text-xs text-slate-500">
            FogSense AI · v1.0.0
          </p>
        </div>
      </aside>
    </>
  )
}
