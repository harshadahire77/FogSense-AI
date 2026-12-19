
import { useEffect, useState } from 'react'
import './Settings.css'

type Preferences = {
  theme: 'dark' | 'light'
  language: string
  notifications: boolean
  delayAlerts: boolean
  soundAlerts: boolean
}

const defaultPreferences: Preferences = {
  theme: 'dark',
  language: 'English',
  notifications: true,
  delayAlerts: true,
  soundAlerts: false,
}

function readPreferences(): Preferences {
  try {
    const saved = localStorage.getItem('fogsense-preferences')
    return saved ? { ...defaultPreferences, ...JSON.parse(saved) } : defaultPreferences
  } catch {
    return defaultPreferences
  }
}

type ToggleProps = {
  checked: boolean
  onChange: (value: boolean) => void
  label: string
}

function Toggle({ checked, onChange, label }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`settings-switch ${checked ? 'active' : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span />
    </button>
  )
}

export default function Settings() {
  const [preferences, setPreferences] = useState<Preferences>(readPreferences)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setSaved(false)
  }, [preferences])

  function update<K extends keyof Preferences>(
    key: K,
    value: Preferences[K],
  ) {
    setPreferences((current) => ({ ...current, [key]: value }))
  }

  function savePreferences() {
    try {
      localStorage.setItem(
        'fogsense-preferences',
        JSON.stringify(preferences),
      )
      setSaved(true)
    } catch {
      setSaved(false)
    }
  }

  return (
    <main className="settings-page">
      <header className="settings-heading">
        <div>
          <span className="settings-eyebrow">WORKSPACE / PREFERENCES</span>
          <h1>Settings</h1>
          <p>Personalize your FogSense AI experience.</p>
        </div>
        <div className="settings-heading-icon">⚙</div>
      </header>

      <section className="settings-card">
        <div className="settings-section-title">
          <span className="settings-icon">◐</span>
          <div>
            <h2>Appearance</h2>
            <p>Choose your preferred workspace appearance.</p>
          </div>
        </div>

        <div className="settings-theme-options">
          {(['dark', 'light'] as const).map((theme) => (
            <button
              type="button"
              key={theme}
              onClick={() => update('theme', theme)}
              className={`settings-theme-option ${
                preferences.theme === theme ? 'selected' : ''
              }`}
              aria-pressed={preferences.theme === theme}
            >
              <span className={`theme-preview ${theme}`}>
                <span />
                <span />
                <span />
              </span>
              <span className="theme-option-label">
                {theme === 'dark' ? '🌙 Dark mode' : '☀️ Light mode'}
              </span>
              {preferences.theme === theme && (
                <span className="theme-check">✓</span>
              )}
            </button>
          ))}
        </div>
        <p className="settings-note">
          Appearance preference is saved here. Applying it across the entire
          application requires connecting it to the app-wide theme control.
        </p>
      </section>

      <section className="settings-card">
        <div className="settings-section-title">
          <span className="settings-icon">♧</span>
          <div>
            <h2>Notifications</h2>
            <p>Manage updates and alerts for your journeys.</p>
          </div>
        </div>

        <div className="settings-row">
          <div>
            <h3>Enable notifications</h3>
            <p>Master preference for application notifications.</p>
          </div>
          <Toggle
            label="Enable notifications"
            checked={preferences.notifications}
            onChange={(value) => update('notifications', value)}
          />
        </div>

        <div className="settings-row">
          <div>
            <h3>Train delay alerts</h3>
            <p>Keep delay warnings enabled in your preferences.</p>
          </div>
          <Toggle
            label="Train delay alerts"
            checked={preferences.delayAlerts}
            onChange={(value) => update('delayAlerts', value)}
          />
        </div>

        <div className="settings-row">
          <div>
            <h3>Sound alerts</h3>
            <p>Preference for audible alert notifications.</p>
          </div>
          <Toggle
            label="Sound alerts"
            checked={preferences.soundAlerts}
            onChange={(value) => update('soundAlerts', value)}
          />
        </div>
      </section>

      <section className="settings-card">
        <div className="settings-section-title">
          <span className="settings-icon">文</span>
          <div>
            <h2>Language & Region</h2>
            <p>Choose the language you prefer to use.</p>
          </div>
        </div>

        <label className="settings-label" htmlFor="settings-language">
          Display language
        </label>
        <select
          id="settings-language"
          className="settings-select"
          value={preferences.language}
          onChange={(event) => update('language', event.target.value)}
        >
          <option>English</option>
          <option>हिन्दी</option>
          <option>मराठी</option>
        </select>
        <p className="settings-note">
          This saves your language preference; translating the full interface
          requires adding language support separately.
        </p>
      </section>

      <footer className="settings-footer">
        <p>
          {saved
            ? '✓ Preferences saved successfully.'
            : 'Remember to save your changes.'}
        </p>
        <button
          type="button"
          className="settings-save-button"
          onClick={savePreferences}
        >
          Save preferences →
        </button>
      </footer>
    </main>
  )
}
