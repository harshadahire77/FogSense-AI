
import { Link } from 'react-router-dom'
import { TrainFront, ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col
      items-center justify-center p-6 text-center"
    >
      <TrainFront
        size={60}
        className="mb-6 text-cyan-500"
      />

      <h1 className="text-7xl font-extrabold text-cyan-500">
        404
      </h1>

      <h2 className="mt-4 text-3xl font-bold">
        Wrong Platform!
      </h2>

      <p className="mt-4 max-w-md text-slate-500">
        The page you are looking for could not be found.
        Let's get you back on the right track.
      </p>

      <Link
        to="/"
        className="mt-8 inline-flex items-center gap-3
          rounded-xl bg-cyan-500 px-6 py-4
          font-semibold text-slate-950
          hover:bg-cyan-400"
      >
        <ArrowLeft size={20} />
        Return to Homepage
      </Link>
    </main>
  )
}
