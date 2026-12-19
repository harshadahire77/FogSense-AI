
import {
  MapPin,
  TrainFront,
  ShieldCheck,
  BellRing,
} from 'lucide-react'

const steps = [
  {
    icon: MapPin,
    title: 'Plan Your Journey',
    description:
      'Choose your departure, transfer and destination stations.',
  },
  {
    icon: TrainFront,
    title: 'Select Your Trains',
    description:
      'Select both train services and their journey dates.',
  },
  {
    icon: ShieldCheck,
    title: 'Analyze Connection Risk',
    description:
      'Evaluate train delays, transfer requirements and update confidence.',
  },
  {
    icon: BellRing,
    title: 'Get Alerts & Alternatives',
    description:
      'Understand connection warnings and discover alternative services.',
  },
]

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-28 px-5 py-20 sm:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-14 text-center">
          <span className="text-sm font-semibold text-cyan-600 dark:text-cyan-400">
            SIMPLE JOURNEY WORKFLOW
          </span>

          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
            How FogSense AI works
          </h2>

          <p className="mt-4 text-slate-600 dark:text-slate-400">
            Four simple steps to understand your connection.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <article
              key={step.title}
              className="relative rounded-2xl border border-slate-200 p-6 dark:border-slate-800"
            >
              <span className="absolute right-5 top-4 text-4xl font-extrabold text-slate-200 dark:text-slate-800">
                {String(index + 1).padStart(2, '0')}
              </span>

              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
                <step.icon size={28} />
              </div>

              <h3 className="font-bold">
                {step.title}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {step.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
