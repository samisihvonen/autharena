import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import {
  Activity, Bot, CircleDot, LayoutDashboard,
  Play, Plus, Settings, Shield,
  X, Save, LogOut, Lock, User,
} from 'lucide-react'
import './App.css'
import { HomePage } from './HomePage'
import { AgentActivityPage } from './AgentActivityPage'
import { api, getToken, setToken, clearToken } from './api'
import type { Provider, Benchmark, ExperimentParticipant, CreateExperimentRequest, CreateModelRequest } from './api'
import {
  ModelRegistryPage, ExperimentManagerPage,
  LeaderboardPage, ResultsPage,
  AgentRegistryPage, BenchmarkLibraryPage, AuditLogPage,
  RedTeamPage, BlueTeamPage, AISecurityPage, ModelComparisonPage,
} from './pages'

type NavItem = {
  label: string
  icon: typeof LayoutDashboard
  section?: string
  path: string
}

const navItems: NavItem[] = [
  { label: 'Etusivu', icon: LayoutDashboard, path: '/' },
  { label: 'Agenttien työskentely', icon: Bot, path: '/activity' },
  { label: 'Tulokset', icon: Activity, path: '/results' },
  { label: 'Asetukset', icon: Settings, path: '/settings' },
]

function AppShell({ onLogout }: { onLogout: () => void }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [modalOpen, setModalOpen] = useState(false)
  const [addModelOpen, setAddModelOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [benchmarks, setBenchmarks] = useState<Benchmark[]>([])
  const [providers, setProviders] = useState<Provider[]>([])
  const [loading, setLoading] = useState(false)
  const [healthy, setHealthy] = useState<boolean | null>(null)
  const [changePwOpen, setChangePwOpen] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [changePwError, setChangePwError] = useState('')

  function getUserInfo() {
    try {
      const t = getToken() || ''
      const p = JSON.parse(atob(t.split('.')[1]))
      return { username: p.sub || 'User', role: p.role || 'VIEWER', initials: (p.sub || 'U').substring(0, 2).toUpperCase() }
    } catch { return { username: 'User', role: 'VIEWER', initials: 'U' } }
  }

  async function changePassword() {
    setChangePwError('')
    setLoading(true)
    try {
      await api.resetPassword('', newPassword)
    } catch {}
    try {
      const userInfo = getUserInfo()
      await api.login(userInfo.username, currentPassword)
      await api.resetPassword('', newPassword)
      setNotice('Password changed successfully')
      setChangePwOpen(false)
      setCurrentPassword(''); setNewPassword('')
    } catch (e) {
      setChangePwError(e instanceof Error ? e.message : 'Failed to change password')
    } finally { setLoading(false) }
  }

  const [experimentName, setExperimentName] = useState('JWT Security Benchmark')
  const [benchmarkId, setBenchmarkId] = useState<string>('')
  const [repetitions, setRepetitions] = useState(1)
  const [randomSeed, setRandomSeed] = useState(42)
  const [timeoutSeconds, setTimeoutSeconds] = useState(300)
  const [sandboxRequired, setSandboxRequired] = useState(true)
  const [participants, setParticipants] = useState<ExperimentParticipant[]>([{ model: '', agent: '' }])

  const [newModelId, setNewModelId] = useState('')
  const [newModelName, setNewModelName] = useState('')
  const [newProviderId, setNewProviderId] = useState('')
  const [newModelVersion, setNewModelVersion] = useState('')

  useEffect(() => {
    api.health().then((r: any) => setHealthy(r?.status === 'healthy')).catch(() => setHealthy(false))
    api.listProviders().then((r: any) => setProviders(r)).catch(() => setProviders([]))
    api.listBenchmarks().then((r: any) => setBenchmarks(r)).catch(() => setBenchmarks([]))
  }, [])

  const activeLabel = navItems.find((n) => n.path === location.pathname)?.label || 'Overview'

  function addParticipant() { setParticipants([...participants, { model: '', agent: '' }]) }
  function removeParticipant(index: number) { setParticipants(participants.filter((_, i) => i !== index)) }
  function setParticipantField(index: number, field: 'model' | 'agent', value: string) {
    const next = [...participants]; next[index][field] = value; setParticipants(next)
  }

  async function startExperiment() {
    if (!experimentName.trim() || !benchmarkId) { setNotice('Experiment name and benchmark are required'); return }
    if (participants.some((p) => !p.model.trim() || !p.agent.trim())) { setNotice('All participants need a model and agent'); return }
    setLoading(true)
    try {
      const body: CreateExperimentRequest = {
        experimentId: `exp-${Date.now()}`, name: experimentName, benchmark: benchmarkId,
        repetitions, randomSeed, timeoutSeconds, sandboxRequired, externalNetwork: false, participants,
      }
      await api.createExperiment(body)
      setNotice(`Experiment queued`)
      setModalOpen(false)
      navigate('/experiments')
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Could not start experiment') }
    finally { setLoading(false) }
  }

  async function addModel() {
    if (!newModelId.trim() || !newModelName.trim() || !newProviderId) { setNotice('Model ID, name and provider are required'); return }
    setLoading(true)
    try {
      const body: CreateModelRequest = {
        modelId: newModelId, displayName: newModelName, providerId: newProviderId,
        modelVersion: newModelVersion || undefined,
      }
      await api.createModel(body)
      setNotice(`Model registered`)
      setAddModelOpen(false)
      setNewModelId(''); setNewModelName(''); setNewProviderId(''); setNewModelVersion('')
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Could not register model') }
    finally { setLoading(false) }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><Shield size={21} /></div>
          <div><strong>AUTH-ARENA</strong><span>2.0 RESEARCH LAB</span></div>
        </div>
        <nav>
          {navItems.map(({ label, icon: Icon, section, path }) => (
            <div key={label}>
              {section && <div className="nav-section">{section}</div>}
              <button className={location.pathname === path ? 'nav-item active' : 'nav-item'} onClick={() => navigate(path)}>
                <Icon size={17} /><span>{label}</span>
              </button>
            </div>
          ))}
        </nav>
        <div className="lab-status">
          <div className="status-row"><CircleDot size={12} /><span>LAB NETWORK</span><b>ISOLATED</b></div>
          <div className="status-row" style={{ marginTop: 8 }}><span>BACKEND</span><b>{healthy === null ? '...' : healthy ? 'ONLINE' : 'OFFLINE'}</b></div>
        </div>
      </aside>

      <main>
        <header className="topbar">
          <div>
            <span className="breadcrumb">WORKSPACE / <b>{activeLabel.toUpperCase()}</b></span>
            <h1>{activeLabel}</h1>
          </div>
          <div className="top-actions">
            <button className="icon-button" aria-label="Kirjaudu ulos" onClick={onLogout}><LogOut size={17} /></button>
          </div>
        </header>

        <Routes>
          <Route path="/" element={<HomePage onNewExperiment={() => setModalOpen(true)} navigate={navigate} />} />
          <Route path="/activity" element={<AgentActivityPage />} />
          <Route path="/models" element={<ModelRegistryPage onAddModel={() => setAddModelOpen(true)} />} />
          <Route path="/experiments" element={<ExperimentManagerPage onNewExperiment={() => setModalOpen(true)} />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/results" element={<ResultsPage />} />
          <Route path="/agents" element={<AgentRegistryPage />} />
          <Route path="/benchmarks" element={<BenchmarkLibraryPage />} />
          <Route path="/red-team" element={<RedTeamPage />} />
          <Route path="/blue-team" element={<BlueTeamPage />} />
          <Route path="/ai-security" element={<AISecurityPage />} />
          <Route path="/comparison" element={<ModelComparisonPage />} />
          <Route path="/settings" element={<AuditLogPage />} />
        </Routes>
      </main>

      {modalOpen && (
        <div className="modal-backdrop" onMouseDown={() => setModalOpen(false)}>
          <div className="modal" onMouseDown={(event) => event.stopPropagation()}>
            <div className="modal-head"><div><span>NEW EXPERIMENT</span><h3>Configure benchmark run</h3></div><button onClick={() => setModalOpen(false)}><X size={18} /></button></div>
            <label>Experiment name<input value={experimentName} onChange={(event) => setExperimentName(event.target.value)} /></label>
            <div className="form-grid">
              <label>Benchmark<select value={benchmarkId} onChange={(event) => setBenchmarkId(event.target.value)}>
                <option value="">Select benchmark</option>
                {benchmarks.map((b) => <option key={b.id} value={b.benchmarkId}>{b.name} ({b.benchmarkId})</option>)}
              </select></label>
              <label>Repetitions<input type="number" min="1" max="100" value={repetitions} onChange={(event) => setRepetitions(Number(event.target.value))} /></label>
              <label>Random seed<input type="number" value={randomSeed} onChange={(event) => setRandomSeed(Number(event.target.value))} /></label>
              <label>Timeout (seconds)<input type="number" min="1" max="3600" value={timeoutSeconds} onChange={(event) => setTimeoutSeconds(Number(event.target.value))} /></label>
            </div>
            <label className="check"><input type="checkbox" checked={sandboxRequired} onChange={(event) => setSandboxRequired(event.target.checked)} /> <span>Require isolated sandbox and disable external network</span></label>
            <div style={{ marginTop: 12 }}><strong>Participants</strong></div>
            <div className="form-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
              {participants.map((p, index) => (
                <div key={index} style={{ display: 'flex', gap: 8, alignItems: 'end' }}>
                  <input value={p.model} onChange={(e) => setParticipantField(index, 'model', e.target.value)} placeholder="Model" />
                  <input value={p.agent} onChange={(e) => setParticipantField(index, 'agent', e.target.value)} placeholder="Agent" />
                  {participants.length > 1 && <button type="button" onClick={() => removeParticipant(index)} className="secondary" style={{ padding: '4px 10px' }}><X size={14} /></button>}
                </div>
              ))}
              <button type="button" className="secondary" onClick={addParticipant} style={{ marginTop: 26, padding: '0 14px' }}><Plus size={14} /> Add participant</button>
            </div>
            <div className="modal-actions"><button className="secondary" onClick={() => setModalOpen(false)}>Cancel</button><button className="primary" onClick={startExperiment} disabled={loading || !benchmarkId || participants.some((p) => !p.model.trim() || !p.agent.trim())}><Play size={15} /> Start experiment</button></div>
          </div>
        </div>
      )}

      {addModelOpen && (
        <div className="modal-backdrop" onMouseDown={() => setAddModelOpen(false)}>
          <div className="modal" onMouseDown={(event) => event.stopPropagation()}>
            <div className="modal-head"><div><span>REGISTER MODEL</span><h3>Add a new AI model</h3></div><button onClick={() => setAddModelOpen(false)}><X size={18} /></button></div>
            <label>Model ID<input value={newModelId} onChange={(event) => setNewModelId(event.target.value)} placeholder="e.g. openai/gpt-4.1" /></label>
            <label>Display name<input value={newModelName} onChange={(event) => setNewModelName(event.target.value)} placeholder="e.g. GPT-4.1" /></label>
            <label>Provider<select value={newProviderId} onChange={(event) => setNewProviderId(event.target.value)}>
              <option value="">Select provider</option>
              {providers.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.providerType})</option>)}
            </select></label>
            <label>Model version<input value={newModelVersion} onChange={(event) => setNewModelVersion(event.target.value)} placeholder="optional" /></label>
            <div className="modal-actions"><button className="secondary" onClick={() => setAddModelOpen(false)}>Cancel</button><button className="primary" onClick={addModel} disabled={loading}><Save size={15} /> Register</button></div>
          </div>
        </div>
      )}

      {changePwOpen && (
        <div className="modal-backdrop" onMouseDown={() => setChangePwOpen(false)}>
          <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
            <div className="modal-head"><div><span>ACCOUNT</span><h3>Change password</h3></div><button onClick={() => setChangePwOpen(false)}><X size={18} /></button></div>
            <label>Current password<input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} /></label>
            <label>New password<input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} /></label>
            {changePwError && <div className="login-error">{changePwError}</div>}
            <div className="modal-actions"><button className="secondary" onClick={() => setChangePwOpen(false)}>Cancel</button><button className="primary" onClick={changePassword} disabled={loading || !currentPassword || !newPassword}><Lock size={15} /> Change</button></div>
          </div>
        </div>
      )}

      {notice && <button className="toast" onClick={() => setNotice('')}>{notice}<X size={14} /></button>}
    </div>
  )
}

