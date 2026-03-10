'use client'

import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'

interface AppModule {
  name:  string
  icon:  string
  path:  string
  order: number
}

interface User {
  userId:  string
  email:   string
  role:    string
  modules: AppModule[]
}

const stats = [
  { label: 'Total Users',     value: '24,891', change: '+12.5%', trend: 'up',   icon: '◉' },
  { label: 'Revenue',         value: '$84.2k', change: '+8.3%',  trend: 'up',   icon: '◈' },
  { label: 'Active Sessions', value: '1,429',  change: '-2.1%',  trend: 'down', icon: '◫' },
  { label: 'Conversion',      value: '3.64%',  change: '+0.8%',  trend: 'up',   icon: '◳' },
]

const recentUsers = [
  { name: 'Alice Mercer', email: 'alice@co.io', role: 'Editor',  status: 'active'   },
  { name: 'Bob Tanaka',   email: 'bob@co.io',   role: 'Admin',   status: 'active'   },
  { name: 'Carol Smith',  email: 'carol@co.io', role: 'Viewer',  status: 'pending'  },
  { name: 'David Osei',   email: 'david@co.io', role: 'Editor',  status: 'inactive' },
  { name: 'Eva Lin',      email: 'eva@co.io',   role: 'Admin',   status: 'active'   },
]

const activity = [
  { text: 'Alice Mercer published a new article',  time: '2 min ago'  },
  { text: 'Bob Tanaka updated user permissions',   time: '15 min ago' },
  { text: 'System completed nightly backup',       time: '1 hr ago'   },
  { text: 'Carol Smith joined as Editor',          time: '3 hr ago'   },
  { text: 'David Osei exported analytics report',  time: '5 hr ago'   },
]

export default function DashboardClient({ user }: { user: User }) {
  const router   = useRouter()
  const pathname = usePathname()

  const handleLogout = async () => {
    await fetch('/api/logout', { method: 'POST' })
    router.push('/login')
    router.refresh()
  }

  const initials = (user.email ?? '').slice(0, 2).toUpperCase()
  const navItems = [...(user.modules ?? [])].sort((a, b) => a.order - b.order)

  return (
    <div className="dashboard">

      {/* ── Sidebar ── */}
      <aside className="sidebar">

        {/* Logo */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-mark" />
          <span className="sidebar-logo-text">NEXUS</span>
        </div>

        {/* Role badge */}
        <div style={{ padding: '0 24px', marginBottom: '24px' }}>
          <span style={{
            background:    'rgba(232,255,71,0.1)',
            color:         'var(--accent)',
            fontSize:      '11px',
            padding:       '4px 10px',
            letterSpacing: '1px',
            textTransform: 'uppercase',
            display:       'inline-block',
          }}>
            {user.role}
          </span>
        </div>

        {/* Nav items — only modules user has access to */}
        <div className="sidebar-section">
          <div className="sidebar-section-label">Navigation</div>

          {navItems.length === 0 && (
            <p style={{ fontSize: 12, color: 'var(--text-dim)', padding: '0 12px' }}>
              No modules assigned
            </p>
          )}

          {navItems.map(item => (
            <Link
              key={item.path}
              href={item.path}
              className={`sidebar-item ${pathname === item.path ? 'active' : ''}`}
            >
              <span className="sidebar-item-icon">{item.icon}</span>
              {item.name}
            </Link>
          ))}
        </div>

        {/* Bottom user card */}
        <div className="sidebar-bottom">
          <div className="user-card">
            <div className="user-avatar">{initials}</div>
            <div className="user-info">
              <div className="user-name">{user.email}</div>
              <div className="user-role">{user.role}</div>
            </div>
            <button
              className="logout-btn"
              onClick={handleLogout}
              title="Logout"
            >
              ⏻
            </button>
          </div>
        </div>

      </aside>

      {/* ── Main Content ── */}
      <main className="main-content">

        {/* Page header */}
        <div className="page-header animate-in">
          <h1>Overview</h1>
          <p>Welcome back — here&apos;s what&apos;s happening today.</p>
        </div>

        {/* Stats grid */}
        <div className="stats-grid animate-in animate-in-delay-1">
          {stats.map(stat => (
            <div className="stat-card" key={stat.label}>
              <div className="stat-icon">{stat.icon}</div>
              <div className="stat-label">{stat.label}</div>
              <div className="stat-value">{stat.value}</div>
              <div className={`stat-change ${stat.trend}`}>
                {stat.change} from last month
              </div>
            </div>
          ))}
        </div>

        {/* Content grid */}
        <div className="content-grid animate-in animate-in-delay-2">

          {/* Recent users table */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">Recent Users</span>
              <span className="card-badge">Last 7 days</span>
            </div>
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentUsers.map(u => (
                  <tr key={u.email}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.role}</td>
                    <td>
                      <span className={`badge badge-${u.status}`}>
                        {u.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Activity feed */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">Activity</span>
              <span className="card-badge">Live</span>
            </div>
            <div className="activity-list">
              {activity.map((item, i) => (
                <div className="activity-item" key={i}>
                  <div className="activity-dot" />
                  <div>
                    <div className="activity-text">{item.text}</div>
                    <div className="activity-time">{item.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </main>
    </div>
  )
}