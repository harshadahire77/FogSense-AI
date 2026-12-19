
import { useEffect, useState } from 'react'
import { getStations, getTrainsBetween } from '../services/trainService'
import type { Station, Train } from '../services/trainService'
import './Alternatives.css'

export default function Alternatives() {
  const [stations, setStations] = useState<Station[]>([])
  const [source, setSource] = useState('CSMT')
  const [destination, setDestination] = useState('NDLS')
  const [trains, setTrains] = useState<Train[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    getStations()
      .then(setStations)
      .catch(() => setError('Could not load stations. Please retry.'))
  }, [])

  async function searchAlternatives() {
    if (source === destination) {
      setError('Source and destination must be different.')
      return
    }

    setLoading(true)
    setError('')
    setTrains([])

    try {
      const results = await getTrainsBetween(source, destination)
      setTrains(results)
      if (results.length === 0) {
        setError('No alternative trains found for this route.')
      }
    } catch {
      setError('Unable to search trains. Check that the API server is running.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="alternatives-page">
      <header className="alternatives-header">
        <p className="alternatives-eyebrow">FOGSENSE AI · SMART RAIL</p>
        <h1>Alternative Trains</h1>
        <p>Explore other trains between your selected stations.</p>
        <span className="alternatives-badge">Simulation data</span>
      </header>

      <section className="alternatives-card">
        <h2>Search connections</h2>
        <div className="alternatives-form">
          <label>
            From station
            <select value={source} onChange={(e) => setSource(e.target.value)}>
              {stations.map((station) => (
                <option key={station.station_code} value={station.station_code}>
                  {station.station_name} ({station.station_code})
                </option>
              ))}
            </select>
          </label>

          <label>
            Destination
            <select value={destination} onChange={(e) => setDestination(e.target.value)}>
              {stations.map((station) => (
                <option key={station.station_code} value={station.station_code}>
                  {station.station_name} ({station.station_code})
                </option>
              ))}
            </select>
          </label>

          <button onClick={searchAlternatives} disabled={loading}>
            {loading ? 'Searching...' : 'Search Alternative Trains'}
          </button>
        </div>

        {error && <p className="alternatives-error" role="alert">{error}</p>}
      </section>

      <section className="alternatives-card">
        <h2>Available trains</h2>
        {trains.length === 0 && !error && (
          <p>Select stations and search to see available trains.</p>
        )}

        <div className="alternatives-list">
          {trains.map((train) => (
            <article className="alternative-train" key={train.train_number}>
              <div>
                <h3>{train.train_name}</h3>
                <p>{train.train_number}</p>
              </div>
              <div>
                <span>Route</span>
                <strong>{train.source} → {train.destination}</strong>
              </div>
              <div>
                <span>Departure</span>
                <strong>{train.expected_departure ?? train.scheduled_departure ?? 'Time unavailable'}</strong>
              </div>
              <div>
                <span>Arrival</span>
                <strong>{train.expected_arrival ?? train.scheduled_arrival ?? 'Time unavailable'}</strong>
              </div>
              <span className="alternative-status">{train.status ?? 'SCHEDULED'}</span>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}
