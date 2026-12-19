import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { FormEvent } from 'react'

import {
  getStations,
  getTrainsBetween,
} from '../services/trainService'

import type {
  Station,
  Train,
} from '../services/trainService'

import { calculateConnectionRisk } from '../services/riskService'
import type { RiskResult } from '../services/riskService'

import './JourneyPlanner.css'

function todayDate(): string {
  return new Date(
    Date.now() - new Date().getTimezoneOffset() * 60000,
  )
    .toISOString()
    .slice(0, 10)
}

function timeLabel(value?: string): string {
  if (!value) return '--:--'

  const parsedDate = new Date(value)

  return Number.isNaN(parsedDate.getTime())
    ? value
    : parsedDate.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })
}

export default function JourneyPlanner() {
const navigate = useNavigate()
  const [stations, setStations] = useState<Station[]>([])
  const [source, setSource] = useState('PUNE')
  const [transfer, setTransfer] = useState('CSMT')
  const [destination, setDestination] = useState('NDLS')

  const [date, setDate] = useState(todayDate())
  const [secondTrainDate, setSecondTrainDate] = useState(todayDate())

  const [firstTrains, setFirstTrains] = useState<Train[]>([])
  const [secondTrains, setSecondTrains] = useState<Train[]>([])
  const [firstId, setFirstId] = useState('')
  const [secondId, setSecondId] = useState('')

  const [luggage, setLuggage] = useState(false)
  const [elderly, setElderly] = useState(false)
  const [wheelchair, setWheelchair] = useState(false)

  const [risk, setRisk] = useState<RiskResult | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [loadingStations, setLoadingStations] = useState(true)

  // Load stations
  useEffect(() => {
    let active = true

    async function loadStations() {
      try {
        const items = await getStations()

        if (!active) return

        setStations(items)

        if (items.length > 0) {
          setSource((current) =>
            items.some((station) => station.station_code === current)
              ? current
              : items[0].station_code,
          )

          setTransfer((current) =>
            items.some((station) => station.station_code === current)
              ? current
              : items[Math.min(1, items.length - 1)].station_code,
          )

          setDestination((current) =>
            items.some((station) => station.station_code === current)
              ? current
              : items[Math.min(2, items.length - 1)].station_code,
          )
        }
      } catch {
        if (active) {
          setError('Unable to load stations. Check the API server.')
        }
      } finally {
        if (active) {
          setLoadingStations(false)
        }
      }
    }

    void loadStations()

    return () => {
      active = false
    }
  }, [])

  // Load trains for both journey legs
  useEffect(() => {
    let active = true

    setFirstTrains([])
    setSecondTrains([])
    setFirstId('')
    setSecondId('')
    setRisk(null)

    const uniqueStations = new Set([source, transfer, destination])

    if (
      !source ||
      !transfer ||
      !destination ||
      uniqueStations.size !== 3
    ) {
      setBusy(false)
      return
    }

    async function loadTrains() {
      setBusy(true)
      setError('')

      try {
        const [first, second] = await Promise.all([
          getTrainsBetween(source, transfer),
          getTrainsBetween(transfer, destination),
        ])

        if (!active) return

        setFirstTrains(first)
        setSecondTrains(second)
        setFirstId(first[0]?.train_number ?? '')
        setSecondId(second[0]?.train_number ?? '')
      } catch {
        if (active) {
          setError('Could not load trains for the selected route.')
        }
      } finally {
        if (active) {
          setBusy(false)
        }
      }
    }

    void loadTrains()

    return () => {
      active = false
    }
  }, [source, transfer, destination])

  // Calculate connection risk
  async function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setRisk(null)

    if (source === transfer || transfer === destination || source === destination) {
      setError('Choose three different stations.')
      return
    }

    if (!firstId || !secondId) {
      setError('Please select both connecting trains.')
      return
    }

    if (secondTrainDate < date) {
      setError('Connecting train date cannot be before journey date.')
      return
    }

    setBusy(true)

    try {
      const result = await calculateConnectionRisk({
        first_train: firstId,
        second_train: secondId,
        journey_date: date,
        second_train_date: secondTrainDate,
        luggage,
        elderly,
        wheelchair,
      })

      setRisk(result)
    } catch {
      setError(
        'Risk calculation failed. Check the API response and try again.',
      )
    } finally {
      setBusy(false)
    }
  }

  const first = firstTrains.find(
    (train) => train.train_number === firstId,
  )

  const second = secondTrains.find(
    (train) => train.train_number === secondId,
  )

  return (
    <main className="journey-page">
      <header className="journey-heading">
        <div>
          <p className="journey-eyebrow">FOGSENSE AI · SMART RAIL</p>
          <h1>Journey Planner</h1>
          <p className="journey-subtitle">
            Plan two train legs and check your connection risk.
          </p>
        </div>

        <span className="journey-live-badge">Simulation data</span>
      </header>

      <form className="journey-card" onSubmit={calculate}>
        <h2>Plan your route</h2>

        <div className="journey-station-grid">
          <label className="journey-field">
            <span>From station</span>
            <select
              value={source}
              onChange={(event) => setSource(event.target.value)}
              required
              disabled={loadingStations}
            >
              <option value="">Select source</option>
              {stations.map((station) => (
                <option
                  key={station.station_code}
                  value={station.station_code}
                >
                  {station.station_name} ({station.station_code})
                </option>
              ))}
            </select>
          </label>

          <label className="journey-field">
            <span>Transfer station</span>
            <select
              value={transfer}
              onChange={(event) => setTransfer(event.target.value)}
              required
              disabled={loadingStations}
            >
              <option value="">Select transfer</option>
              {stations.map((station) => (
                <option
                  key={station.station_code}
                  value={station.station_code}
                >
                  {station.station_name} ({station.station_code})
                </option>
              ))}
            </select>
          </label>

          <label className="journey-field">
            <span>Destination</span>
            <select
              value={destination}
              onChange={(event) => setDestination(event.target.value)}
              required
              disabled={loadingStations}
            >
              <option value="">Select destination</option>
              {stations.map((station) => (
                <option
                  key={station.station_code}
                  value={station.station_code}
                >
                  {station.station_name} ({station.station_code})
                </option>
              ))}
            </select>
          </label>

          <label className="journey-field">
            <span>Journey date</span>
            <input
              type="date"
              min={todayDate()}
              value={date}
              onChange={(event) => {
                const nextDate = event.target.value
                setDate(nextDate)

                if (secondTrainDate < nextDate) {
                  setSecondTrainDate(nextDate)
                }

                setRisk(null)
              }}
              required
            />
          </label>

          <label className="journey-field">
            <span>Connecting train date</span>
            <input
              type="date"
              min={date}
              value={secondTrainDate}
              onChange={(event) => {
                setSecondTrainDate(event.target.value)
                setRisk(null)
              }}
              required
            />
          </label>
        </div>

        <section className="journey-section">
          <h3>Connecting trains</h3>

          {busy && (
            <p role="status">Loading trains or calculating risk…</p>
          )}

          <div className="journey-train-grid">
            <label className="journey-field">
              <span>
                First train · {source} → {transfer}
              </span>
              <select
                value={firstId}
                onChange={(event) => {
                  setFirstId(event.target.value)
                  setRisk(null)
                }}
                required
                disabled={busy || firstTrains.length === 0}
              >
                <option value="">Select first train</option>
                {firstTrains.map((train) => (
                  <option
                    key={train.train_number}
                    value={train.train_number}
                  >
                    {train.train_number} — {train.train_name}
                  </option>
                ))}
              </select>
            </label>

            <label className="journey-field">
              <span>
                Connecting train · {transfer} → {destination}
              </span>
              <select
                value={secondId}
                onChange={(event) => {
                  setSecondId(event.target.value)
                  setRisk(null)
                }}
                required
                disabled={busy || secondTrains.length === 0}
              >
                <option value="">Select connecting train</option>
                {secondTrains.map((train) => (
                  <option
                    key={train.train_number}
                    value={train.train_number}
                  >
                    {train.train_number} — {train.train_name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {!busy &&
            !loadingStations &&
            (firstTrains.length === 0 || secondTrains.length === 0) &&
            source !== transfer &&
            transfer !== destination &&
            source !== destination && (
              <p className="journey-muted">
                No trains found for one or both route sections.
              </p>
            )}
        </section>

        <section className="journey-section">
          <h3>Passenger requirements</h3>

          <div className="journey-options">
            <label>
              <input
                type="checkbox"
                checked={luggage}
                onChange={(event) => setLuggage(event.target.checked)}
              />
              Extra luggage
            </label>

            <label>
              <input
                type="checkbox"
                checked={elderly}
                onChange={(event) => setElderly(event.target.checked)}
              />
              Elderly passenger
            </label>

            <label>
              <input
                type="checkbox"
                checked={wheelchair}
                onChange={(event) => setWheelchair(event.target.checked)}
              />
              Wheelchair assistance
            </label>
          </div>
        </section>

        {error && (
          <p className="journey-error" role="alert">
            {error}
          </p>
        )}

        <button
          className="journey-primary-button"
          type="submit"
          disabled={
            busy ||
            loadingStations ||
            !firstId ||
            !secondId
          }
        >
          {busy ? 'Please wait…' : 'Calculate Connection Risk'}
        </button>
      </form>

      {(first || second) && (
        <section className="journey-card">
          <h2>Selected journey</h2>

          {first && (
            <div className="journey-leg">
              <div>
                <strong>
                  {first.train_number} — {first.train_name}
                </strong>
                <p>
                  {first.source} → {first.destination}
                </p>
              </div>

              <span>
                {timeLabel(
                  first.expected_departure ?? first.scheduled_departure,
                )}
                {' – '}
                {timeLabel(
                  first.expected_arrival ?? first.scheduled_arrival,
                )}
              </span>
            </div>
          )}

          {second && (
            <div className="journey-leg">
              <div>
                <strong>
                  {second.train_number} — {second.train_name}
                </strong>
                <p>
                  {second.source} → {second.destination}
                </p>
              </div>

              <span>
                {timeLabel(
                  second.expected_departure ?? second.scheduled_departure,
                )}
                {' – '}
                {timeLabel(
                  second.expected_arrival ?? second.scheduled_arrival,
                )}
              </span>
            </div>
          )}
        </section>
      )}

      {risk && (
        <section
          className="journey-card journey-results"
          aria-live="polite"
        >
          <div className="journey-result-heading">
            <div>
              <p className="journey-eyebrow">CONNECTION ANALYSIS</p>
              <h2>Risk assessment</h2>
            </div>

            <span
              className={`journey-risk-badge risk-${String(
                risk.risk.level,
              ).toLowerCase()}`}
            >
              {risk.risk.level}
            </span>
          </div>

          <p className="journey-risk-message">
            {risk.risk.message}
          </p>

          <div className="journey-metrics">
            <div>
              <span>Available time</span>
              <strong>{risk.available_minutes} min</strong>
            </div>

            <div>
              <span>Required time</span>
              <strong>{risk.required_transfer_minutes} min</strong>
            </div>

            <div>
              <span>Transfer buffer</span>
              <strong
                className={
                  risk.buffer_minutes < 0 ? 'journey-negative' : ''
                }
              >
                {risk.buffer_minutes} min
              </strong>
            </div>

            <div>
              <span>Confidence</span>
              <strong>
                {risk.confidence
                  ? `${risk.confidence.score}% · ${risk.confidence.level}`
                  : 'N/A'}
              </strong>
            </div>
          </div>

          {risk.alert_required && (
            <p className="journey-error">
              Warning: this connection may be missed.
            </p>
          )}

          <p>{risk.recommendation}</p>

          <p className="journey-disclaimer">
            Data source: {risk.data_source ?? 'API'}. Simulation only;
            not live railway data.
          </p>

         <button
  type="button"
  className="journey-secondary-button journey-link-button"
  onClick={() => {
    sessionStorage.setItem(
      'fogsense-alternative-request',
      JSON.stringify({
        first_train: firstId,
        second_train: secondId,
        journey_date: date,
        second_train_date: secondTrainDate,
        luggage,
        elderly,
        wheelchair,
        search_next_day: true,
      }),
    )
    navigate('/alternatives')
  }}
>
  Search Alternative Trains
</button>
        </section>
      )}
    </main>
  )
}
