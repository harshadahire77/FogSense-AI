

import {
  TrainFront,
  ShieldAlert,
  CloudFog,
  BrainCircuit,
  BellRing,
  Route,
  History,
  Clock,
  MessageCircle,
} from 'lucide-react'

const features = [
  {
    icon: TrainFront,
    title: 'Smart Journey Planning',
    description:
      'Plan two-leg railway journeys and understand your connecting train schedule.',
  },
  {
    icon: ShieldAlert,
    title: 'Connection Risk Analysis',
    description:
      'Assess connection risks using train delays and estimated platform transfer times.',
  },
  {
    icon: CloudFog,
    title: 'Weather & Fog Insights',
    description:
      'Explore visibility and weather conditions that may affect railway journeys.',
  },
  {
    icon: BrainCircuit,
    title: 'ML Delay Prediction',
    description:
      'Explore experimental machine learning estimates of train delays.',
  },
  {
    icon: BellRing,
    title: 'Intelligent Alerts',
    description:
      'Receive warnings when your monitored connection becomes risky.',
  },
  {
    icon: Route,
    title: 'Alternative Connections',
    description:
      'Discover alternative services when your original connection is at risk.',
  },
  {
    icon: History,
    title: 'Journey History',
    description:
      'Review saved journeys and previous connection assessments.',
  },
  {
    icon: Clock,
    title: 'Data Confidence',
    description:
      'Understand how recent and reliable the available train updates are.',
  },
  {
    icon: MessageCircle,
    title: 'AI Travel Assistant',
    description:
      'A planned conversational interface for journey-related assistance.',
    planned: true,
  },
]

export default function Features() {
  return (
    <section
      id="features"
      className="scroll-mt-28 bg-slate-100 px-5 py-20 dark:bg-slate-900/40 sm:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <span className="text-sm font-semibold text-cyan-600 dark:text-cyan-400">
            PROJECT CAPABILITIES
          </span>

          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
            Everything for smarter connections
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-slate-600 dark:text-slate-400">
            Explore the capabilities being brought
            together in FogSense AI.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <article
              key={feature.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-cyan-500/50 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
                <feature.icon size={25} />
              </div>

              <h3 className="text-lg font-bold">
                {feature.title}
              </h3>

              {feature.planned && (
                <span className="mt-2 inline-block rounded-full bg-slate-200 px-2 py-1 text-xs dark:bg-slate-800">
                  Planned
                </span>
              )}

              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
