
const technologies = [
  'React',
  'TypeScript',
  'Tailwind CSS',
  'Motion',
  'FastAPI',
  'Python',
  'XGBoost',
  'Open-Meteo',
  'SQLite',
]

export default function Technology() {
  return (
    <section className="border-y border-slate-200 px-5 py-16 dark:border-slate-800">
      <div className="mx-auto max-w-6xl text-center">
        <h2 className="text-2xl font-bold">
          Built with modern technology
        </h2>

        <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
          Combining frontend engineering, backend
          services and experimental machine learning.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {technologies.map((technology) => (
            <span
              key={technology}
              className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold dark:border-slate-700 dark:bg-slate-900"
            >
              {technology}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
