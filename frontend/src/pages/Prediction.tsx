
import { useCallback, useEffect, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import api, { getApiError } from '../services/api'
import './Prediction.css'

type Trend = 'INCREASING' | 'RECOVERING' | 'STABLE' | string

interface PredictionInput {
  current_delay: number
  previous_delay: number
  temperature: number
  humidity: number
  visibility: number
  wind_speed: number
  remaining_distance: number
  hour: number
  historical_delay: number
}

interface PredictionResult {
  success: boolean
  model: string
  dataset_type: string
  current_delay_minutes: number
  predicted_delay_minutes: number
  additional_delay_minutes: number
  delay_trend: Trend
  experimental: boolean
  message: string
}

interface ModelStatus {
  success: boolean
  enabled: boolean
  model_available: boolean
  metrics_available: boolean
  dataset_type: string
  experimental: boolean
}

interface FeatureItem {
  feature: string
  importance: number
}

interface MetricsResponse {
  [key: string]: unknown
}

const initialInput: PredictionInput = {
  current_delay: 25,
  previous_delay: 20,
  temperature: 12,
  humidity: 92,
  visibility: 350,
  wind_speed: 12,
  remaining_distance: 180,
  hour: 8,
  historical_delay: 20,
}

const fields: {
  key: keyof PredictionInput
  label: string
  unit: string
  min: number
  max: number
  step: number
  hint: string
}[] = [
  { key: 'current_delay', label: 'Current delay', unit: 'min', min: 0, max: 180, step: 1, hint: 'Present train delay' },
  { key: 'previous_delay', label: 'Previous delay', unit: 'min', min: 0, max: 200, step: 1, hint: 'Earlier recorded delay' },
  { key: 'temperature', label: 'Temperature', unit: '°C', min: 2, max: 35, step: 0.5, hint: 'Ambient temperature' },
  { key: 'humidity', label: 'Humidity', unit: '%', min: 30, max: 100, step: 1, hint: 'Relative humidity' },
  { key: 'visibility', label: 'Visibility', unit: 'm', min: 50, max: 10000, step: 50, hint: 'Estimated visibility' },
  { key: 'wind_speed', label: 'Wind speed', unit: 'km/h', min: 0, max: 45, step: 0.5, hint: 'Local wind speed' },
  { key: 'remaining_distance', label: 'Remaining distance', unit: 'km', min: 10, max: 1200, step: 10, hint: 'Distance to destination' },
  { key: 'hour', label: 'Hour of day', unit: '24h', min: 0, max: 23, step: 1, hint: 'Use 0–23 format' },
  { key: 'historical_delay', label: 'Historical delay', unit: 'min', min: 0, max: 90, step: 1, hint: 'Historical average delay' },
]

function displayNumber(value: unknown, suffix = '') {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 'N/A'
  return `${value.toLocaleString(undefined, { maximumFractionDigits: 2 })}${suffix}`
}

function humanize(value: string) {
  return value
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (character) => character.toUpperCase())
}

