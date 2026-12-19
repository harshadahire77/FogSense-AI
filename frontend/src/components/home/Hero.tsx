
import { motion, useReducedMotion } from 'motion/react'

import {
  ArrowRight,
  ShieldCheck,
  TrainFront,
  CloudFog,
  BellRing,
  Route,
} from 'lucide-react'

import FogBackground from '../animations/FogBackground'

export default function Hero() {
  const reduceMotion = useReducedMotion()

  return (
    <section
      id="home"
      className="relative isolate overflow-hidden
        bg-slate-50 dark:bg-slate-950"
    >
      <FogBackground />

      <div
        className="relative mx-auto grid max-w-7xl
          items-center gap-14 px-5 py-20
          sm:px-8 lg:grid-cols-2 lg:py-32"
      >
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.7 }}
        >
          <div
            className="mb-7 inline-flex items-center
              gap-2 rounded-full border border-cyan-500/30
              bg-cyan-500/10 px-4 py-2
              text-xs font-semibold text-cyan-700
              dark:text-cyan-400"
          >
            <span className="h-2 w-2 rounded-full bg-cyan-500" />
            INTELLIGENT RAILWAY CONNECTIONS
          </div>

          <h1
            className="text-5xl font-extrabold
              leading-[1.1] tracking-tight
              sm:text-6xl lg:text-7xl"
          >
            Predict delays.
            <span className="mt-2 block text-cyan-600 dark:text-cyan-400">
              Protect connections.
            </span>
          </h1>

          <p
            className="mt-7 max-w-xl text-lg
              leading-relaxed text-slate-600
              dark:text-slate-400"
          >
            Know your connection risk before you miss
            your next train. Travel smarter with
            intelligent alerts, weather insights
            and alternative journey recommendations.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <a
              href="#demo"
              className="inline-flex items-center
                gap-3 rounded-xl bg-cyan-500
                px-6 py-4 font-semibold text-slate-950
                transition-colors hover:bg-cyan-400"
            >
              Explore Demo
              <ArrowRight size={20} />
            </a>

            <a
              href="#how-it-works"
              className="inline-flex items-center
                gap-2 rounded-xl border border-slate-300
                px-6 py-4 font-semibold
                transition-colors hover:bg-slate-200
                dark:border-slate-700
                dark:hover:bg-slate-800"
            >
              How It Works
            </a>
          </div>

          <div
            className="mt-8 flex items-center gap-2
              text-sm text-slate-500 dark:text-slate-400"
          >
            <ShieldCheck size={18} className="text-cyan-500" />
            Built for smarter railway journeys
          </div>
        </motion.div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reduceMotion ? 0 : 0.7,
            delay: reduceMotion ? 0 : 0.15,
          }}
          className="rounded-3xl border border-slate-200
            bg-white/90 p-6 shadow-2xl
            shadow-slate-900/10 backdrop-blur
            dark:border-slate-800 dark:bg-slate-900/80
            sm:p-8"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                CONNECTION INTELLIGENCE
              </p>

              <h2 className="mt-2 text-2xl font-bold">
                Your journey, protected.
              </h2>
            </div>

            <TrainFront
              size={32}
              className="shrink-0 text-cyan-500"
            />
          </div>

          <div
            className="my-8 rounded-2xl border
              border-slate-200 p-5 dark:border-slate-700"
          >
            <p className="mb-5 text-xs text-slate-500 dark:text-slate-400">
              ILLUSTRATIVE JOURNEY
            </p>

            <div className="flex items-center justify-between gap-2">
              {['Pune', 'Mumbai', 'Delhi'].map((city, index) => (
                <div
                  key={city}
                  className="flex flex-1 flex-col items-center"
                >
                  <div
                    className={`mb-3 h-4 w-4 rounded-full ${
                      index === 1
                        ? 'bg-orange-500'
                        : 'bg-cyan-500'
                    }`}
                  />

                  <span className="text-sm font-semibold">
                    {city}
                  </span>

                  <span className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {index === 0
                      ? 'Departure'
                      : index === 1
                        ? 'Transfer'
                        : 'Destination'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {[
              {
                icon: CloudFog,
                title: 'Fog Insights',
                description: 'Visibility analysis',
              },
              {
                icon: BellRing,
                title: 'Smart Alerts',
                description: 'Connection warnings',
              },
              {
                icon: Route,
                title: 'Alternatives',
                description: 'Find your next train',
              },
              {
                icon: ShieldCheck,
                title: 'Risk Analysis',
                description: 'Transfer assessment',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-slate-200
                  bg-slate-50 p-4
                  dark:border-slate-700 dark:bg-slate-800/50"
              >
                <item.icon size={23} className="mb-3 text-cyan-500" />

                <h3 className="font-semibold">{item.title}</h3>

                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
            Product preview · Not live railway information
          </p>
        </motion.div>
      </div>
    </section>
  )
}
