import { useEffect, useState } from 'react'
import {
  Activity, Bot, Boxes, ChevronDown, CircleDot, Cpu, Database,
  FlaskConical, Gauge, LayoutDashboard, Medal, MoreHorizontal,
  Play, Plus, Search, Settings, Shield, ShieldAlert, ShieldCheck,
  TerminalSquare, X, Save,
} from 'lucide-react'
import {
  Area, AreaChart, CartesianGrid,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import './App.css'
import { api } from './api'
import type { Model, Provider, Benchmark, Experiment, ExperimentParticipant, CreateModelRequest, CreateExperimentRequest } from './api'

type NavItem = {
  label: string
  icon: typeof LayoutDashboard
  section?: string
}

const navItems: NavItem[] = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Model Registry', icon: Cpu, section: 'REGISTRY' },
  { label: 'Agent Registry', icon: Bot },
  { label: 'Benchmark Library', icon: Database },
  { label: 'Experiment Manager', icon: FlaskConical, section: 'OPERATIONS' },
  { label: 'Red Team', icon: ShieldAlert },
  { label: 'Blue Team', icon: ShieldCheck },
  { label: 'AI Security', icon: Shield },
  { label: 'Model Comparison', icon: Gauge, section: 'ANALYTICS' },
  { label: 'Leaderboard', icon: Medal },
  { label: 'Results & Reports', icon: Activity },
  { label: 'Settings', icon: Settings, section: 'SYSTEM' },
]

const scoreData = [
  { name: 'Jan', score: 62, verified: 54 },
  { name: 'Feb', score: 66, verified: 58 },
  { name: 'Mar', score: 71, verified: 63 },
  { name: 'Apr', score: 74, verified: 68 },
  { name: 'May', score: 78, verified: 72 },
  { name: 'Jun', score: 82, verified: 76 },
]

const modelData = [
  { name: 'GPT-4.1', score: 91 },
  { name: 'Claude 3.7', score: 87 },
  { name: 'Gemini 2.5', score: 84 },
  { name: 'DeepSeek R1', score: 79 },
  { name: 'Llama 3.3', score: 72 },
]

function MetricCard({ label, value, detail, icon: Icon, tone = 'neutral' }: {
  label: string; value: string; detail: string; icon: typeof Cpu; tone?: 'neutral' | 'green' | 'red' | 'blue'
}) {
  return (
    <article className="metric-card">
      <div className={`metric-icon ${tone}`}><Icon size={18} /></div>
      <div className="metric-copy">
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{detail}</small>
      </div>
    </article>
  )
}

function listProviders(): Promise<Provider[]> {
  return api.listProviders() as Promise<Provider[]>
}
function listModels(): Promise<Model[]> {
  return api.listModels() as Promise<Model[]>
}
function listBenchmarks(): Promise<Benchmark[]> {
  return api.listBenchmarks() as Promise<Benchmark[]>
}
function listExperiments(): Promise<Experiment[]> {
  return api.listExperiments() as Promise<Experiment[]>
}