function isNumericMetric(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

export default function Prediction() {
  const [input, setInput] = useState<PredictionInput>(initialInput)
  const [result, setResult] = useState<PredictionResult | null>(null)
  const [status, setStatus] = useState<ModelStatus | null>(null)
  const [metrics, setMetrics] = useState<MetricsResponse | null>(null)
  const [features, setFeatures] = useState<FeatureItem[]>([])
  const [loading, setLoading] = useState(false)
  const [pageLoading, setPageLoading] = useState(true)
  const [error, setError] = useState('')
  const [infoMessage, setInfoMessage] = useState('')

  const loadModelInfo = useCallback(async () => {
    setPageLoading(true)

    const [statusResponse, metricsResponse, featureResponse] =
      await Promise.allSettled([
        api.get<ModelStatus>('/ml/status'),
        api.get<MetricsResponse>('/ml/metrics'),
        api.get<{ features: FeatureItem[] }>('/ml/feature-importance'),
      ])

    if (statusResponse.status === 'fulfilled') {
      setStatus(statusResponse.value.data)
    } else {
      setStatus(null)
    }

    if (metricsResponse.status === 'fulfilled') {
      setMetrics(metricsResponse.value.data)
    } else {
      setMetrics(null)
    }

    if (featureResponse.status === 'fulfilled') {
      setFeatures(featureResponse.value.data.features ?? [])
    } else {
      setFeatures([])
    }

    setPageLoading(false)
  }, [])

  useEffect(() => {
    void loadModelInfo()
  }, [loadModelInfo])

  function updateInput(key: keyof PredictionInput, value: string) {
    const parsed = Number(value)
    if (!Number.isFinite(parsed)) return

    setInput((previous) => ({
      ...previous,
      [key]: parsed,
    }))
  }

  async function submitPrediction(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setInfoMessage('')
    setResult(null)

    try {
      const response = await api.post<PredictionResult>('/ml/predict', input)
      setResult(response.data)
      setInfoMessage('Prediction completed using the configured backend model.')
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setLoading(false)
    }
  }

  const numericMetrics = metrics
    ? Object.entries(metrics).filter(
        ([key, value]) =>
          isNumericMetric(value) &&
          !/timestamp|time|version/i.test(key),
      )
    : []

  const trend = result?.delay_trend?.toUpperCase() ?? ''
  const trendClass =
    trend === 'INCREASING'
      ? 'trend-increasing'
      : trend === 'RECOVERING'
        ? 'trend-recovering'
        : 'trend-stable'

  return (
    <main className="prediction-page">
      <header className="prediction-hero">
        <div className="prediction-hero-copy">
          <span className="prediction-eyebrow">FOGSENSE AI / MACHINE LEARNING</span>
          <h1>Delay Prediction Studio</h1>
          <p>
            Explore experimental train-delay estimates using weather,
            visibility, distance and historical delay inputs.
          </p>
          <div className="prediction-hero-tags">
            <span><i className="prediction-dot" /> Model insights</span>
            <span>Experimental ML</span>
            <span>Decision support</span>
          </div>
        </div>
        <div className="prediction-hero-art" aria-hidden="true">
          <span className="prediction-orbit orbit-one" />
          <span className="prediction-orbit orbit-two" />
          <span className="prediction-art-icon">⌁</span>
          <span className="prediction-art-label">ML / 01</span>
        </div>
      </header>

      <section className="prediction-status-row" aria-label="Model status">
        <article className="prediction-status-card">
          <span className="prediction-status-icon">◈</span>
          <div>
            <span className="prediction-muted">Model status</span>
            <strong>
              {pageLoading
                ? 'Checking…'
                : status?.enabled && status.model_available
                  ? 'Available'
                  : 'Unavailable'}
            </strong>
          </div>
          <span
            className={`prediction-status-indicator ${
              status?.enabled && status.model_available ? 'indicator-online' : ''
            }`}
          />
        </article>

        <article className="prediction-status-card">
          <span className="prediction-status-icon">▤</span>
          <div>
            <span className="prediction-muted">Metrics</span>
            <strong>
              {pageLoading
                ? 'Loading…'
                : status?.metrics_available
                  ? 'Available'
                  : 'Unavailable'}
            </strong>
          </div>
        </article>

        <article className="prediction-status-card">
          <span className="prediction-status-icon">◇</span>
          <div>
            <span className="prediction-muted">Dataset</span>
            <strong>{status?.dataset_type ?? metrics?.dataset_type?.toString() ?? 'Unknown'}</strong>
          </div>
        </article>
      </section>

      {!pageLoading && (!status?.enabled || !status.model_available) && (
        <div className="prediction-notice" role="status">
          <strong>Model not ready</strong>
          <p>
            The prediction API reports that the model is disabled or its model
            file is unavailable. Check the backend configuration and trained
            model files before making a prediction.
          </p>
        </div>
      )}

      {error && (
        <div className="prediction-error" role="alert">
          <strong>Prediction could not be completed</strong>
          <p>{error}</p>
        </div>
      )}

      {infoMessage && (
        <div className="prediction-success" role="status">{infoMessage}</div>
      )}

      <div className="prediction-main-grid">
        <section className="prediction-panel prediction-form-panel">
          <div className="prediction-section-heading">
            <div>
              <span className="prediction-section-kicker">INPUT PARAMETERS</span>
              <h2>Journey conditions</h2>
              <p>Enter values within the supported model ranges.</p>
            </div>
            <span className="prediction-step-number">01</span>
          </div>

          <form onSubmit={submitPrediction}>
            <div className="prediction-input-grid">
              {fields.map((field) => (
                <label className="prediction-field" key={field.key}>
                  <span className="prediction-field-label">{field.label}</span>
                  <span className="prediction-input-wrap">
                    <input
                      type="number"
                      value={input[field.key]}
                      min={field.min}
                      max={field.max}
                      step={field.step}
                      required
                      onChange={(event) => updateInput(field.key, event.target.value)}
                      aria-label={field.label}
                    />
                    <span>{field.unit}</span>
                  </span>
                  <small>{field.hint} · {field.min}–{field.max}</small>
                </label>
              ))}
            </div>

            <div className="prediction-form-footer">
              <button
                type="button"
                className="prediction-reset-button"
                onClick={() => {
                  setInput(initialInput)
                  setError('')
                  setInfoMessage('')
                  setResult(null)
                }}
              >
                Reset values
              </button>
              <button
                type="submit"
                className="prediction-submit-button"
                disabled={loading || pageLoading || !status?.enabled || !status.model_available}
              >
                {loading ? 'Predicting…' : 'Run prediction'} <span>↗</span>
              </button>
            </div>
          </form>
        </section>

        <section className="prediction-panel prediction-result-panel">
          <div className="prediction-section-heading">
            <div>
              <span className="prediction-section-kicker">MODEL OUTPUT</span>
              <h2>Prediction result</h2>
              <p>Results appear here after a successful API response.</p>
            </div>
            <span className="prediction-step-number">02</span>
          </div>

          {loading ? (
            <div className="prediction-empty-state">
              <span className="prediction-spinner" />
              <strong>Analyzing journey conditions…</strong>
              <p>Waiting for the ML model response.</p>
            </div>
          ) : result ? (
            <div className="prediction-result-content">
              <div className="predicted-delay-block">
                <span>Predicted total delay</span>
                <div>
                  <strong>{displayNumber(result.predicted_delay_minutes)}</strong>
                  <span>min</span>
                </div>
                <small>Current delay: {displayNumber(result.current_delay_minutes)} min</small>
              </div>

              <div className="prediction-result-stats">
                <div>
                  <span>Additional delay</span>
                  <strong>
                    {result.additional_delay_minutes > 0 ? '+' : ''}
                    {displayNumber(result.additional_delay_minutes)} min
                  </strong>
                </div>
                <div>
                  <span>Delay trend</span>
                  <strong className={`prediction-trend ${trendClass}`}>
                    {humanize(trend || 'unknown')}
                  </strong>
                </div>
              </div>

              <div className="prediction-model-details">
                <span>Model</span>
                <strong>{result.model}</strong>
                <span>Dataset</span>
                <strong>{result.dataset_type}</strong>
              </div>

              <p className="prediction-result-message">{result.message}</p>
            </div>
          ) : (
            <div className="prediction-empty-state">
              <span className="prediction-empty-icon">⌁</span>
              <strong>Your prediction will appear here</strong>
              <p>Review the input values and select Run prediction.</p>
            </div>
          )}
        </section>
      </div>

      <section className="prediction-panel prediction-chart-panel">
        <div className="prediction-section-heading">
          <div>
            <span className="prediction-section-kicker">MODEL EXPLAINABILITY</span>
            <h2>Feature importance</h2>
            <p>Relative importance values returned by the backend model.</p>
          </div>
          <span className="prediction-step-number">03</span>
        </div>

        {features.length > 0 ? (
          <div className="prediction-chart-wrap">
            <ResponsiveContainer width="100%" height={320}>
              <BarChart
                data={features}
                layout="vertical"
                margin={{ top: 8, right: 24, left: 20, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" />
                <YAxis
                  type="category"
                  dataKey="feature"
                  width={145}
                  tickFormatter={(value: string) => humanize(value)}
                />
                <Tooltip
                  formatter={(value) => [String(value), 'Importance']}
                  labelFormatter={(label) => humanize(String(label))}
                />
                <Bar dataKey="importance" name="Importance" fill="#5d78ed" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="prediction-chart-empty">
            {pageLoading
              ? 'Loading feature importance…'
              : 'Feature importance is not available from the backend right now.'}
          </div>
        )}
      </section>

      <section className="prediction-panel prediction-metrics-panel">
        <div className="prediction-section-heading">
          <div>
            <span className="prediction-section-kicker">MODEL EVALUATION</span>
            <h2>Performance metrics</h2>
            <p>Numeric metrics are shown as provided by the metrics endpoint.</p>
          </div>
          <span className="prediction-step-number">04</span>
        </div>

        {numericMetrics.length > 0 ? (
          <div className="prediction-metric-grid">
            {numericMetrics.map(([key, value]) => (
              <article className="prediction-metric-tile" key={key}>
                <span>{humanize(key)}</span>
                <strong>{displayNumber(value)}</strong>
              </article>
            ))}
          </div>
        ) : (
          <div className="prediction-chart-empty">
            {pageLoading
              ? 'Loading model metrics…'
              : 'Performance metrics are unavailable. The prediction form may still work if the model is available.'}
          </div>
        )}
      </section>

      <footer className="prediction-disclaimer">
        <span>ⓘ</span>
        <p>
          <strong>Experimental decision support.</strong> This model uses synthetic
          railway data and is not a guarantee of actual train arrival times.
          Verify journey details and disruptions using official railway sources.
          No model confidence score is displayed unless the backend provides one.
        </p>
      </footer>
    </main>
  )
}
