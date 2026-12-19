import { useEffect, useState } from 'react'
import {
  getStations,
  getTrainsBetween,
} from '../services/trainService'
import type { Station, Train } from '../services/trainService'
import {
  calculateConnectionRisk,
} from '../services/riskService'
import type { RiskResult } from '../services/riskService'
import './RiskAnalysis.css'

export default function RiskAnalysis() {
  const [stations, setStations] = useState<Station[]>([])
  const [source, setSource] = useState('')
  const [transferStation, setTransferStation] = useState('')
  const [destination, setDestination] = useState('')

  const [firstTrains, setFirstTrains] = useState<Train[]>([])
  const [secondTrains, setSecondTrains] = useState<Train[]>([])
  const [firstTrainNumber, setFirstTrainNumber] = useState('')
  const [secondTrainNumber, setSecondTrainNumber] = useState('')

  const [journeyDate, setJourneyDate] = useState(
    new Date().toISOString().split('T')[0],
  )
  const [luggage, setLuggage] = useState(false)
  const [elderly, setElderly] = useState(false)
  const [wheelchair, setWheelchair] = useState(false)

  const [result, setResult] = useState<RiskResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    getStations()
      .then(setStations)
      .catch(() => setError('Unable to load stations. Check the backend.'))
  }, [])

  useEffect(() => {
    setFirstTrains([])
    setFirstTrainNumber('')
    setResult(null)

    if (!source || !transferStation || source === transferStation) return

    getTrainsBetween(source, transferStation)
      .then(setFirstTrains)
      .catch(() => setError('Unable to load first-leg trains.'))
  }, [source, transferStation])

  useEffect(() => {
    setSecondTrains([])
    setSecondTrainNumber('')
    setResult(null)

    if (
      !transferStation ||
      !destination ||
      transferStation === destination
    ) return

    getTrainsBetween(transferStation, destination)
      .then(setSecondTrains)
      .catch(() => setError('Unable to load second-leg trains.'))
  }, [transferStation, destination])

  const selectedFirstTrain = firstTrains.find(
    (train) => train.train_number === firstTrainNumber,
  )

  const selectedSecondTrain = secondTrains.find(
    (train) => train.train_number === secondTrainNumber,
  )

  async function handleAnalyze() {
    if (
      !selectedFirstTrain ||
      !selectedSecondTrain ||
      !journeyDate
    ) {
      setError('Select both trains and your journey date.')
      return
    }

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const riskResult = await calculateConnectionRisk({
        first_train: selectedFirstTrain.train_number,
        second_train: selectedSecondTrain.train_number,
        journey_date: journeyDate,
        second_train_date: journeyDate,
        luggage,
        elderly,
        wheelchair,
      })

      setResult(riskResult)
    } catch {
      setError(
        'Risk analysis failed. Confirm that the backend is running and try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  const riskLevel = String(result?.risk?.level ?? 'unknown').toLowerCase()
  const riskClass = ['low', 'medium', 'high'].includes(riskLevel)
    ? riskLevel
    : 'unknown'

  const stationName = (code: string) =>
    stations.find((station) => station.station_code === code)
      ?.station_name ?? code

  return (
    <main className="risk-page">
      <section className="risk-hero">
        <div>
          <span className="risk-eyebrow">FOGSENSE AI · SMART TRAVEL</span>
          <h1>Connection Risk Analysis</h1>
          <p>
            Check your train transfer, available time, and potential
            connection risks before you travel.
          </p>
        </div>
        <div className="risk-hero-icon" aria-hidden="true">◉</div>
      </section>

      <section className="risk-panel">
        <div className="risk-section-heading">
          <div>
            <h2>Plan your connection</h2>
            <p>Select the two trains connected by your transfer station.</p>
          </div>
          <span className="risk-step-badge">2 train legs</span>
        </div>

        <div className="risk-form-grid">
          <label className="risk-field">
            <span>Starting station</span>
            <select
              value={source}
              onChange={(event) => {
                setSource(event.target.value)
                setTransferStation('')
                setDestination('')
              }}
            >
              <option value="">Choose starting station</option>
              {stations.map((station) => (
                <option key={station.station_code} value={station.station_code}>
                  {station.station_name} ({station.station_code})
                </option>
              ))}
            </select>
          </label>

          <label className="risk-field">
            <span>Transfer station</span>
            <select
              value={transferStation}
              onChange={(event) => {
                setTransferStation(event.target.value)
                setDestination('')
              }}
              disabled={!source}
            >
              <option value="">Choose transfer station</option>
              {stations
                .filter((station) => station.station_code !== source)
                .map((station) => (
                  <option key={station.station_code} value={station.station_code}>
                    {station.station_name} ({station.station_code})
                  </option>
                ))}
            </select>
          </label>

          <label className="risk-field">
            <span>Destination station</span>
            <select
              value={destination}
              onChange={(event) => setDestination(event.target.value)}
              disabled={!transferStation}
            >
              <option value="">Choose destination</option>
              {stations
                .filter(
                  (station) =>
                    station.station_code !== source &&
                    station.station_code !== transferStation,
                )
                .map((station) => (
                  <option key={station.station_code} value={station.station_code}>
                    {station.station_name} ({station.station_code})
                  </option>
                ))}
            </select>
          </label>

          <label className="risk-field">
            <span>Journey date</span>
            <input
              type="date"
              value={journeyDate}
              min={new Date().toISOString().split('T')[0]}
              onChange={(event) => setJourneyDate(event.target.value)}
            />
          </label>

          <label className="risk-field">
            <span>First train</span>
            <select
              value={firstTrainNumber}
              onChange={(event) => {
                setFirstTrainNumber(event.target.value)
                setResult(null)
              }}
              disabled={!firstTrains.length}
            >
              <option value="">Select first train</option>
              {firstTrains.map((train) => (
                <option key={train.train_number} value={train.train_number}>
                  {train.train_number} — {train.train_name}
                </option>
              ))}
            </select>
            {source && transferStation && firstTrains.length === 0 && (
              <small>No trains found for this route.</small>
            )}
          </label>

          <label className="risk-field">
            <span>Connecting train</span>
            <select
              value={secondTrainNumber}
              onChange={(event) => {
                setSecondTrainNumber(event.target.value)
                setResult(null)
              }}
              disabled={!secondTrains.length}
            >
              <option value="">Select connecting train</option>
              {secondTrains.map((train) => (
                <option key={train.train_number} value={train.train_number}>
                  {train.train_number} — {train.train_name}
                </option>
              ))}
            </select>
            {transferStation && destination && secondTrains.length === 0 && (
              <small>No trains found for this route.</small>
            )}
          </label>
        </div>

        <div className="risk-traveller-options">
          <h3>Passenger requirements</h3>
          <p>Choose any that apply to your journey.</p>
          <div className="risk-checkboxes">
            <label>
              <input
                type="checkbox"
                checked={luggage}
                onChange={(event) => setLuggage(event.target.checked)}
              />
              <span>Extra luggage</span>
            </label>
            <label>
              <input
                type="checkbox"
                checked={elderly}
                onChange={(event) => setElderly(event.target.checked)}
              />
              <span>Elderly passenger</span>
            </label>
            <label>
              <input
                type="checkbox"
                checked={wheelchair}
                onChange={(event) => setWheelchair(event.target.checked)}
              />
              <span>Wheelchair assistance</span>
            </label>
          </div>
        </div>

        {error && <p className="risk-error" role="alert">{error}</p>}

        <button
          className="risk-analyze-button"
          type="button"
          onClick={handleAnalyze}
          disabled={loading || !selectedFirstTrain || !selectedSecondTrain}
        >
          {loading ? 'Analyzing connection…' : 'Analyze Connection Risk →'}
        </button>
      </section>

      {result && (
        <section className="risk-results" aria-live="polite">
          <div className="risk-section-heading">
            <div>
              <h2>Analysis results</h2>
              <p>Review your transfer time and suggested next steps.</p>
            </div>
            <span className={`risk-status risk-status-${riskClass}`}>
              {riskLevel.toUpperCase()} RISK
            </span>
          </div>

          <div className="risk-metrics-grid">
            <article className="risk-metric-card">
              <span>Transfer time available</span>
              <strong>{result.available_minutes ?? '—'} min</strong>
            </article>
            <article className="risk-metric-card">
              <span>Transfer time required</span>
              <strong>{result.required_transfer_minutes ?? '—'} min</strong>
            </article>
            <article className="risk-metric-card">
              <span>Time buffer</span>
              <strong>
                {result.buffer_minutes == null
                  ? '—'
                  : `${result.buffer_minutes} min`}
              </strong>
            </article>
            <article className="risk-metric-card">
              <span>Confidence score</span>
              <strong>
                {result.confidence?.score == null
                  ? '—'
                  : `${result.confidence.score}%`}
              </strong>
            </article>
          </div>

          <div className={`risk-message-card risk-message-${riskClass}`}>
            <h3>Risk assessment</h3>
            <p>{result.risk?.message ?? 'Risk assessment returned no message.'}</p>
            {result.alert_required && (
              <p className="risk-alert">
                Attention: your connection may require extra care. Review the
                recommendation below before travelling.
              </p>
            )}
          </div>

          <div className="risk-journey-card">
            <h3>Your journey</h3>
            <div className="risk-journey-leg">
              <span className="risk-leg-dot" />
              <div>
                <strong>
  {selectedFirstTrain?.train_name ?? firstTrainNumber}
</strong>
<p>
  {firstTrainNumber}
  {' · '}
  {stationName(source)} → {stationName(transferStation)}
</p>
              </div>
            </div>
            <div className="risk-journey-transfer">
              <span>
                Transfer at {result.transfer_station ?? transferStation}
              </span>
              {result.transfer?.estimated_minutes != null && (
                <span>
                  Estimated transfer: {result.transfer.estimated_minutes} min
                </span>
              )}
            </div>
            <div className="risk-journey-leg">
              <span className="risk-leg-dot risk-leg-dot-second" />
              <div>
                <strong>
  {selectedSecondTrain?.train_name ?? secondTrainNumber}
</strong>
<p>
  {secondTrainNumber}
  {' · '}
  {stationName(transferStation)} → {stationName(destination)}
</p>
              </div>
            </div>
          </div>

          <div className="risk-recommendation-card">
            <h3>Recommended action</h3>
            <p>
              {result.recommendation ??
                'Review the transfer details and allow sufficient time between trains.'}
            </p>
          </div>
        </section>
      )}
    </main>
  )
}