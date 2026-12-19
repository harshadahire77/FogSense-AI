
import { useEffect, useState } from 'react'
import {
  searchRecommendedAlternatives,
} from '../services/alternativeService'
import type {
  AlternativeRequest,
  AlternativeResponse,
  AlternativeTrain,
} from '../services/alternativeService'
import './Alternatives.css'

const STORAGE_KEY = 'fogsense-alternative-request'

export default function Alternatives() {
  const [request, setRequest] = useState<AlternativeRequest | null>(null)
  const [result, setResult] = useState<AlternativeResponse | null>(null)
  const [searchNextDay, setSearchNextDay] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY)

      if (!saved) {
        setError(
          'No saved journey found. Return to Journey Planner, select both trains, calculate connection risk, and then search alternatives.',
        )
        return
      }

      const parsed = JSON.parse(saved) as AlternativeRequest

      if (
        !parsed.first_train ||
        !parsed.second_train ||
        !parsed.journey_date ||
        !parsed.second_train_date
      ) {
        setError(
          'Saved journey is incomplete. Return to Journey Planner and calculate connection risk again.',
        )
        return
      }

      setRequest(parsed)
      setSearchNextDay(parsed.search_next_day ?? true)
    } catch {
      setError('Could not read the saved journey. Please try again from Journey Planner.')
    }
  }, [])

  async function searchAlternatives() {
    if (!request) {
      setError('Please select your trains in Journey Planner first.')
      return
    }

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const response = await searchRecommendedAlternatives({
        ...request,
        search_next_day: searchNextDay,
      })

      setResult(response)

      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          ...request,
          search_next_day: searchNextDay,
        }),
      )

      if (response.alternatives.length === 0) {
        setError(
          'No suitable alternative trains were found. Try enabling next-day search or check another journey.',
        )
      }
    } catch {
      setError(
        'Unable to load recommendations. Check that the backend is running and the API request is valid.',
      )
    } finally {
      setLoading(false)
    }
  }

  function timeLabel(value?: string | null): string {
    if (!value) return 'Time unavailable'

    const parsed = new Date(value)

    return Number.isNaN(parsed.getTime())
      ? value
      : parsed.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        })
  }

  function renderTrain(train: AlternativeTrain, index: number) {
    const risk = train.connection_risk.toLowerCase()

    return (
      <article
        className={`alternative-train ${
          train.recommended ? 'recommended-train' : ''
        }`}
        key={`${train.train_number}-${train.journey_date}-${index}`}
      >
        <div className="alternative-train-top">
          <div className="alternative-train-title">
            <h3>{train.train_name}</h3>
            <p>{train.train_number}</p>
          </div>

          {train.recommended && (
            <span className="recommended-label">
              Recommended
            </span>
          )}
        </div>

        <div className="alternative-route">
          <strong>{train.source}</strong>
          <span>→</span>
          <strong>{train.destination}</strong>
        </div>

        <div className="alternative-metrics">
          <div>
            <span>Journey date</span>
            <strong>{train.journey_date}</strong>
          </div>

          <div>
            <span>Departure</span>
            <strong>
              {timeLabel(
                train.expected_departure ??
                  train.scheduled_departure,
              )}
            </strong>
          </div>

          <div>
            <span>Arrival</span>
            <strong>{timeLabel(train.expected_arrival)}</strong>
          </div>

          <div>
            <span>Waiting time</span>
            <strong>{train.waiting_minutes} min</strong>
          </div>

          <div>
            <span>Transfer buffer</span>
            <strong>{train.buffer_minutes} min</strong>
          </div>

          <div>
            <span>Journey duration</span>
            <strong>{train.journey_duration_minutes} min</strong>
          </div>
        </div>

        <div className="alternative-footer">
          <span
            className={`risk-badge ${
              risk === 'low'
                ? 'risk-low'
                : risk === 'medium'
                  ? 'risk-medium'
                  : risk === 'high'
                    ? 'risk-high'
                    : 'risk-unknown'
            }`}
          >
            {train.connection_risk} risk
          </span>

          <span className="alternative-status">
            {train.status ?? 'Status unavailable'}
          </span>
        </div>
      </article>
    )
  }

  return (
    <main className="alternatives-page">
      <header className="alternatives-header">
        <p className="alternatives-eyebrow">
          FOGSENSE AI · SMART RAIL
        </p>
        <h1>Alternative Trains</h1>
        <p>
          Find alternative connecting trains for your selected journey.
        </p>
        <span className="alternatives-badge">
          Recommendation engine
        </span>
      </header>

      <section className="alternatives-card">
        <h2>Your selected journey</h2>

        {request ? (
          <>
            <div className="original-connection">
              <p>
                <strong>First train:</strong> {request.first_train}
              </p>
              <p>
                <strong>Connecting train:</strong> {request.second_train}
              </p>
              <p>
                <strong>Journey date:</strong> {request.journey_date}
              </p>
              <p>
                <strong>Connecting train date:</strong>{' '}
                {request.second_train_date}
              </p>
            </div>

            <div className="alternatives-preferences">
              <label className="alternatives-check">
                <input
                  type="checkbox"
                  checked={searchNextDay}
                  onChange={(event) =>
                    setSearchNextDay(event.target.checked)
                  }
                  disabled={loading}
                />
                Search next day
              </label>
            </div>

            <button
              className="alternatives-search-button"
              type="button"
              onClick={searchAlternatives}
              disabled={loading || !request}
            >
              {loading
                ? 'Finding recommendations...'
                : 'Find Alternative Trains'}
            </button>
          </>
        ) : (
          <p>
            Open Journey Planner and calculate connection risk for a
            journey before searching for alternatives.
          </p>
        )}

        {error && (
          <p className="alternatives-error" role="alert">
            {error}
          </p>
        )}
      </section>

      {result && (
        <>
          <section className="alternatives-card">
            <h2>Recommendation summary</h2>
            <p>{result.message}</p>

            <div className="alternatives-summary">
              <div>
                <span>Total alternatives</span>
                <strong>{result.total_alternatives}</strong>
              </div>
              <div>
                <span>Data source</span>
                <strong>{result.data_source}</strong>
              </div>
              <div>
                <span>Live data</span>
                <strong>{result.is_live ? 'Yes' : 'No'}</strong>
              </div>
            </div>

            {result.recommended_train && (
              <>
                <h3>Best recommendation</h3>
                {renderTrain(result.recommended_train, -1)}
              </>
            )}
          </section>

          <section className="alternatives-card">
            <h2>Alternative train results</h2>

            {result.alternatives.length === 0 ? (
              <p className="alternatives-empty">
                No suitable alternatives were returned for this journey.
              </p>
            ) : (
              <div className="alternatives-list">
                {result.alternatives.map(renderTrain)}
              </div>
            )}

            <p className="alternatives-disclaimer">
              Verify train timings and availability with official railway
              sources before travelling. Simulation results are not a
              guarantee of actual railway operations.
            </p>
          </section>
        </>
      )}
    </main>
  )
}
