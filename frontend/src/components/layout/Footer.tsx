
import Logo from '../ui/Logo'

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-100 px-5 pt-14 dark:border-slate-800 dark:bg-slate-950 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <Logo />

            <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Intelligent railway connection monitoring
              designed to help passengers make informed
              journey decisions.
            </p>
          </div>

          <div>
            <h3 className="mb-5 font-bold">
              Quick Links
            </h3>

            <div className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
              <a href="#home" className="block hover:text-cyan-500">
                Home
              </a>

              <a href="#features" className="block hover:text-cyan-500">
                Features
              </a>

              <a href="#how-it-works" className="block hover:text-cyan-500">
                How It Works
              </a>

              <a href="#demo" className="block hover:text-cyan-500">
                Interactive Demo
              </a>
            </div>
          </div>

          <div>
            <h3 className="mb-5 font-bold">
              Project Information
            </h3>

            <div className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
              <p>Team Aethrix</p>
              <p>Winter Hacks 2026</p>
              <p>FogSense AI — Version 1.0.0</p>

              <span className="inline-block rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-700 dark:text-cyan-400">
                Hackathon Prototype
              </span>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-slate-200 py-6 dark:border-slate-800">
          <p className="text-center text-xs text-slate-500">
           © 2026 FogSense AI · Team Aethrix
          </p>

          <p className="mt-2 text-center text-xs text-slate-500">
            Railway information is simulated.
            Predictions are experimental.
            Always verify travel information with official railway services.
          </p>
        </div>
      </div>
    </footer>
  )
}
