
import { useCallback, useEffect, useState } from 'react'
import api, { getApiError } from '../services/api'
import './Notifications.css'

interface NotificationItem {
  id: string
  journey_id: string
  alert_type: string
  title: string
  message: string
  risk_level: string
  alternative_train?: {
    train_name?: string
    train_number?: string
    [key: string]: unknown
  } | null
  is_read: boolean
  created_at: string
}

interface NotificationsResponse {
  success: boolean
  count: number
  notifications: NotificationItem[]
}

interface UnreadCountResponse {
  success: boolean
  unread_count: number
}

type FilterType = 'all' | 'unread'

function formatDate(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function riskClass(value: string) {
  const risk = value.toLowerCase()

  if (risk === 'critical' || risk === 'high') return 'risk-high'
  if (risk === 'medium' || risk === 'moderate') return 'risk-medium'
  return 'risk-low'
}

function alertIcon(type: string) {
  const value = type.toLowerCase()

  if (value.includes('fog') || value.includes('weather')) return '🌫️'
  if (value.includes('delay')) return '⏱️'
  if (value.includes('connection') || value.includes('transfer')) return '🚉'
  if (value.includes('alternative')) return '🔁'
  return '🔔'
}

export default function Notifications() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [filter, setFilter] = useState<FilterType>('all')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [markingAll, setMarkingAll] = useState(false)

  const loadNotifications = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true)
    else setLoading(true)

    setError('')

    try {
      const [listResponse, countResponse] = await Promise.all([
        api.get<NotificationsResponse>('/notifications', {
          params: { unread_only: filter === 'unread' },
        }),
        api.get<UnreadCountResponse>('/notifications/unread-count'),
      ])

      setNotifications(listResponse.data.notifications ?? [])
      setUnreadCount(countResponse.data.unread_count ?? 0)
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [filter])

  useEffect(() => {
    void loadNotifications()
  }, [loadNotifications])

  const markAsRead = async (id: string) => {
    setUpdatingId(id)
    setActionError('')

    try {
      await api.patch(`/notifications/${encodeURIComponent(id)}/read`)
      await loadNotifications(true)
    } catch (err) {
      setActionError(getApiError(err))
    } finally {
      setUpdatingId(null)
    }
  }

  const markAllAsRead = async () => {
    setMarkingAll(true)
    setActionError('')

    try {
      await api.patch('/notifications/read-all')
      await loadNotifications(true)
    } catch (err) {
      setActionError(getApiError(err))
    } finally {
      setMarkingAll(false)
    }
  }

  return (
    <main className="notifications-page">
      <header className="notifications-header">
        <div>
          <p className="notifications-eyebrow">JOURNEY CENTER</p>
          <h1>Notifications</h1>
          <p className="notifications-subtitle">
            Stay updated on connection risks, delays and journey alerts.
          </p>
        </div>

        <button
          className="notification-refresh"
          type="button"
          onClick={() => void loadNotifications(true)}
          disabled={loading || refreshing}
        >
          {refreshing ? 'Refreshing…' : '↻ Refresh'}
        </button>
      </header>

      <section className="notification-stats" aria-label="Notification summary">
        <article className="notification-stat">
          <span className="notification-stat-icon">🔔</span>
          <div>
            <p>Total shown</p>
            <strong>{loading ? '—' : notifications.length}</strong>
          </div>
        </article>

        <article className="notification-stat">
          <span className="notification-stat-icon">📩</span>
          <div>
            <p>Unread alerts</p>
            <strong>{loading ? '—' : unreadCount}</strong>
          </div>
        </article>
      </section>

      <section className="notification-toolbar">
        <div className="notification-filters" aria-label="Filter notifications">
          <button
            type="button"
            className={filter === 'all' ? 'active' : ''}
            aria-pressed={filter === 'all'}
            onClick={() => setFilter('all')}
          >
            All notifications
          </button>
          <button
            type="button"
            className={filter === 'unread' ? 'active' : ''}
            aria-pressed={filter === 'unread'}
            onClick={() => setFilter('unread')}
          >
            Unread
            {unreadCount > 0 && <span className="notification-count">{unreadCount}</span>}
          </button>
        </div>

        <button
          type="button"
          className="notification-mark-all"
          onClick={() => void markAllAsRead()}
          disabled={markingAll || unreadCount === 0}
        >
          {markingAll ? 'Updating…' : '✓ Mark all as read'}
        </button>
      </section>

      {actionError && (
        <div className="notification-error" role="alert">
          {actionError}
          <button type="button" onClick={() => setActionError('')}>Dismiss</button>
        </div>
      )}

      {loading ? (
        <div className="notification-state" role="status">
          <span className="notification-spinner" />
          <p>Loading your notifications…</p>
        </div>
      ) : error ? (
        <div className="notification-state notification-state-error" role="alert">
          <span>⚠️</span>
          <h2>Could not load notifications</h2>
          <p>{error}</p>
          <button type="button" onClick={() => void loadNotifications(true)}>
            Try again
          </button>
        </div>
      ) : notifications.length === 0 ? (
        <div className="notification-state notification-empty">
          <span className="notification-empty-icon">
            {filter === 'unread' ? '🎉' : '🔔'}
          </span>
          <h2>{filter === 'unread' ? "You're all caught up!" : 'No notifications yet'}</h2>
          <p>
            {filter === 'unread'
              ? 'There are no unread alerts right now.'
              : 'Journey alerts will appear here when they are generated.'}
          </p>
          {filter === 'unread' && (
            <button type="button" onClick={() => setFilter('all')}>
              View all notifications
            </button>
          )}
        </div>
      ) : (
        <section className="notification-list" aria-label="Notifications list">
          {notifications.map((item) => (
            <article
              key={item.id}
              className={`notification-card ${item.is_read ? 'is-read' : 'is-unread'}`}
            >
              <div className="notification-icon" aria-hidden="true">
                {alertIcon(item.alert_type)}
              </div>

              <div className="notification-content">
                <div className="notification-card-top">
                  <span className="notification-alert-type">
                    {item.alert_type.replace(/[_-]+/g, ' ')}
                  </span>
                  <span className={`notification-risk ${riskClass(item.risk_level)}`}>
                    {item.risk_level}
                  </span>
                </div>

                <h2>{item.title}</h2>
                <p className="notification-message">{item.message}</p>

                {item.alternative_train && (
                  <div className="notification-alternative">
                    <strong>Suggested alternative</strong>
                    <span>
                      {item.alternative_train.train_name ?? 'Alternative train'}
                      {item.alternative_train.train_number
                        ? ` · ${item.alternative_train.train_number}`
                        : ''}
                    </span>
                  </div>
                )}

                <div className="notification-card-footer">
                  <div className="notification-meta">
                    <span>{formatDate(item.created_at)}</span>
                    <span>Journey: {item.journey_id}</span>
                  </div>

                  {item.is_read ? (
                    <span className="notification-read-label">✓ Read</span>
                  ) : (
                    <button
                      type="button"
                      className="notification-read-button"
                      onClick={() => void markAsRead(item.id)}
                      disabled={updatingId === item.id}
                    >
                      {updatingId === item.id ? 'Updating…' : 'Mark as read'}
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      <p className="notification-disclaimer">
        Alerts reflect the data available to FogSense AI. Check official railway
        information before making travel decisions.
      </p>
    </main>
  )
}
