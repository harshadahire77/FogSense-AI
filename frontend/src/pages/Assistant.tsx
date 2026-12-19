
import { useState, type FormEvent } from 'react'
import api, { getApiError } from '../services/api'
import './Assistant.css'

type AssistantResult = {
  type?: string
  data?: Record<string, unknown>
}

type ChatResponse = {
  success: boolean
  intent: string
  answer: string
  results: AssistantResult[]
  action?: string
}

type Message = {
  id: number
  role: 'user' | 'assistant'
  text: string
  results?: AssistantResult[]
  action?: string
}

const suggestions = [
  'Hello',
  'Search trains Pune',
  'Find stations',
  'How can I check fog?',
  'Explain connection risk',
  'How does delay prediction work?',
]

export default function Assistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      role: 'assistant',
      text: "Hello! I'm FogSense Railway Assistant. I can help you search trains and stations, understand fog conditions, explore delay predictions, and learn about connection risks.",
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function sendMessage(
    text: string,
    event?: FormEvent<HTMLFormElement>,
  ) {
    event?.preventDefault()
    const message = text.trim()

    if (!message || loading) return

    const userMessage: Message = {
      id: Date.now(),
      role: 'user',
      text: message,
    }

    setMessages((previous) => [...previous, userMessage])
    setInput('')
    setError('')
    setLoading(true)

    try {
      const response = await api.post<ChatResponse>(
        '/assistant/chat',
        { message },
      )
      const data = response.data

      setMessages((previous) => [
        ...previous,
        {
          id: Date.now() + 1,
          role: 'assistant',
          text: data.answer || 'I could not find an answer.',
          results: data.results || [],
          action: data.action,
        },
      ])
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setLoading(false)
    }
  }

  function openAction(action?: string) {
    if (!action) return
    window.location.href = action
  }

  return (
    <main className="assistant-page">
      <header className="assistant-header">
        <div className="assistant-brand-icon">✦</div>
        <div>
          <p className="assistant-eyebrow">FOGSENSE INTELLIGENCE</p>
          <h1>Railway Assistant</h1>
          <p className="assistant-subtitle">
            Your conversational guide to smarter railway journeys.
          </p>
        </div>
        <span className="assistant-status">
          <span /> Assistant API
        </span>
      </header>

      <section className="assistant-workspace">
        <div className="assistant-chat-panel">
          <div className="assistant-chat-topbar">
            <div>
              <strong>Conversation</strong>
              <p>Ask a question to get started</p>
            </div>
            <button
              type="button"
              className="assistant-clear"
              onClick={() =>
                setMessages([
                  {
                    id: Date.now(),
                    role: 'assistant',
                    text: "Hello! I'm FogSense Railway Assistant. How can I help with your railway journey?",
                  },
                ])
              }
            >
              New chat
            </button>
          </div>

          <div className="assistant-messages" aria-live="polite">
            {messages.map((message) => (
              <article
                key={message.id}
                className={`assistant-message ${message.role}`}
              >
                <div className="assistant-avatar">
                  {message.role === 'assistant' ? '✦' : 'You'}
                </div>
                <div className="assistant-bubble">
                  <p>{message.text}</p>

                  {message.results?.map((result, index) => (
                    <div
                      className="assistant-result"
                      key={`${message.id}-${index}`}
                    >
                      {result.type === 'train' &&
                      typeof result.data?.summary === 'string' ? (
                        <strong>{result.data.summary}</strong>
                      ) : (
                        <pre>
                          {JSON.stringify(result.data ?? result, null, 2)}
                        </pre>
                      )}
                    </div>
                  ))}

                  {message.action && (
                    <button
                      type="button"
                      className="assistant-action"
                      onClick={() => openAction(message.action)}
                    >
                      Open related page →
                    </button>
                  )}
                </div>
              </article>
            ))}

            {loading && (
              <div className="assistant-thinking">
                <span />
                <span />
                <span />
                <small>Thinking…</small>
              </div>
            )}
          </div>

          {error && (
            <div className="assistant-error" role="alert">
              {error}
              <button type="button" onClick={() => setError('')}>
                Dismiss
              </button>
            </div>
          )}

          <div className="assistant-composer-area">
            <div className="assistant-suggestions">
              {suggestions.map((suggestion) => (
                <button
                  type="button"
                  key={suggestion}
                  disabled={loading}
                  onClick={() => void sendMessage(suggestion)}
                >
                  {suggestion}
                </button>
              ))}
            </div>

            <form
              className="assistant-composer"
              onSubmit={(event) => void sendMessage(input, event)}
            >
              <input
                aria-label="Ask the railway assistant"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask about trains, stations, fog or delays…"
                maxLength={500}
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
              >
                {loading ? '…' : '↑'}
              </button>
            </form>
            <p className="assistant-disclaimer">
              Responses use the project’s available railway data and rules.
              Verify important travel information with official railway sources.
            </p>
          </div>
        </div>

        <aside className="assistant-side-panel">
          <div className="assistant-side-heading">
            <span>✧</span>
            <h2>What I can help with</h2>
          </div>

          {[
            ['01', 'Train discovery', 'Search trains and railway stations.'],
            ['02', 'Fog intelligence', 'Navigate to weather and visibility analysis.'],
            ['03', 'Connection safety', 'Understand transfer and missed-connection risk.'],
            ['04', 'Delay prediction', 'Explore experimental ML delay estimates.'],
          ].map(([number, title, description]) => (
            <div className="assistant-capability" key={number}>
              <span>{number}</span>
              <div>
                <strong>{title}</strong>
                <p>{description}</p>
              </div>
            </div>
          ))}

          <div className="assistant-tip">
            <strong>✦ Quick tip</strong>
            <p>
              Try a specific question, such as “status 12123” or “search
              trains Pune”.
            </p>
          </div>
        </aside>
      </section>
    </main>
  )
}
