
import { useState } from 'react'
import {
  AlertTriangle,
  ShieldCheck,
  TrainFront,
  Clock,
  RotateCcw,
  ArrowRight,
} from 'lucide-react'

function formatTime(minutes: number) {
  const hours = Math.floor(minutes / 60) % 24
  const mins = minutes % 60

  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`
}

export default function RiskDemo() {
  const [delay, setDelay] = useState(25)
  const [transfer, setTransfer] = useState(17)

  const scheduledArrival = 600
  const connectingDeparture = 630

  const expectedArrival = scheduledArrival + delay
  const availableTime = connectingDeparture - expectedArrival
  const buffer = availableTime - transfer

  const risk =
    buffer < 0
      ? 'CRITICAL'
      : buffer < 15
        ? 'HIGH'
        : buffer <= 30
          ? 'MODERATE'
          : 'LOW'

  const riskStyles = {
    CRITICAL: 'border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400',
    HIGH: 'border-orange-500/30 bg-orange-500/10 text-orange-600 dark:text-orange-400',
    MODERATE: 'border-yellow-500/30 bg-yellow-500/10 text-yellow-700 dark:text-yellow-400',
    LOW: 'border-green-500/30 bg-green-500/10 text-green-600 dark:text-green-400',
  }

  const metrics = [
    {
      label: 'Expected Arrival',
      value: formatTime(expectedArrival),
    },
    {
      label: 'Connecting Departure',
      value: formatTime(connectingDeparture),
    },
    {
      label: 'Available Time',
      value: `${availableTime} min`,
    },
    {
      label: 'Connection Buffer',
      value: `${buffer > 0 ? '+' : ''}${buffer} min`,
    },
  ]

  return (
    <section
      id="demo"
      className="scroll-mt-28 px-5 py-20 sm:px-8"
    >
      <div className="mx-auto max-w-5xl">
        <div className="mb-12 text-center">
          <span className="text-sm font-semibold text-cyan-600 dark:text-cyan-400">
            EXPERIENCE FOGSENSE AI
          </span>

          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
            Will you make your connection?
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-slate-600 dark:text-slate-400">
            Adjust the train delay and platform transfer
            time to understand how connection risks change.
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <TrainFront
                size={28}
                className="text-cyan-500"
              />

              <div>
                <h3 className="text-xl font-bold">
                  Connection Simulator
                </h3>

                <p className="text-sm text-slate-500">
                  Pune → Mumbai → Delhi
                </p>
              </div>
            </div>

            <span className="rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-700 dark:text-cyan-400">
              SIMULATION
            </span>
          </div>

          <div className="my-8 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 p-5 dark:border-slate-700">
              <p className="text-sm text-slate-500">
                First Train · FS101
              </p>

              <h4 className="mt-2 font-bold">
                Deccan Morning Express
              </h4>

              <div className="mt-4 flex items-center justify-between text-sm">
                <span>Pune</span>
                <ArrowRight size={16} className="text-cyan-500" />
                <span>Mumbai</span>
              </div>

              <p className="mt-3 text-sm text-slate-500">
                Scheduled arrival: 10:00
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 p-5 dark:border-slate-700">
              <p className="text-sm text-slate-500">
                Connecting Train · FS102
              </p>

              <h4 className="mt-2 font-bold">
                Western Capital Express
              </h4>

              <div className="mt-4 flex items-center justify-between text-sm">
                <span>Mumbai</span>
                <ArrowRight size={16} className="text-cyan-500" />
                <span>Delhi</span>
              </div>

              <p className="mt-3 text-sm text-slate-500">
                Scheduled departure: 10:30
              </p>
            </div>
          </div>

          <div className="space-y-8">
            <div>
              <div className="mb-3 flex justify-between gap-3">
                <label htmlFor="train-delay" className="font-medium">
                  First train delay
                </label>

                <span className="font-bold text-cyan-600 dark:text-cyan-400">
                  {delay} min
                </span>
              </div>

              <input
                id="train-delay"
                type="range"
                min={0}
                max={90}
                value={delay}
                onChange={(event) =>
                  setDelay(Number(event.target.value))
                }
                className="w-full accent-cyan-500"
              />

              <div className="mt-2 flex justify-between text-xs text-slate-500">
                <span>0 min</span>
                <span>90 min</span>
              </div>
            </div>

            <div>
              <div className="mb-3 flex justify-between gap-3">
                <label htmlFor="transfer-time" className="font-medium">
                  Platform transfer time
                </label>

                <span className="font-bold text-cyan-600 dark:text-cyan-400">
                  {transfer} min
                </span>
              </div>

              <input
                id="transfer-time"
                type="range"
                min={5}
                max={40}
                value={transfer}
                onChange={(event) =>
                  setTransfer(Number(event.target.value))
                }
                className="w-full accent-cyan-500"
              />

              <div className="mt-2 flex justify-between text-xs text-slate-500">
                <span>5 min</span>
                <span>40 min</span>
              </div>
            </div>
          </div>

          <div className="my-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {metrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-xl bg-slate-100 p-4 dark:bg-slate-800"
              >
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {metric.label}
                </p>

                <p className="mt-2 text-2xl font-bold tabular-nums">
                  {metric.value}
                </p>
              </div>
            ))}
          </div>

          <div
            aria-live="polite"
            className={`rounded-2xl border p-5 ${riskStyles[risk]}`}
          >
            <div className="flex items-center gap-3">
              {buffer < 15 ? (
                <AlertTriangle size={24} />
              ) : (
                <ShieldCheck size={24} />
              )}

              <h4 className="text-xl font-bold">
                {risk} CONNECTION RISK
              </h4>
            </div>

            <p className="mt-3 text-sm">
              {buffer < 0
                ? `You are ${Math.abs(buffer)} minutes short of the required transfer time.`
                : `You have ${buffer} minutes remaining after the required transfer.`}
            </p>
          </div>

          {buffer < 15 && (
            <div className="mt-5 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5">
              <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                SIMULATED ALTERNATIVE
              </p>

              <h4 className="mt-2 text-lg font-bold">
                FS103 — Capital Connect Express
              </h4>

              <div className="mt-3 flex items-center gap-2 text-sm">
                <Clock size={17} />
                Expected departure: 12:40
              </div>

              <p className="mt-2 text-xs text-slate-500">
                Seat availability unknown.
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setDelay(25)
              setTransfer(17)
            }}
            className="mt-6 inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-3 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            <RotateCcw size={16} />
            Reset Simulation
          </button>

          <p className="mt-6 text-center text-xs text-slate-500">
            Illustrative data only. Not live railway
            information or a booking recommendation.
          </p>
        </div>
      </div>
    </section>
  )
}
