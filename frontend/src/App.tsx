
import { useEffect, useState } from 'react'
import { BrowserRouter } from 'react-router-dom'

import AppRoutes from './routes/AppRoutes'

export default function App() {
  const [isDark, setIsDark] = useState(() => {
    const savedTheme = localStorage.getItem('fogsense-theme')
    return savedTheme !== 'light'
  })

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)

    localStorage.setItem(
      'fogsense-theme',
      isDark ? 'dark' : 'light',
    )
  }, [isDark])

  useEffect(() => {
    const handleThemeChange = (event: Event) => {
      const theme = (event as CustomEvent<'dark' | 'light'>).detail

      if (theme === 'dark' || theme === 'light') {
        setIsDark(theme === 'dark')
      }
    }

    window.addEventListener(
      'fogsense-theme-change',
      handleThemeChange,
    )

    return () => {
      window.removeEventListener(
        'fogsense-theme-change',
        handleThemeChange,
      )
    }
  }, [])

  return (
    <BrowserRouter>
      <div
        className="min-h-screen bg-slate-50
          text-slate-900 transition-colors duration-300
          dark:bg-slate-950 dark:text-slate-100"
      >
        <AppRoutes
          isDark={isDark}
          onToggleTheme={() =>
            setIsDark((previous) => !previous)
          }
        />
      </div>
    </BrowserRouter>
  )
}