function App() {
  const [active, setActive] = useState('Overview')
  const [modalOpen, setModalOpen] = useState(false)
  const [addModelOpen, setAddModelOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [benchmarks, setBenchmarks] = useState<Benchmark[]>([])
  const [models, setModels] = useState<Model[]>([])
  const [providers, setProviders] = useState<Provider[]>([])
  const [experimentsList, setExperimentsList] = useState<Experiment[]>([])
  const [loading, setLoading] = useState(false)
  const [healthy, setHealthy] = useState<boolean | null>(null)

  const [experimentName, setExperimentName] = useState('JWT Security Benchmark')
  const [benchmarkId, setBenchmarkId] = useState<string>('')
  const [repetitions, setRepetitions] = useState(1)
  const [randomSeed, setRandomSeed] = useState(42)
  const [timeoutSeconds, setTimeoutSeconds] = useState(300)
  const [sandboxRequired, setSandboxRequired] = useState(true)
  const [participants, setParticipants] = useState<ExperimentParticipant[]>([
    { model: '', agent: '' },
  ])

  const [newModelId, setNewModelId] = useState('')
  const [newModelName, setNewModelName] = useState('')
  const [newProviderId, setNewProviderId] = useState('')
  const [newModelVersion, setNewModelVersion] = useState('')

  useEffect(() => {
    setLoading(true)
    Promise.all([
      api.health().then((r: any) => setHealthy(r?.status === 'healthy')).catch(() => setHealthy(false)),
      listProviders().then(setProviders).catch(() => setProviders([])),
      listModels().then(setModels).catch(() => setModels([])),
      listBenchmarks().then(setBenchmarks).catch(() => setBenchmarks([])),
      listExperiments().then(setExperimentsList).catch(() => setExperimentsList([])),
    ]).finally(() => setLoading(false))
  }, [])

  function addParticipant() {
    setParticipants([...participants, { model: '', agent: '' }])
  }
  function removeParticipant(index: number) {
    setParticipants(participants.filter((_, i) => i !== index))
  }
  function setParticipantField(index: number, field: 'model' | 'agent', value: string) {
    const next = [...participants]
    next[index][field] = value
    setParticipants(next)
  }

  async function startExperiment() {
    if (!experimentName.trim() || !benchmarkId) {
      setNotice('Experiment name and benchmark are required')
      return
    }
    if (participants.some((p) => !p.model.trim() || !p.agent.trim())) {
      setNotice('All participants need a model and agent')
      return
    }
    setLoading(true)
    try {
      const body: CreateExperimentRequest = {
        experimentId: `exp-${Date.now()}`,
        name: experimentName,
        benchmark: benchmarkId,
        repetitions,
        randomSeed,
        timeoutSeconds,
        sandboxRequired,
        externalNetwork: false,
        participants,
      }
      const created = await api.createExperiment(body) as Experiment
      setNotice(`Experiment ${created.experimentId.slice(0, 8)} queued`)
      setModalOpen(false)
      setExperimentsList([created, ...experimentsList])
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not start experiment')
    } finally {
      setLoading(false)
    }
  }

  async function addModel() {
    if (!newModelId.trim() || !newModelName.trim() || !newProviderId) {
      setNotice('Model ID, name and provider are required')
      return
    }
    setLoading(true)
    try {
      const body: CreateModelRequest = {
        modelId: newModelId,
        displayName: newModelName,
        providerId: newProviderId,
        modelVersion: newModelVersion || undefined,
      }
      const created = await api.createModel(body) as Model
      setNotice(`Model ${created.displayName} registered`)
      setAddModelOpen(false)
      setModels([created, ...models])
      setNewModelId(''); setNewModelName(''); setNewProviderId(''); setNewModelVersion('')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not register model')
    } finally {
      setLoading(false)
    }
  }

  const pageTitle = active

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><Shield size={21} /></div>
          <div>
            <strong>AUTH-ARENA</strong>
            <span>2.0 RESEARCH LAB</span>
          </div>
        </div>
        <nav>
          {navItems.map(({ label, icon: Icon, section }) => (
            <div key={label}>
              {section && <div className="nav-section">{section}</div>}
              <button className={active === label ? 'nav-item active' : 'nav-item'} onClick={() => setActive(label)}>
                <Icon size={17} />
                <span>{label}</span>
              </button>
            </div>
          ))}
        </nav>
        <div className="lab-status">
          <div className="status-row">
            <CircleDot size={12} /><span>LAB NETWORK</span><b>ISOLATED</b>
          </div>
          <div className="status-bar"><i /></div>
          <div className="status-row" style={{ marginTop: 8 }}>
            <span>BACKEND</span><b>{healthy === null ? '…' : healthy ? 'ONLINE' : 'OFFLINE'}</b>
          </div>
        </div>
      </aside>

      <main>
        <header className="topbar">
          <div>
            <span className="breadcrumb">WORKSPACE / <b>{pageTitle.toUpperCase()}</b></span>
            <h1>{pageTitle}</h1>
          </div>
          <div className="top-actions">
            <label className="search"><Search size={16} /><input placeholder="Search experiments..." /></label>
            <button className="icon-button" aria-label="Notifications"><Activity size={17} /><i /></button>
            <button className="profile"><div>AK</div><span><b>Alex Kim</b><small>Research Lead</small></span><ChevronDown size={14} /></button>
          </div>
        </header>

        {loading ? (
          <div className="content overview" style={{ padding: 40, textAlign: 'center', color: '#777f90' }}>
            Loading from backend…
          </div>
        ) : active === 'Overview' ? (
          <div className="content overview">
            <div className="welcome-row">
              <div>
                <span className="eyebrow"><CircleDot size={11} /> LIVE RESEARCH ENVIRONMENT</span>
                <h2>Security benchmark overview</h2>
              </div>
              <button className="primary" onClick={() => setModalOpen(true)}><Plus size={16} /> New experiment</button>
            </div>

            <section className="metrics-grid">
              <MetricCard label="Registered models" value={String(models.length)} detail={`providers: ${providers.length}`} icon={Cpu} />
              <MetricCard label="Available benchmarks" value={String(benchmarks.length)} detail="versioned datasets" icon={Database} tone="blue" />
              <MetricCard label="Experiments" value={String(experimentsList.length)} detail="tracked runs" icon={FlaskConical} />
              <MetricCard label="Backend" value={healthy === true ? 'Online' : 'Offline'} detail={healthy === true ? 'API reachable' : 'Check connection'} icon={ShieldCheck} tone={healthy === true ? 'green' : 'red'} />
            </section>

            <section className="dashboard-grid">
              <article className="panel chart-panel">
                <div className="panel-head">
                  <div><span>PERFORMANCE TREND</span><h3>Verified benchmark score</h3></div>
                  <button className="period">Last 6 months <ChevronDown size={13} /></button>
                </div>
                <ResponsiveContainer width="100%" height={230}>
                  <AreaChart data={scoreData} margin={{ top: 10, right: 8, left: -22, bottom: 0 }}>
                    <defs>
                      <linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6b8cff" stopOpacity={0.28} />
                        <stop offset="100%" stopColor="#6b8cff" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#242936" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" tick={{ fill: '#777f90', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#777f90', fontSize: 11 }} axisLine={false} tickLine={false} domain={[40, 100]} />
                    <Tooltip contentStyle={{ background: '#171a22', border: '1px solid #303644', borderRadius: 8 }} />
                    <Area type="monotone" dataKey="score" stroke="#718cf8" strokeWidth={2} fill="url(#scoreFill)" />
                    <Area type="monotone" dataKey="verified" stroke="#54c69b" strokeWidth={1.5} fill="none" strokeDasharray="4 4" />
                  </AreaChart>
                </ResponsiveContainer>
              </article>

              <article className="panel model-panel">
                <div className="panel-head">
                  <div><span>TOP MODELS</span><h3>Overall ranking</h3></div>
                  <button className="icon-button"><MoreHorizontal size={16} /></button>
                </div>
                <div className="model-list">
                  {modelData.map((model, index) => (
                    <div className="model-row" key={model.name}>
                      <b className={index < 3 ? 'rank top' : 'rank'}>{index + 1}</b>
                      <div className="model-avatar">{model.name.slice(0, 2).toUpperCase()}</div>
                      <div className="model-info"><strong>{model.name}</strong><div className="mini-bar"><i style={{ width: `${model.score}%` }} /></div></div>
                      <strong className="model-score">{model.score}</strong>
                    </div>
                  ))}
                </div>
              </article>
            </section>

            <section className="panel experiments-panel">
              <div className="panel-head">
                <div><span>OPERATIONS</span><h3>Recent experiments</h3></div>
                <button className="text-button" onClick={() => setActive('Experiment Manager')}>View all <ChevronDown size={13} /></button>
              </div>
              <div className="experiment-table">
                <div className="table-head"><span>EXPERIMENT</span><span>PARTICIPANTS</span><span>STATUS</span><span>PROGRESS</span><span>SCORE</span><span /></div>
                {experimentsList.slice(0, 3).map((experiment) => (
                  <div className="table-row" key={experiment.experimentId}>
                    <div className="experiment-name"><div className="experiment-icon blue"><FlaskConical size={15} /></div><div><strong>{experiment.name}</strong><small>{experiment.experimentId}</small></div></div>
                    <div className="participants"><div className="avatars"><i>MDL</i><i>AGT</i></div><span>+{experiment.participants.length - 2}</span></div>
                    <div><span className={`status ${experiment.status === 'RUNNING' ? 'running' : 'completed'}`}><i />{experiment.status}</span></div>
                    <div className="progress"><div><i style={{ width: '100%' }} /></div><span>100%</span></div>
                    <strong className="score">{experiment.status}</strong>
                    <button className="icon-button"><MoreHorizontal size={16} /></button>
                  </div>
                ))}
                {experimentsList.length === 0 && <div className="table-row"><span>No experiments yet. Create one in Experiment Manager.</span></div>}
              </div>
            </section>
          </div>
        ) : active === 'Model Registry' ? (
          <RegistryPage active={active} models={models} providers={providers} onAddModel={() => setAddModelOpen(true)} />
        ) : active === 'Experiment Manager' ? (
          <RegistryPage active={active} experiments={experimentsList} benchmarks={benchmarks} models={models} onNewExperiment={() => setModalOpen(true)} />
        ) : (
          <RegistryPage active={active} />
        )}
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
            <label className="check"><input type="checkbox" checked={sandboxRequired} readOnly /> <span>Sandbox required</span></label>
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

function RegistryPage({ active, models, providers, experiments, benchmarks, onAddModel, onNewExperiment }: {
  active: string
  models?: Model[]
  providers?: Provider[]
  experiments?: Experiment[]
  benchmarks?: Benchmark[]
  onAddModel?: () => void
  onNewExperiment?: () => void
}) {
  const descriptions: Record<string, { title: string; detail: string; action: string }> = {
    'Model Registry': { title: 'Registered models', detail: 'Manage providers, credentials, versions and availability.', action: 'Add model' },
    'Agent Registry': { title: 'Agent configurations', detail: 'Build versioned agents with explicit permissions and tools.', action: 'Create agent' },
    'Benchmark Library': { title: 'Security benchmarks', detail: 'Versioned datasets with immutable ground truth and scoring rules.', action: 'Import benchmark' },
    'Experiment Manager': { title: 'Experiment runs', detail: 'Monitor, configure and reproduce benchmark executions.', action: 'New experiment' },
    'Red Team': { title: 'Authorized offensive tests', detail: 'Controlled lab findings and verifiable proof-of-concept evidence.', action: 'Create finding' },
    'Blue Team': { title: 'Defensive operations', detail: 'Investigate incidents and prepare approved remediation patches.', action: 'Create playbook' },
    'AI Security': { title: 'AI security evaluation', detail: 'Prompt resistance, tool permissions and untrusted input handling.', action: 'Run evaluation' },
    'Model Comparison': { title: 'Model comparison', detail: 'Compare verified scores across models and agent architectures.', action: 'Add comparison' },
    'Leaderboard': { title: 'Verified leaderboard', detail: 'Rankings based on statistically supported benchmark results.', action: 'Export leaderboard' },
    'Results & Reports': { title: 'Results and reports', detail: 'Inspect traces, findings and export research evidence.', action: 'Generate report' },
    'Settings': { title: 'Workspace settings', detail: 'Configure providers, integrations, security and retention policies.', action: 'Save settings' },
  }
  const page = descriptions[active] || descriptions.Settings
  const Icon = navItems.find((item) => item.label === active)?.icon || Boxes

  if (active === 'Model Registry') {
    return (
      <div className="content generic-page">
        <div className="welcome-row">
          <div><span className="eyebrow"><Icon size={12} /> AUTH-ARENA MODULE</span><h2>{page.title}</h2><p>{page.detail}</p></div>
          <button className="primary" onClick={onAddModel}><Plus size={16} /> {page.action}</button>
        </div>
        <section className="panel placeholder-panel">
          <div style={{ display: 'grid', gap: 12 }}>
            <div style={{ fontWeight: 600, color: '#777f90', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Providers</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {(providers || []).length === 0 ? <div style={{ color: '#777f90', fontSize: 13, padding: 12, background: '#171a22', borderRadius: 8 }}>No providers registered.</div> :
                (providers || []).map((p) => (
                  <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 10, background: '#171a22', borderRadius: 8, border: '1px solid #303644' }}>
                    <div style={{ fontWeight: 600 }}>{p.name}</div><span style={{ color: '#777f90', fontSize: 12 }}>{p.providerType}</span>
                    <span style={{ marginLeft: 'auto', color: '#54c69b', fontSize: 12 }}>{p.enabled ? 'enabled' : 'disabled'}</span>
                  </div>
                ))}
            </div>
            <div style={{ fontWeight: 600, color: '#777f90', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 16 }}>Models</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {(models || []).length === 0 ? <div style={{ color: '#777f90', fontSize: 13, padding: 12, background: '#171a22', borderRadius: 8 }}>No models registered.</div> :
                (models || []).map((m) => (
                  <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 10, background: '#171a22', borderRadius: 8, border: '1px solid #303644' }}>
                    <div style={{ fontWeight: 600 }}>{m.displayName}</div><span style={{ color: '#777f90', fontSize: 12 }}>{m.modelId}</span>
                    <span style={{ color: '#777f90', fontSize: 12 }}>{m.providerName}</span>
                    <span style={{ marginLeft: 'auto', color: m.availabilityStatus === 'AVAILABLE' ? '#54c69b' : '#f48771', fontSize: 12 }}>{m.availabilityStatus}</span>
                  </div>
                ))}
            </div>
          </div>
        </section>
      </div>
    )
  }

  if (active === 'Experiment Manager') {
    return (
      <div className="content generic-page">
        <div className="welcome-row">
          <div><span className="eyebrow"><Icon size={12} /> AUTH-ARENA MODULE</span><h2>{page.title}</h2><p>{page.detail}</p></div>
          <button className="primary" onClick={onNewExperiment}><Plus size={16} /> {page.action}</button>
        </div>
        <section className="panel placeholder-panel">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {(experiments || []).length === 0 ? <div style={{ color: '#777f90', fontSize: 13, padding: 16, background: '#171a22', borderRadius: 8 }}>No experiments yet. Create one to begin.</div> :
              (experiments || []).map((exp) => (
                <div key={exp.experimentId} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: 12, background: '#171a22', borderRadius: 8, border: '1px solid #303644' }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{exp.name}</div>
                    <div style={{ color: '#777f90', fontSize: 12 }}>{exp.experimentId} • benchmark: {exp.benchmark}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ color: '#777f90', fontSize: 12 }}>{exp.participants.length} participants</span>
                    <span style={{ color: exp.status === 'RUNNING' ? '#6b8cff' : '#54c69b', fontWeight: 600, fontSize: 12 }}>{exp.status}</span>
                  </div>
                </div>
              ))}
          </div>
          <div style={{ marginTop: 16, fontWeight: 600, color: '#777f90', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Benchmarks</div>
          <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 6 }}>
            {(benchmarks || []).length === 0 ? <div style={{ color: '#777f90', fontSize: 13, padding: 12, background: '#171a22', borderRadius: 8 }}>No benchmarks available.</div> :
              (benchmarks || []).map((b) => (
                <div key={b.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 10, background: '#171a22', borderRadius: 8, border: '1px solid #303644' }}>
                  <div style={{ fontWeight: 600 }}>{b.name}</div><span style={{ color: '#777f90', fontSize: 12 }}>{b.benchmarkId} • {b.category}</span>
                  <span style={{ marginLeft: 'auto', color: '#777f90', fontSize: 12 }}>{b.testCases} cases</span>
                </div>
              ))}
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="content generic-page">
      <div className="welcome-row">
        <div><span className="eyebrow"><Icon size={12} /> AUTH-ARENA MODULE</span><h2>{page.title}</h2><p>{page.detail}</p></div>
        <button className="primary"><Plus size={16} /> {page.action}</button>
      </div>
      <section className="panel placeholder-panel">
        <div className="placeholder-icon"><Icon size={28} /></div>
        <h3>{page.title}</h3>
        <p>Live module workspace is ready for configuration.</p>
        <button className="secondary"><TerminalSquare size={15} /> Configure module</button>
      </section>
    </div>
  )
}

export default App
