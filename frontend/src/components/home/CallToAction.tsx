
import { ArrowRight, TrainFront } from 'lucide-react'

export default function CallToAction() {
  return (
    <section className="px-5 py-20 sm:px-8">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-3xl bg-gradient-to-br from-cyan-600 to-blue-700 px-6 py-16 text-center text-white sm:px-12">
        <TrainFront
          size={44}
          className="mx-auto mb-6"
        />

        <h2 className="text-3xl font-extrabold sm:text-5xl">
          Make every connection count.
        </h2>

        <p className="mx-auto mt-5 max-w-xl text-cyan-50">
          Understand railway delays, assess your transfer
          time and explore your next possible connection.
        </p>

        <a
          href="#demo"
          className="mt-8 inline-flex items-center gap-3 rounded-xl bg-white px-7 py-4 font-bold text-cyan-800 transition-colors hover:bg-cyan-50"
        >
          Try Interactive Demo
          <ArrowRight size={20} />
        </a>
      </div>
    </section>
  )
}
