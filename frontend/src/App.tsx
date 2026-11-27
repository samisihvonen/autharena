import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import {
  Activity, Bot, ChevronDown, CircleDot, Cpu, Database,
  FlaskConical, Gauge, LayoutDashboard, Medal,
  Play, Plus, Search, Settings, Shield, ShieldAlert, ShieldCheck,
  X, Save, LogOut, Lock, User,
} from 'lucide-react'
import './App.css'
import { api, getToken, setToken, clearToken } from './api'
import type { Provider, Benchmark, ExperimentParticipant, CreateExperimentRequest, CreateModelRequest } from './api'
import {
  OverviewPage, ModelRegistryPage, ExperimentManagerPage,
  LeaderboardPage, ResultsPage, PlaceholderPage,
} from './pages'

type NavItem = {
  label: string
  icon: typeof LayoutDashboard
  section?: string
  path: string
}

const navItems: NavItem[] = [
  { label: 'Overview', icon: LayoutDashboard, path: '/' },
  { label: 'Model Registry', icon: Cpu, section: 'REGISTRY', path: '/models' },
  { label: 'Agent Registry', icon: Bot, path: '/agents' },
  { label: 'Benchmark Library', icon: Database, path: '/benchmarks' },
  { label: 'Experiment Manager', icon: FlaskConical, section: 'OPERATIONS', path: '/experiments' },
  { label: 'Red Team', icon: ShieldAlert, path: '/red-team' },
  { label: 'Blue Team', icon: ShieldCheck, path: '/blue-team' },
  { label: 'AI Security', icon: Shield, path: '/ai-security' },
  { label: 'Model Comparison', icon: Gauge, section: 'ANALYTICS', path: '/comparison' },
  { label: 'Leaderboard', icon: Medal, path: '/leaderboard' },
  { label: 'Results & Reports', icon: Activity, path: '/results' },
  { label: 'Settings', icon: Settings, section: 'SYSTEM', path: '/settings' },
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
          <div className="status-bar"><i /></div>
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
            <label className="search"><Search size={16} /><input placeholder="Search experiments..." /></label>
            <button className="icon-button" aria-label="Notifications"><Activity size={17} /><i /></button>
            <button className="profile"><div>AK</div><span><b>Alex Kim</b><small>Research Lead</small></span><ChevronDown size={14} /></button>
            <button className="icon-button" aria-label="Logout" onClick={onLogout}><LogOut size={17} /></button>
          </div>
        </header>

        <Routes>
          <Route path="/" element={<OverviewPage onNewExperiment={() => setModalOpen(true)} navigate={navigate} />} />
          <Route path="/models" element={<ModelRegistryPage onAddModel={() => setAddModelOpen(true)} />} />
          <Route path="/experiments" element={<ExperimentManagerPage onNewExperiment={() => setModalOpen(true)} />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/results" element={<ResultsPage />} />
          <Route path="/agents" element={<PlaceholderPage active="Agent Registry" />} />
          <Route path="/benchmarks" element={<PlaceholderPage active="Benchmark Library" />} />
          <Route path="/red-team" element={<PlaceholderPage active="Red Team" />} />
          <Route path="/blue-team" element={<PlaceholderPage active="Blue Team" />} />
          <Route path="/ai-security" element={<PlaceholderPage active="AI Security" />} />
          <Route path="/comparison" element={<PlaceholderPage active="Model Comparison" />} />
          <Route path="/settings" element={<PlaceholderPage active="Settings" />} />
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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const resp = isRegister
        ? await api.register(username, password, email, 'RESEARCHER')
        : await api.login(username, password)
      setToken(resp.token)
      onLogin()
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Authentication failed'
      try {
        const parsed = JSON.parse(msg)
        setError(parsed.error || msg)
      } catch {
        setError(msg)
      }
    } finally {
      setLoading(false)
    }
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