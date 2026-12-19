
import { useEffect, useState } from 'react'
import {
  getStations,
  getTrainsBetween,
} from '../services/trainService'
import type {
  Station,
  Train,
} from '../services/trainService'
import './TrainSearch.css'

export default function TrainSearch() {
  const [stations, setStations] = useState<Station[]>([])
  const [trains, setTrains] = useState<Train[]>([])
  const [source, setSource] = useState('')
  const [destination, setDestination] = useState('')
  const [loadingStations, setLoadingStations] = useState(true)
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState('')
  const [searched, setSearched] = useState(false)

  useEffect(() => {
    let active = true

    async function loadStations() {
      try {
        setLoadingStations(true)
        const result = await getStations()

        if (active) {
          setStations(result)
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load stations.',
          )
        }
      } finally {
        if (active) setLoadingStations(false)
      }
    }

    void loadStations()

    return () => {
      active = false
    }
  }, [])

  async function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSearched(false)
    setTrains([])

    if (!source || !destination) {
      setError('Please select both source and destination stations.')
      return
    }

    if (source === destination) {
      setError('Source and destination must be different.')
      return
    }

    try {
      setSearching(true)
      const result = await getTrainsBetween(source, destination)
      setTrains(result)
      setSearched(true)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to search trains. Please try again.',
      )
    } finally {
      setSearching(false)
    }
  }

  function stationLabel(station: Station) {
    return `${station.station_name} (${station.station_code})`
  }


function formatTime(value?: string) {
  if (!value) return 'Not available'

  if (/^\d{2}:\d{2}$/.test(value)) {
    return value
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })
}

  return (
    <main className="train-search-page">
      <section className="train-search-heading">
        <span className="train-search-eyebrow">FOGSENSE AI · RAILWAY</span>
        <h1>Train Search</h1>
        <p>
          Find trains between stations and review their scheduled journey
          information.
        </p>
      </section>

      <section className="train-search-panel">
        <div className="train-search-panel-title">
          <div>
            <h2>Find your train</h2>
            <p>Select your source and destination.</p>
          </div>
          <span className="train-search-icon" aria-hidden="true">
            🚆
          </span>
        </div>

        <form onSubmit={handleSearch} className="train-search-form">
          <label>
            From
            <select
              value={source}
              onChange={(event) => setSource(event.target.value)}
              disabled={loadingStations || searching}
              required
            >
              <option value="">
                {loadingStations ? 'Loading stations...' : 'Select source'}
              </option>
              {stations.map((station) => (
                <option
                  key={station.station_code}
                  value={station.station_code}
                >
                  {stationLabel(station)}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="train-swap-button"
            aria-label="Swap source and destination"
            onClick={() => {
              setSource(destination)
              setDestination(source)
            }}
            disabled={!source || !destination || searching}
          >
            ⇄
          </button>

          <label>
            To
            <select
              value={destination}
              onChange={(event) => setDestination(event.target.value)}
              disabled={loadingStations || searching}
              required
            >
              <option value="">Select destination</option>
              {stations.map((station) => (
                <option
                  key={station.station_code}
                  value={station.station_code}
                >
                  {stationLabel(station)}
                </option>
              ))}
            </select>
          </label>

          <button
            type="submit"
            className="train-search-submit"
            disabled={loadingStations || searching || stations.length === 0}
          >
            {searching ? 'Searching...' : 'Search Trains →'}
          </button>
        </form>

        {loadingStations && (
          <p className="train-search-info" role="status">
            Loading available stations...
          </p>
        )}

        {!loadingStations && stations.length === 0 && !error && (
          <p className="train-search-info">
            No stations are currently available from the API.
          </p>
        )}

        {error && (
          <div className="train-search-error" role="alert">
            <strong>Something went wrong</strong>
            <p>{error}</p>
            <button
              type="button"
              onClick={() => setError('')}
            >
              Dismiss
            </button>
          </div>
        )}
      </section>

      <section className="train-search-results">
        <div className="train-results-heading">
          <div>
            <h2>Available trains</h2>
            <p>
              {searched
                ? `${trains.length} train(s) found`
                : 'Search a route to view available trains.'}
            </p>
          </div>
          {searched && (
            <span className="train-results-count">{trains.length} results</span>
          )}
        </div>

        {searching && (
          <div className="train-search-empty" role="status">
            <span className="train-search-spinner" />
            <p>Finding trains for your route...</p>
          </div>
        )}

        {!searching && searched && trains.length === 0 && (
          <div className="train-search-empty">
            <span className="train-empty-icon">🚉</span>
            <h3>No trains found</h3>
            <p>Try another source and destination combination.</p>
          </div>
        )}

        {!searching && trains.length > 0 && (
          <div className="train-results-grid">
            {trains.map((train) => (
              <article
                className="train-result-card"
                key={train.train_number}
              >
                <div className="train-card-top">
                  <div className="train-card-symbol">🚆</div>
                  <div className="train-card-name">
                    <h3>{train.train_name}</h3>
                    <p>Train No. {train.train_number}</p>
                  </div>
                  <span className="train-status">
                    {train.status || 'Scheduled'}
                  </span>
                </div>

                <div className="train-route">
                  <div className="train-route-point">
                    <span className="train-route-time">
                      {formatTime(
                        train.expected_departure ||
                        train.scheduled_departure,
                      )}
                    </span>
                    <strong>{train.source}</strong>
                    <small>Departure</small>
                  </div>

                  <div className="train-route-line" aria-hidden="true">
                    <span>● ─────── ●</span>
                  </div>

                  <div className="train-route-point train-route-end">
                    <span className="train-route-time">
                      {formatTime(
                        train.expected_arrival ||
                        train.scheduled_arrival,
                      )}
                    </span>
                    <strong>{train.destination}</strong>
                    <small>Arrival</small>
                  </div>
                </div>

                <div className="train-card-footer">
                  <span>
                    Platform: {train.departure_platform ?? '—'}
                  </span>
                  <span
                    className={
                      (train.delay_minutes ?? 0) > 0
                        ? 'train-delay-warning'
                        : 'train-delay-normal'
                    }
                  >
                    Delay: {train.delay_minutes ?? 0} min
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
