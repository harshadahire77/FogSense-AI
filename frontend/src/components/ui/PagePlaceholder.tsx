
import { Construction } from 'lucide-react'

interface PagePlaceholderProps {
  title: string
  description: string
}

export default function PagePlaceholder({
  title,
  description,
}: PagePlaceholderProps) {
  return (
    <section>
      <h1 className="text-3xl font-bold tracking-tight">
        {title}
      </h1>

      <p className="mt-2 text-slate-600 dark:text-slate-400">
        {description}
      </p>

      <div className="mt-8 flex min-h-80 flex-col
        items-center justify-center rounded-2xl
        border border-dashed border-slate-300
        bg-white p-8 text-center
        dark:border-slate-700 dark:bg-slate-900"
      >
        <div className="mb-5 rounded-2xl
          bg-cyan-500/10 p-5 text-cyan-500"
        >
          <Construction size={36} />
        </div>

        <h2 className="text-xl font-bold">
          Under Development
        </h2>

        <p className="mt-3 max-w-md text-sm
          leading-relaxed text-slate-500
          dark:text-slate-400"
        >
          This feature will be implemented in an
          upcoming development phase.
        </p>
      </div>
    </section>
  )
}
