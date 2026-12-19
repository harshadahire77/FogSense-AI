
import { useCallback, useEffect, useState } from 'react'
import api, { getApiError } from '../services/api'
import './Weather.css'

interface Station {
  station_code: string
  station_name: string
  city: string
  state?: string
}

interface FogAnalysis {
  risk_level: string
  visibility_meters: number | null
  visibility_km?: number | null
  fog_detected: boolean
  warning?: string
}

interface WeatherData {
  success: boolean
  station: Station
  data_source: string
  is_live: boolean
  temperature_c?: number | null
  humidity_percent?: number | null
  wind_speed_kmh?: number | null
  visibility_meters?: number | null
  precipitation_mm?: number | null
  fog_analysis: FogAnalysis
  weather_time?: string
  timestamp?: string
  message?: string
}

const STATIONS: Station[] = [
  { station_code: 'PUNE', station_name: 'Pune Junction', city: 'Pune', state: 'Maharashtra' },
  { station_code: 'CSMT', station_name: 'Chhatrapati Shivaji Maharaj Terminus', city: 'Mumbai', state: 'Maharashtra' },
  { station_code: 'NDLS', station_name: 'New Delhi Railway Station', city: 'New Delhi' },
]

function displayValue(value: number | null | undefined, unit: string) {
  return typeof value === 'number' && Number.isFinite(value)
    ? `${value.toLocaleString(undefined, { maximumFractionDigits: 1 })}${unit}`
    : 'N/A'
}

export default function Weather() {
  const [stationCode, setStationCode] = useState('PUNE')
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [simulation, setSimulation] = useState(false)

  const loadWeather = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get<WeatherData>(
        `/weather/${encodeURIComponent(stationCode)}`,
        { params: simulation ? { simulation: true } : {} },
      )
      setWeather(response.data)
    } catch (err) {
      setWeather(null)
      setError(getApiError(err))
    } finally {
      setLoading(false)
    }
  }, [stationCode, simulation])

  useEffect(() => {
    void loadWeather()
  }, [loadWeather])

  const risk = weather?.fog_analysis.risk_level?.toUpperCase() ?? 'UNKNOWN'
  const riskClass = risk.toLowerCase()

  return (
    <main className="weather-page">
      <section className="weather-hero">
        <div>
          <span className="weather-eyebrow">FOGSENSE AI · WEATHER INTELLIGENCE</span>
          <h1>Weather &amp; Fog Monitor</h1>
          <p>Monitor station weather, visibility and potential fog-related journey risks.</p>
        </div>
        <div className="weather-hero-icon" aria-hidden="true">🌫️</div>
      </section>

      <section className="weather-controls">
        <label>
          <span>Railway station</span>
          <select
            value={stationCode}
            onChange={(event) => setStationCode(event.target.value)}
            disabled={loading}
          >
            {STATIONS.map((station) => (
              <option key={station.station_code} value={station.station_code}>
                {station.station_name} ({station.station_code})
              </option>
            ))}
          </select>
        </label>

        <label className="simulation-toggle">
          <input
            type="checkbox"
            checked={simulation}
            onChange={(event) => setSimulation(event.target.checked)}
            disabled={loading}
          />
          Use simulation data
        </label>

        <button
          className="weather-refresh"
          type="button"
          onClick={() => void loadWeather()}
          disabled={loading}
        >
          {loading ? 'Loading…' : '↻ Refresh weather'}
        </button>
      </section>

      {weather && (
        <div className={`weather-source ${weather.is_live ? 'source-live' : 'source-simulation'}`}>
          <span className="source-dot" />
          <strong>{weather.is_live ? 'Live weather' : 'Simulation data'}</strong>
          <span>Source: {weather.data_source}</span>
          {weather.weather_time && <span>Weather time: {weather.weather_time}</span>}
        </div>
      )}

      {loading && (
        <div className="weather-message" role="status">
          Loading weather conditions…
        </div>
      )}

      {error && !loading && (
        <div className="weather-error" role="alert">
          <strong>Weather unavailable</strong>
          <p>{error}</p>
          <p>Try simulation mode if the live weather provider is unavailable.</p>
          <button type="button" onClick={() => void loadWeather()}>Try again</button>
        </div>
      )}

      {weather && !loading && (
        <>
          <section className="weather-station">
            <div>
              <span className="weather-muted">SELECTED STATION</span>
              <h2>{weather.station.station_name}</h2>
              <p>{weather.station.city}{weather.station.state ? `, ${weather.station.state}` : ''}</p>
            </div>
            <span className="station-code">{weather.station.station_code}</span>
          </section>

          <section className="weather-metrics" aria-label="Weather metrics">
            <article className="weather-card">
              <span className="metric-icon">🌡️</span>
              <p>Temperature</p>
              <strong>{displayValue(weather.temperature_c, '°C')}</strong>
              <small>Current air temperature</small>
            </article>
            <article className="weather-card">
              <span className="metric-icon">💧</span>
              <p>Humidity</p>
              <strong>{displayValue(weather.humidity_percent, '%')}</strong>
              <small>Relative humidity</small>
            </article>
            <article className="weather-card">
              <span className="metric-icon">🌫️</span>
              <p>Visibility</p>
              <strong>{displayValue(weather.visibility_meters, ' m')}</strong>
              <small>
                {typeof weather.visibility_meters === 'number'
                  ? `${(weather.visibility_meters / 1000).toFixed(2)} km`
                  : 'Visibility unavailable'}
              </small>
            </article>
            <article className="weather-card">
              <span className="metric-icon">💨</span>
              <p>Wind speed</p>
              <strong>{displayValue(weather.wind_speed_kmh, ' km/h')}</strong>
              <small>Near-surface wind</small>
            </article>
            <article className="weather-card">
              <span className="metric-icon">🌧️</span>
              <p>Precipitation</p>
              <strong>{displayValue(weather.precipitation_mm, ' mm')}</strong>
              <small>Reported precipitation</small>
            </article>
          </section>

          <section className={`fog-risk-card risk-${riskClass}`}>
            <div className="risk-heading">
              <div>
                <span className="weather-muted">VISIBILITY ANALYSIS</span>
                <h2>Fog Risk Assessment</h2>
              </div>
              <span className={`risk-badge risk-badge-${riskClass}`}>{risk} RISK</span>
            </div>

            <div className="risk-status">
              <span className="risk-status-icon">
                {weather.fog_analysis.fog_detected ? '⚠️' : '✓'}
              </span>
              <div>
                <strong>
                  {weather.fog_analysis.fog_detected
                    ? 'Fog conditions detected'
                    : 'No fog detected by this analysis'}
                </strong>
                <p>
                  {weather.fog_analysis.warning ||
                    'Follow official railway advisories and local operating instructions.'}
                </p>
              </div>
            </div>

            <div className="risk-details">
              <div>
                <span>Visibility</span>
                <strong>{displayValue(weather.fog_analysis.visibility_meters, ' m')}</strong>
              </div>
              <div>
                <span>Assessment</span>
                <strong>{risk}</strong>
              </div>
              <div>
                <span>Data mode</span>
                <strong>{weather.is_live ? 'Live' : 'Simulation'}</strong>
              </div>
            </div>
          </section>

          <p className="weather-disclaimer">
            Weather and fog analysis are decision-support information, not a guarantee
            of railway conditions. Confirm disruptions and travel decisions with official
            railway sources. Simulation values are not actual observations.
          </p>
        </>
      )}
    </main>
  )
}
