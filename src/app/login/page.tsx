'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function LoginPage() {
  const router = useRouter()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Login failed')
      } else {
        router.push('/dashboard')
        router.refresh()
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-logo">
          <div className="auth-logo-mark" />
          <span className="auth-logo-text">NEXUS</span>
        </div>

        <div className="auth-tagline">
          <h1>
            Control at<br />
            your <span>fingertips.</span>
          </h1>
          <p>
            A powerful admin panel built for teams that move fast.
            Monitor, manage, and scale with confidence.
          </p>
        </div>

        <div className="auth-stats">
          <div className="auth-stat">
            <div className="auth-stat-num">24k</div>
            <div className="auth-stat-label">Active Users</div>
          </div>
          <div className="auth-stat">
            <div className="auth-stat-num">99.9%</div>
            <div className="auth-stat-label">Uptime</div>
          </div>
          <div className="auth-stat">
            <div className="auth-stat-num">4ms</div>
            <div className="auth-stat-label">Avg Response</div>
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-container animate-in">
          <div className="auth-form-header">
            <h2>Welcome back</h2>
            <p>
              Don&apos;t have an account?{' '}
              <Link href="/register">Create one</Link>
            </p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-input"
                placeholder="admin@company.com"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-input"
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>

            <button
              type="submit"
              className={`btn-primary ${loading ? 'loading' : ''}`}
              disabled={loading}
            >
              {loading ? 'Authenticating...' : 'Sign In →'}
            </button>
          </form>

          <div className="divider">or</div>

          <p style={{ textAlign: 'center', fontSize: '12px', color: 'var(--text-muted)' }}>
            <Link href="/register" style={{ color: 'var(--accent)', textDecoration: 'none' }}>
              Create a new account
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