function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [isRegister, setIsRegister] = useState(false)
  const [email, setEmail] = useState('')
  const [mode, setMode] = useState<'login' | 'forgot' | 'reset'>('login')
  const [forgotEmail, setForgotEmail] = useState('')
  const [forgotSent, setForgotSent] = useState(false)
  const [resetLink, setResetLink] = useState('')
  const [resetToken, setResetToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [resetDone, setResetDone] = useState(false)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const token = params.get('token')
    if (token) { setResetToken(token); setMode('reset') }
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      if (mode === 'forgot') {
        const resp = await api.forgotPassword(forgotEmail) as any
        if (resp?.resetUrl) setResetLink(resp.resetUrl)
        setForgotSent(true)
      } else if (mode === 'reset') {
        await api.resetPassword(resetToken, newPassword)
        setResetDone(true)
      } else {
        const resp = isRegister
          ? await api.register(username, password, email, 'RESEARCHER')
          : await api.login(username, password)
        setToken(resp.token)
        onLogin()
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Authentication failed'
      try { const parsed = JSON.parse(msg); setError(parsed.error || msg) }
      catch { setError(msg) }
    } finally { setLoading(false) }
  }

  if (mode === 'forgot') {
    return (
      <div className="login-screen">
        <div className="login-card">
          <div className="login-brand"><div className="brand-mark"><Shield size={28} /></div><div><strong>AUTH-ARENA</strong><span>2.0 RESEARCH LAB</span></div></div>
          <h2>Forgot password</h2>
          <p className="login-subtitle">Enter your email to receive a reset link</p>
          {forgotSent ? (
            <div style={{ textAlign: 'center', padding: 20 }}>
              <div style={{ color: '#54c69b', fontSize: 14, marginBottom: 12 }}>Email sent</div>
              <p style={{ color: '#777f90', fontSize: 11 }}>If the email exists, a reset link has been sent. Check your inbox.</p>
              {resetLink && <div style={{ marginTop: 12 }}><div style={{ color: '#777f90', fontSize: 10, marginBottom: 4 }}>Dev mode - click to reset:</div><a href={resetLink} style={{ color: '#6b8cff', fontSize: 11, wordBreak: 'break-all' }}>{resetLink}</a></div>}
              <button className="secondary" onClick={() => { setMode('login'); setForgotSent(false); setError('') }}>Back to sign in</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <label><Lock size={14} /> Email<input type="email" value={forgotEmail} onChange={e => setForgotEmail(e.target.value)} placeholder="admin@autharena.local" required autoFocus /></label>
              {error && <div className="login-error">{error}</div>}
              <button type="submit" className="primary" disabled={loading} style={{ width: '100%', marginTop: 12 }}>{loading ? 'Sending...' : 'Send reset link'}</button>
            </form>
          )}
          <button className="login-toggle" onClick={() => { setMode('login'); setError('') }}>Back to sign in</button>
        </div>
      </div>
    )
  }

  if (mode === 'reset') {
    return (
      <div className="login-screen">
        <div className="login-card">
          <div className="login-brand"><div className="brand-mark"><Shield size={28} /></div><div><strong>AUTH-ARENA</strong><span>2.0 RESEARCH LAB</span></div></div>
          <h2>Reset password</h2>
          <p className="login-subtitle">Enter a new password for your account</p>
          {resetDone ? (
            <div style={{ textAlign: 'center', padding: 20 }}>
              <div style={{ color: '#54c69b', fontSize: 14, marginBottom: 12 }}>Password reset</div>
              <p style={{ color: '#777f90', fontSize: 11 }}>Your password has been updated. You can now sign in.</p>
              <button className="secondary" onClick={() => { setMode('login'); setResetDone(false); setNewPassword('') }}>Back to sign in</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <label><Lock size={14} /> New password<input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="New password" required autoFocus /></label>
              {error && <div className="login-error">{error}</div>}
              <button type="submit" className="primary" disabled={loading} style={{ width: '100%', marginTop: 12 }}>{loading ? 'Resetting...' : 'Reset password'}</button>
            </form>
          )}
          <button className="login-toggle" onClick={() => { setMode('login'); setError('') }}>Back to sign in</button>
        </div>
      </div>
    )
  }

  return (
    <div className="login-screen">
      <div className="login-card">
        <div className="login-brand">
          <div className="brand-mark"><Shield size={28} /></div>
          <div><strong>AUTH-ARENA</strong><span>2.0 RESEARCH LAB</span></div>
        </div>
        <h2>{isRegister ? 'Create account' : 'Sign in'}</h2>
        <p className="login-subtitle">{isRegister ? 'Register a new researcher account' : 'Access the security benchmark platform'}</p>
        <form onSubmit={handleSubmit}>
          <label><User size={14} /> Username
            <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="admin" required autoFocus />
          </label>
          {isRegister && <label><Lock size={14} /> Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@autharena.local" required />
          </label>}
          <label><Lock size={14} /> Password
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="password" required />
          </label>
          {error && <div className="login-error">{error}</div>}
          <button type="submit" className="primary" disabled={loading} style={{ width: '100%', marginTop: 12 }}>
            {loading ? 'Authenticating...' : (isRegister ? 'Register' : 'Sign in')}
          </button>
        </form>
        <button className="login-toggle" onClick={() => { setIsRegister(!isRegister); setError('') }}>
          {isRegister ? 'Already have an account? Sign in' : 'Need an account? Register'}
        </button>
        {!isRegister && <button className="login-toggle" onClick={() => { setMode('forgot'); setError('') }}>Forgot password?</button>}
      </div>
    </div>
  )
}

function App() {
  const [authed, setAuthed] = useState(!!getToken())

  if (!authed) {
    return <LoginScreen onLogin={() => setAuthed(true)} />
  }

  return (
    <BrowserRouter>
      <AppShell onLogout={() => { clearToken(); setAuthed(false) }} />
    </BrowserRouter>
  )
}

export default App