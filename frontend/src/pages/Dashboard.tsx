
import { useEffect, useState } from 'react'
import api from '../services/api'
import './Dashboard.css'

interface Train {
  train_number: string
  train_name: string
  source: string
  destination: string
  departure?: string
  arrival?: string
  delay_minutes?: number
  status?: string
}

export default function Dashboard() {
  const [trains, setTrains] = useState<Train[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadDashboard() {
      try {
        setLoading(true)
        setError('')

        const response = await api.get('/trains')
        const payload = response.data

        const list = Array.isArray(payload)
          ? payload
          : payload?.trains ??
            payload?.data?.trains ??
            payload?.data ??
            []

        if (!Array.isArray(list)) {
          throw new Error('Unexpected train data format.')
        }

        if (active) setTrains(list)
      } catch {
        if (active) {
          setError(
            'Train summary is unavailable. Check the backend API.',
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadDashboard()

    return () => {
      active = false
    }
  }, [])

  const delayedTrains = trains.filter(
    (train) => (Number(train.delay_minutes) || 0) > 0,
  )

  const onTimeTrains = trains.length - delayedTrains.length

  const averageDelay = trains.length
    ? Math.round(
        trains.reduce(
          (total, train) =>
            total + (Number(train.delay_minutes) || 0),
          0,
        ) / trains.length,
      )
    : 0

  return (
    <main className="dashboard-page">
      <section className="dashboard-header">
        <div>
          <span className="dashboard-eyebrow">
            FOGSENSE AI · OVERVIEW
          </span>
          <h1>Dashboard</h1>
          <p>
            Monitor train operations, delays and journey risks
            from one place.
          </p>
        </div>

        <button
          className="dashboard-refresh"
          onClick={() => window.location.reload()}
        >
          ↻ Refresh
        </button>
      </section>

      {error && (
        <div className="dashboard-error" role="alert">
          {error}
        </div>
      )}

      <section className="dashboard-stats">
        <article className="dashboard-stat">
          <span className="stat-icon">🚆</span>
          <p>Total Trains</p>
          <h2>{loading ? '—' : trains.length}</h2>
          <span>Available train records</span>
        </article>

        <article className="dashboard-stat">
          <span className="stat-icon">🟢</span>
          <p>On-time Records</p>
          <h2>{loading ? '—' : onTimeTrains}</h2>
          <span>No recorded delay</span>
        </article>

        <article className="dashboard-stat">
          <span className="stat-icon">🟠</span>
          <p>Delayed Records</p>
          <h2>{loading ? '—' : delayedTrains.length}</h2>
          <span>Recorded delay above zero</span>
        </article>

        <article className="dashboard-stat">
          <span className="stat-icon">⏱️</span>
          <p>Average Delay</p>
          <h2>{loading ? '—' : `${averageDelay} min`}</h2>
          <span>Across available records</span>
        </article>
      </section>

      <section className="dashboard-content">
        <div className="dashboard-section-heading">
          <div>
            <h2>Train Overview</h2>
            <p>Latest records returned by the railway API.</p>
          </div>
          <span className="dashboard-live-label">
            ● API DATA
          </span>
        </div>

        {loading ? (
          <div className="dashboard-message">
            Loading train information...
          </div>
        ) : trains.length === 0 ? (
          <div className="dashboard-message">
            {error
              ? 'Train data could not be loaded.'
              : 'No train records are available.'}
          </div>
        ) : (
          <div className="dashboard-table-wrap">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Train</th>
                  <th>Route</th>
                  <th>Departure</th>
                  <th>Arrival</th>
                  <th>Delay</th>
                </tr>
              </thead>
              <tbody>
                {trains.slice(0, 8).map((train, index) => {
                  const delay =
                    Number(train.delay_minutes) || 0

                  return (
                    <tr
                      key={`${train.train_number}-${index}`}
                    >
                      <td>
                        <strong>{train.train_name}</strong>
                        <small>#{train.train_number}</small>
                      </td>
                      <td>
                        {train.source} → {train.destination}
                      </td>
                      <td>{train.departure || '—'}</td>
                      <td>{train.arrival || '—'}</td>
                      <td>
                        <span
                          className={
                            delay > 0
                              ? 'dashboard-delay'
                              : 'dashboard-ontime'
                          }
                        >
                          {delay > 0
                            ? `${delay} min`
                            : 'On time*'}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        <p className="dashboard-note">
          *On-time means no positive delay is recorded in the
          returned data; it does not confirm live train status.
        </p>
      </section>

      <section className="dashboard-bottom">
        <div>
          <span>🧭</span>
          <h3>Plan a Journey</h3>
          <p>Choose stations and review available train routes.</p>
        </div>

        <div>
          <span>⚠️</span>
          <h3>Connection Risk</h3>
          <p>Review connection timing and potential journey risks.</p>
        </div>

        <div>
          <span>🌦️</span>
          <h3>Weather Insights</h3>
          <p>Check weather information that may affect travel.</p>
        </div>
      </section>
    </main>
  )
}
