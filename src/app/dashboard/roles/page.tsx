'use client'

import { useEffect, useState } from 'react'

interface Module   { id: string; name: string; icon: string }
interface Role     { id: string; name: string; permissions: { module: Module }[] }

export default function RolesPage() {
  const [roles,    setRoles]    = useState<Role[]>([])
  const [modules,  setModules]  = useState<Module[]>([])
  const [newRole,  setNewRole]  = useState('')
  const [selected, setSelected] = useState<Record<string, string[]>>({})
  const [loading,  setLoading]  = useState(true)
  const [saving,   setSaving]   = useState(false)
  const [msg,      setMsg]      = useState('')

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    setLoading(true)
    const [r, m] = await Promise.all([
      fetch('/api/roles').then(r => r.json()),
      fetch('/api/modules').then(r => r.json()),
    ])
    setRoles(r)
    setModules(m)
    // pre-fill selected permissions
    const sel: Record<string, string[]> = {}
    r.forEach((role: Role) => {
      sel[role.id] = role.permissions.map((p: { module: Module }) => p.module.id)
    })
    setSelected(sel)
    setLoading(false)
  }

  const toggleModule = (roleId: string, moduleId: string) => {
    setSelected(prev => {
      const current = prev[roleId] ?? []
      return {
        ...prev,
        [roleId]: current.includes(moduleId)
          ? current.filter(id => id !== moduleId)
          : [...current, moduleId],
      }
    })
  }

  const savePermissions = async (roleId: string) => {
    setSaving(true)
    await fetch('/api/roles/permissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roleId, moduleIds: selected[roleId] ?? [] }),
    })
    setMsg('Permissions saved!')
    setTimeout(() => setMsg(''), 2000)
    setSaving(false)
  }

  const createRole = async () => {
    if (!newRole.trim()) return
    await fetch('/api/roles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newRole }),
    })
    setNewRole('')
    fetchData()
  }

  const deleteRole = async (roleId: string) => {
    if (!confirm('Delete this role?')) return
    await fetch(`/api/roles/${roleId}`, { method: 'DELETE' })
    fetchData()
  }

  if (loading) return (
    <div className="main-content">
      <p style={{ color: 'var(--text-muted)' }}>Loading...</p>
    </div>
  )

  return (
    <div className="main-content">
      <div className="page-header animate-in">
        <h1>Roles & Permissions</h1>
        <p>Manage roles and control which modules each role can access.</p>
      </div>

      {msg && <div className="alert alert-success" style={{ marginBottom: 24 }}>{msg}</div>}

      {/* Create Role */}
      <div className="card animate-in animate-in-delay-1" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <span className="card-title">Create New Role</span>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <input
            className="form-input"
            placeholder="Role name e.g. Manager"
            value={newRole}
            onChange={e => setNewRole(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && createRole()}
            style={{ flex: 1 }}
          />
          <button className="btn-primary" style={{ width: 'auto', padding: '0 24px' }} onClick={createRole}>
            Create
          </button>
        </div>
      </div>

      {/* Roles + permissions */}
      {roles.map(role => (
        <div key={role.id} className="card animate-in" style={{ marginBottom: 16 }}>
          <div className="card-header">
            <span className="card-title">{role.name}</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                className="btn-primary"
                style={{ width: 'auto', padding: '6px 16px', fontSize: 13 }}
                onClick={() => savePermissions(role.id)}
                disabled={saving}
              >
                Save
              </button>
              <button
                onClick={() => deleteRole(role.id)}
                style={{
                  background: 'rgba(255,71,87,0.1)',
                  border: '1px solid rgba(255,71,87,0.3)',
                  color: 'var(--accent2)',
                  padding: '6px 16px',
                  cursor: 'pointer',
                  fontSize: 13,
                  fontFamily: 'Syne, sans-serif',
                  fontWeight: 700,
                }}
              >
                Delete
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {modules.map(mod => {
              const checked = (selected[role.id] ?? []).includes(mod.id)
              return (
                <label
                  key={mod.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '8px 16px',
                    background: checked ? 'rgba(232,255,71,0.08)' : 'var(--surface2)',
                    border: `1px solid ${checked ? 'var(--accent)' : 'var(--border)'}`,
                    cursor: 'pointer',
                    fontSize: 13,
                    color: checked ? 'var(--accent)' : 'var(--text-muted)',
                    transition: 'all 0.15s',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleModule(role.id, mod.id)}
                    style={{ accentColor: 'var(--accent)' }}
                  />
                  {mod.icon} {mod.name}
                </label>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}