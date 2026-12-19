import { useCallback, useEffect, useMemo, useState } from 'react'
import api, { getApiError } from '../services/api'
import './MyJourneys.css'

interface Journey {
  id: string
  first_train: string
  second_train: string
  journey_date: string
  second_train_date?: string | null
  risk_level: string
  buffer_minutes: number
  monitoring_enabled: boolean
  created_at: string
  updated_at: string
}

interface JourneyHistoryEntry {
  id?: number
  risk_level: string
  buffer_minutes: number
  confidence_level?: string
  recorded_at: string
}

interface HistoryResponse {
  success: boolean
  count: number
  history: JourneyHistoryEntry[]
}

interface JourneysResponse {
  success: boolean
  count: number
  journeys: Journey[]
}

function formatDate(value?: string | null): string {
  if (!value) return 'Not specified'

  const date = new Date(`${value.slice(0, 10)}T00:00:00`)
  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function formatTimestamp(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function riskClass(value: string): string {
  const risk = value.toLowerCase()
  if (risk.includes('critical')) return 'critical'
  if (risk.includes('high')) return 'high'
  if (risk.includes('medium') || risk.includes('moderate')) return 'medium'
  if (risk.includes('low')) return 'low'
  return 'unknown'
}

export default function MyJourneys() {
  const [journeys, setJourneys] = useState<Journey[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('ALL')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [history, setHistory] = useState<Record<string, JourneyHistoryEntry[]>>({})
  const [historyLoading, setHistoryLoading] = useState<string | null>(null)
  const [historyErrors, setHistoryErrors] = useState<Record<string, string>>({})
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [notice, setNotice] = useState('')

  const loadJourneys = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get< JourneysResponse >('/journeys')
      setJourneys(response.data.journeys ?? [])
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadJourneys()
  }, [loadJourneys])

  const filteredJourneys = useMemo(() => {
    const query = search.trim().toLowerCase()

    return journeys.filter((journey) => {
      const matchesSearch =
        !query ||
        journey.id.toLowerCase().includes(query) ||
        journey.first_train.toLowerCase().includes(query) ||
        journey.second_train.toLowerCase().includes(query)

      const matchesRisk =
        filter === 'ALL' ||
        journey.risk_level.toUpperCase() === filter

      return matchesSearch && matchesRisk
    })
  }, [journeys, search, filter])

  const loadHistory = async (journeyId: string) => {
    setHistoryLoading(journeyId)
    setHistoryErrors((previous) => ({ ...previous, [journeyId]: '' }))

    try {
      const response = await api.get<HistoryResponse>(
        `/journeys/${encodeURIComponent(journeyId)}/history`,
      )
      setHistory((previous) => ({
        ...previous,
        [journeyId]: response.data.history ?? [],
      }))
    } catch (err) {
      setHistoryErrors((previous) => ({
        ...previous,
        [journeyId]: getApiError(err),
      }))
    } finally {
      setHistoryLoading(null)
    }
  }

  const toggleHistory = async (journeyId: string) => {
    if (expandedId === journeyId) {
      setExpandedId(null)
      return
    }

    setExpandedId(journeyId)

    if (history[journeyId] === undefined) {
      await loadHistory(journeyId)
    }
  }

  const refreshRisk = async (journeyId: string) => {
    setActionLoading(journeyId)
    setNotice('')
    setError('')

    try {
      await api.post(
        `/journeys/${encodeURIComponent(journeyId)}/refresh`,
      )
      setNotice('Connection risk refreshed successfully.')
      await loadJourneys()

      if (expandedId === journeyId) {
        await loadHistory(journeyId)
      }
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setActionLoading(null)
    }
  }

  const deleteJourney = async (journeyId: string) => {
    const confirmed = window.confirm(
      `Delete journey ${journeyId}? This action cannot be undone.`,
    )

    if (!confirmed) return

    setActionLoading(journeyId)
    setNotice('')
    setError('')

    try {
      await api.delete(`/journeys/${encodeURIComponent(journeyId)}`)
      setJourneys((previous) =>
        previous.filter((journey) => journey.id !== journeyId),
      )
      setHistory((previous) => {
        const next = { ...previous }
        delete next[journeyId]
        return next
      })
      setExpandedId((previous) =>
        previous === journeyId ? null : previous,
      )
      setNotice('Journey deleted successfully.')
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setActionLoading(null)
    }
  }

  const highRiskCount = journeys.filter((journey) =>
    ['HIGH', 'CRITICAL'].includes(journey.risk_level.toUpperCase()),
  ).length

  const lowRiskCount = journeys.filter((journey) =>
    journey.risk_level.toUpperCase() === 'LOW',
  ).length

  return (
    <main className="my-journeys-page">
      <section className="journeys-hero">
        <div>
          <span className="journeys-eyebrow">FOGSENSE AI / JOURNEY MANAGEMENT</span>
          <h1>My Journeys</h1>
          <p>
            Keep track of your saved connections, monitor transfer risks,
            and review previous risk assessments.
          </p>
        </div>

        <button
          type="button"
          className="journeys-refresh-button"
          onClick={() => void loadJourneys()}
          disabled={loading}
        >
          <span aria-hidden="true">↻</span>
          {loading ? 'Loading...' : 'Refresh list'}
        </button>
      </section>

      <section className="journeys-stat-grid" aria-label="Journey statistics">
        <article className="journeys-stat-card">
          <span className="journeys-stat-icon">↗</span>
          <div>
            <p>Total journeys</p>
            <strong>{journeys.length}</strong>
            <span>Saved connections</span>
          </div>
        </article>

        <article className="journeys-stat-card">
          <span className="journeys-stat-icon journeys-stat-warning">!</span>
          <div>
            <p>High / critical risk</p>
            <strong>{highRiskCount}</strong>
            <span>Need extra attention</span>
          </div>
        </article>

        <article className="journeys-stat-card">
          <span className="journeys-stat-icon journeys-stat-safe">✓</span>
          <div>
            <p>Low risk</p>
            <strong>{lowRiskCount}</strong>
            <span>Current saved assessments</span>
          </div>
        </article>
      </section>

      {notice && (
        <div className="journeys-notice" role="status">
          <span aria-hidden="true">✓</span> {notice}
          <button type="button" onClick={() => setNotice('')} aria-label="Dismiss message">
            ×
          </button>
        </div>
      )}

      {error && (
        <div className="journeys-error" role="alert">
          <strong>Something went wrong.</strong>
          <span>{error}</span>
          <button type="button" onClick={() => void loadJourneys()}>
            Try again
          </button>
        </div>
      )}

      <section className="journeys-list-panel">
        <div className="journeys-list-heading">
          <div>
            <h2>Saved connections</h2>
            <p>Search, inspect history, or update a journey's risk assessment.</p>
          </div>
          <span className="journeys-count">{filteredJourneys.length} results</span>
        </div>

        <div className="journeys-toolbar">
          <label className="journeys-search">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search train number or journey ID..."
              aria-label="Search journeys"
            />
          </label>

          <label className="journeys-filter">
            <span>Risk level</span>
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              aria-label="Filter by risk level"
            >
              <option value="ALL">All risks</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </label>
        </div>

        {loading ? (
          <div className="journeys-state">
            <span className="journeys-spinner" />
            <h3>Loading your journeys</h3>
            <p>Connecting to FogSense AI...</p>
          </div>
        ) : journeys.length === 0 && !error ? (
          <div className="journeys-state">
            <span className="journeys-empty-icon">⌁</span>
            <h3>No saved journeys yet</h3>
            <p>
              Your saved connections will appear here after you create a journey
              in the Journey Planner.
            </p>
          </div>
        ) : filteredJourneys.length === 0 ? (
          <div className="journeys-state">
            <h3>No matching journeys</h3>
            <p>Try another train number, journey ID, or risk filter.</p>
            <button
              type="button"
              className="journeys-secondary-button"
              onClick={() => {
                setSearch('')
                setFilter('ALL')
              }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="journeys-list">
            {filteredJourneys.map((journey) => (
              <article className="journey-card" key={journey.id}>
                <div className="journey-card-top">
                  <span className="journey-id">{journey.id}</span>
                  <span className={`journey-risk journey-risk-${riskClass(journey.risk_level)}`}>
                    {journey.risk_level || 'UNKNOWN'} RISK
                  </span>
                </div>

                <div className="journey-route">
                  <div className="journey-train">
                    <span className="journey-train-dot" />
                    <div>
                      <span className="journey-route-label">FIRST TRAIN</span>
                      <strong>{journey.first_train}</strong>
                    </div>
                  </div>

                  <div className="journey-route-connector" aria-hidden="true">
                    <span />
                    <small>TRANSFER</small>
                    <span />
                  </div>

                  <div className="journey-train">
                    <span className="journey-train-dot journey-train-dot-second" />
                    <div>
                      <span className="journey-route-label">CONNECTING TRAIN</span>
                      <strong>{journey.second_train}</strong>
                    </div>
                  </div>
                </div>

                <div className="journey-details-grid">
                  <div>
                    <span>Journey date</span>
                    <strong>{formatDate(journey.journey_date)}</strong>
                  </div>
                  <div>
                    <span>Second train date</span>
                    <strong>{formatDate(journey.second_train_date)}</strong>
                  </div>
                  <div>
                    <span>Transfer buffer</span>
                    <strong>
                      {typeof journey.buffer_minutes === 'number'
                        ? `${journey.buffer_minutes} min`
                        : '—'}
                    </strong>
                  </div>
                  <div>
                    <span>Monitoring</span>
                    <strong className={journey.monitoring_enabled ? 'journey-monitor-on' : ''}>
                      {journey.monitoring_enabled ? 'Enabled' : 'Disabled'}
                    </strong>
                  </div>
                </div>

                <div className="journey-card-footer">
                  <span className="journey-updated">
                    Updated {formatTimestamp(journey.updated_at)}
                  </span>

                  <div className="journey-actions">
                    <button
                      type="button"
                      className="journeys-secondary-button"
                      onClick={() => void toggleHistory(journey.id)}
                      disabled={actionLoading === journey.id}
                    >
                      {expandedId === journey.id ? 'Hide history' : 'Risk history'}
                    </button>

                    <button
                      type="button"
                      className="journeys-secondary-button"
                      onClick={() => void refreshRisk(journey.id)}
                      disabled={actionLoading === journey.id}
                    >
                      {actionLoading === journey.id ? 'Working...' : '↻ Refresh risk'}
                    </button>

                    <button
                      type="button"
                      className="journeys-delete-button"
                      onClick={() => void deleteJourney(journey.id)}
                      disabled={actionLoading === journey.id}
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {expandedId === journey.id && (
                  <section className="journey-history-panel">
                    <div className="journey-history-heading">
                      <div>
                        <h3>Risk assessment history</h3>
                        <p>Previous assessments recorded for this journey.</p>
                      </div>
                      <button
                        type="button"
                        className="journeys-text-button"
                        onClick={() => void loadHistory(journey.id)}
                        disabled={historyLoading === journey.id}
                      >
                        Reload history
                      </button>
                    </div>

                    {historyLoading === journey.id ? (
                      <p className="journey-history-message">Loading assessment history...</p>
                    ) : historyErrors[journey.id] ? (
                      <div className="journeys-error">
                        <span>{historyErrors[journey.id]}</span>
                        <button type="button" onClick={() => void loadHistory(journey.id)}>
                          Retry
                        </button>
                      </div>
                    ) : (history[journey.id] ?? []).length === 0 ? (
                      <p className="journey-history-message">
                        No history records are available for this journey.
                      </p>
                    ) : (
                      <div className="journey-history-table-wrap">
                        <table className="journey-history-table">
                          <thead>
                            <tr>
                              <th>Recorded at</th>
                              <th>Risk level</th>
                              <th>Buffer</th>
                              <th>Confidence</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(history[journey.id] ?? []).map((entry, index) => (
                              <tr key={`${entry.recorded_at}-${entry.id ?? index}`}>
                                <td>{formatTimestamp(entry.recorded_at)}</td>
                                <td>
                                  <span className={`journey-risk journey-risk-${riskClass(entry.risk_level)}`}>
                                    {entry.risk_level}
                                  </span>
                                </td>
                                <td>{entry.buffer_minutes} min</td>
                                <td>{entry.confidence_level || '—'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      <p className="journeys-disclaimer">
        Risk assessments are estimates based on available project data. Always
        verify railway schedules and connection details with official sources.
      </p>
    </main>
  )
}