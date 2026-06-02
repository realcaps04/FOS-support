import { useEffect, useState } from 'react'
import './App.css'
import { supabase, supabaseConfigured } from './lib/supabase'

const initialForm = {
  email: '',
  password: '',
}

const statCards = [
  { value: '24/7', label: 'Submission access' },
  { value: 'Live', label: 'Team visibility' },
  { value: '1 place', label: 'Report tracking' },
]

const workflowItems = [
  'Secure sign-in for field officers and supervisors',
  'Ready for daily report uploads and status tracking',
  'Built to connect directly with Supabase authentication',
]

function App() {
  const [form, setForm] = useState(initialForm)
  const [session, setSession] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [feedback, setFeedback] = useState({
    type: 'info',
    message: supabaseConfigured
      ? 'Use your authorized FOS email and password to continue.'
      : 'Add your Supabase URL and anon key in .env before signing in.',
  })

  useEffect(() => {
    if (!supabaseConfigured) {
      return undefined
    }

    let isMounted = true

    supabase.auth.getSession().then(({ data, error }) => {
      if (!isMounted || error) {
        return
      }

      setSession(data.session)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (isMounted) {
        setSession(nextSession)
      }
    })

    return () => {
      isMounted = false
      subscription.unsubscribe()
    }
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!supabaseConfigured) {
      setFeedback({
        type: 'error',
        message: 'Supabase is not configured yet. Add your environment variables first.',
      })
      return
    }

    setIsSubmitting(true)
    setFeedback({
      type: 'info',
      message: 'Signing you in...',
    })

    const { error } = await supabase.auth.signInWithPassword(form)

    if (error) {
      setFeedback({
        type: 'error',
        message: error.message,
      })
      setIsSubmitting(false)
      return
    }

    setFeedback({
      type: 'success',
      message: 'Login successful. Your report workspace is ready.',
    })
    setIsSubmitting(false)
  }

  const handleSignOut = async () => {
    if (!supabaseConfigured) {
      return
    }

    await supabase.auth.signOut()
    setForm(initialForm)
    setFeedback({
      type: 'info',
      message: 'Signed out successfully.',
    })
  }

  const signedInEmail = session?.user?.email ?? 'Active FOS user'

  return (
    <main className="app-shell">
      <section className="showcase-panel">
        <div className="showcase-copy">
          <span className="eyebrow">FOS Operations Portal</span>
          <h1>Manage field report submissions with a cleaner daily workflow.</h1>
          <p className="lead">
            A streamlined starting point for Feet on Street teams to log in,
            submit reports, and keep supervisors aligned without friction.
          </p>
        </div>

        <div className="stat-grid" aria-label="Platform highlights">
          {statCards.map((card) => (
            <article className="stat-card" key={card.label}>
              <strong>{card.value}</strong>
              <span>{card.label}</span>
            </article>
          ))}
        </div>

        <div className="workflow-card">
          <p className="workflow-title">What this first version covers</p>
          <ul>
            {workflowItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="brand-lockup">
            <div className="brand-badge">FS</div>
            <div>
              <p className="brand-name">FOS Report Management</p>
              <p className="brand-subtitle">Login portal</p>
            </div>
          </div>

          {session ? (
            <div className="signed-in-state">
              <span className="status-pill success">Authenticated</span>
              <h2>Welcome back</h2>
              <p>
                Signed in as <strong>{signedInEmail}</strong>. The next step is
                wiring this session into report submission screens.
              </p>

              <div className="session-card">
                <span>Current user</span>
                <strong>{signedInEmail}</strong>
              </div>

              <button
                type="button"
                className="primary-button"
                onClick={handleSignOut}
              >
                Sign out
              </button>
            </div>
          ) : (
            <>
              <div className="auth-copy">
                <h2>Sign in to continue</h2>
                <p>
                  Use your organization credentials to access the report
                  submission dashboard.
                </p>
              </div>

              <form className="auth-form" onSubmit={handleSubmit}>
                <label className="input-group" htmlFor="email">
                  <span>Email address</span>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="officer@company.com"
                    value={form.email}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label className="input-group" htmlFor="password">
                  <span>Password</span>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={handleChange}
                    required
                  />
                </label>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Signing in...' : 'Login'}
                </button>
              </form>
            </>
          )}

          <p className={`feedback-message ${feedback.type}`}>{feedback.message}</p>
        </div>
      </section>
    </main>
  )
}

export default App
