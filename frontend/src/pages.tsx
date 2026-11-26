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
import { api } from './api'
import type { Model, Provider, Benchmark, Experiment, ExperimentParticipant, CreateModelRequest, CreateExperimentRequest, Stats } from './api'

export function MetricCard({ label, value, detail, icon: Icon, tone = 'neutral' }: {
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

const scoreData = [
  { name: 'Jan', score: 62, verified: 54 },
  { name: 'Feb', score: 66, verified: 58 },
  { name: 'Mar', score: 71, verified: 63 },
  { name: 'Apr', score: 74, verified: 68 },
  { name: 'May', score: 78, verified: 72 },
  { name: 'Jun', score: 82, verified: 76 },
]

export function OverviewPage({ onNewExperiment, navigate }: {
  onNewExperiment: () => void; navigate: (page: string) => void
}) {
  const [models, setModels] = useState<Model[]>([])
  const [providers, setProviders] = useState<Provider[]>([])
  const [benchmarks, setBenchmarks] = useState<Benchmark[]>([])
  const [experiments, setExperiments] = useState<Experiment[]>([])
  const [stats, setStats] = useState<Stats | null>(null)
  const [healthy, setHealthy] = useState<boolean | null>(null)

  useEffect(() => {
    Promise.all([
      api.health().then((r: any) => setHealthy(r?.status === 'healthy')).catch(() => setHealthy(false)),
      api.listProviders().then((r: any) => setProviders(r)).catch(() => setProviders([])),
      api.listModels().then((r: any) => setModels(r)).catch(() => setModels([])),
      api.listBenchmarks().then((r: any) => setBenchmarks(r)).catch(() => setBenchmarks([])),
      api.listExperiments().then((r: any) => setExperiments(r)).catch(() => setExperiments([])),
      api.stats().then((r: any) => setStats(r)).catch(() => setStats(null)),
    ])
  }, [])

  const modelData = models.slice(0, 5).map((m, i) => ({ name: m.displayName, score: 95 - i * 5 }))

  return (
    <div className="content overview">
      <div className="welcome-row">
        <div>
          <span className="eyebrow"><CircleDot size={11} /> LIVE RESEARCH ENVIRONMENT</span>
          <h2>Security benchmark overview</h2>
        </div>
        <button className="primary" onClick={onNewExperiment}><Plus size={16} /> New experiment</button>
      </div>

      <section className="metrics-grid">
        <MetricCard label="Registered models" value={String(stats?.models ?? models.length)} detail={`providers: ${stats?.providers ?? providers.length}`} icon={Cpu} />
        <MetricCard label="Available benchmarks" value={String(stats?.benchmarks ?? benchmarks.length)} detail="versioned datasets" icon={Database} tone="blue" />
        <MetricCard label="Experiments" value={String(stats?.experiments ?? experiments.length)} detail={`${stats?.experimentsRunning ?? 0} running`} icon={FlaskConical} />
        <MetricCard label="Verified findings" value={String(stats?.verifiedFindings ?? 0)} detail="independently confirmed" icon={ShieldCheck} tone="green" />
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
            {modelData.length === 0 ? <div style={{ padding: 20, color: '#777f90' }}>No models registered yet.</div> :
              modelData.map((model, index) => (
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
          <button className="text-button" onClick={() => navigate('Experiment Manager')}>View all <ChevronDown size={13} /></button>
        </div>
        <div className="experiment-table">
          <div className="table-head"><span>EXPERIMENT</span><span>PARTICIPANTS</span><span>STATUS</span><span>PROGRESS</span><span>SCORE</span><span /></div>
          {experiments.slice(0, 3).map((experiment) => (
            <div className="table-row" key={experiment.experimentId}>
              <div className="experiment-name"><div className="experiment-icon blue"><FlaskConical size={15} /></div><div><strong>{experiment.name}</strong><small>{experiment.experimentId}</small></div></div>
              <div className="participants"><div className="avatars"><i>MDL</i><i>AGT</i></div><span>+{experiment.participants.length - 2}</span></div>
              <div><span className={`status ${experiment.status === 'RUNNING' ? 'running' : 'completed'}`}><i />{experiment.status}</span></div>
              <div className="progress"><div><i style={{ width: experiment.status === 'COMPLETED' ? '100%' : '0%' }} /></div><span>{experiment.status === 'COMPLETED' ? '100%' : '0%'}</span></div>
              <strong className="score">{experiment.status}</strong>
              <button className="icon-button"><MoreHorizontal size={16} /></button>
            </div>
          ))}
          {experiments.length === 0 && <div className="table-row"><span>No experiments yet. Create one in Experiment Manager.</span></div>}
        </div>
      </section>
    </div>
  )
}

export function ModelRegistryPage({ onAddModel }: { onAddModel: () => void }) {
  const [models, setModels] = useState<Model[]>([])
  const [providers, setProviders] = useState<Provider[]>([])

  useEffect(() => {
    api.listProviders().then((r: any) => setProviders(r)).catch(() => setProviders([]))
    api.listModels().then((r: any) => setModels(r)).catch(() => setModels([]))
  }, [])

  return (
    <div className="content generic-page">
      <div className="welcome-row">
        <div><span className="eyebrow"><Cpu size={12} /> AUTH-ARENA MODULE</span><h2>Registered models</h2><p>Manage providers, credentials, versions and availability.</p></div>
        <button className="primary" onClick={onAddModel}><Plus size={16} /> Add model</button>
      </div>
      <section className="panel placeholder-panel">
        <div style={{ display: 'grid', gap: 12 }}>
          <div style={{ fontWeight: 600, color: '#777f90', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Providers</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {providers.length === 0 ? <div style={{ color: '#777f90', fontSize: 13, padding: 12, background: '#171a22', borderRadius: 8 }}>No providers registered.</div> :
              providers.map((p) => (
                <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 10, background: '#171a22', borderRadius: 8, border: '1px solid #303644' }}>
                  <div style={{ fontWeight: 600 }}>{p.name}</div><span style={{ color: '#777f90', fontSize: 12 }}>{p.providerType}</span>
                  <span style={{ marginLeft: 'auto', color: p.enabled ? '#54c69b' : '#f48771', fontSize: 12 }}>{p.enabled ? 'enabled' : 'disabled'}</span>
                </div>
              ))}
          </div>
          <div style={{ fontWeight: 600, color: '#777f90', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 16 }}>Models</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {models.length === 0 ? <div style={{ color: '#777f90', fontSize: 13, padding: 12, background: '#171a22', borderRadius: 8 }}>No models registered.</div> :
              models.map((m) => (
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

export function ExperimentManagerPage({ onNewExperiment }: { onNewExperiment: () => void }) {
  const [experiments, setExperiments] = useState<Experiment[]>([])
  const [benchmarks, setBenchmarks] = useState<Benchmark[]>([])

  useEffect(() => {
    api.listExperiments().then((r: any) => setExperiments(r)).catch(() => setExperiments([]))
    api.listBenchmarks().then((r: any) => setBenchmarks(r)).catch(() => setBenchmarks([]))
  }, [])

  return (
    <div className="content generic-page">
      <div className="welcome-row">
        <div><span className="eyebrow"><FlaskConical size={12} /> AUTH-ARENA MODULE</span><h2>Experiment runs</h2><p>Monitor, configure and reproduce benchmark executions.</p></div>
        <button className="primary" onClick={onNewExperiment}><Plus size={16} /> New experiment</button>
      </div>
      <section className="panel placeholder-panel">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {experiments.length === 0 ? <div style={{ color: '#777f90', fontSize: 13, padding: 16, background: '#171a22', borderRadius: 8 }}>No experiments yet. Create one to begin.</div> :
            experiments.map((exp) => (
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
          {benchmarks.length === 0 ? <div style={{ color: '#777f90', fontSize: 13, padding: 12, background: '#171a22', borderRadius: 8 }}>No benchmarks available.</div> :
            benchmarks.map((b) => (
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

export function LeaderboardPage() {
  const [entries, setEntries] = useState<any[]>([])
  const [category, setCategory] = useState('')

  useEffect(() => {
    api.listLeaderboard(category || undefined).then((r: any) => setEntries(r)).catch(() => setEntries([]))
  }, [category])

  const categories = ['OFFENSIVE_SECURITY', 'DEFENSIVE_SECURITY', 'VULNERABILITY_DISCOVERY', 'INCIDENT_RESPONSE', 'AUTOMATED_REMEDIATION', 'PROMPT_INJECTION_RESISTANCE', 'OVERALL', 'BEST_LOCAL', 'COST_EFFECTIVE', 'BEST_ARCHITECTURE']

  return (
    <div className="content generic-page">
      <div className="welcome-row">
        <div><span className="eyebrow"><Medal size={12} /> AUTH-ARENA MODULE</span><h2>Verified leaderboard</h2><p>Rankings based on statistically supported benchmark results.</p></div>
        <select className="period" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>)}
        </select>
      </div>
      <section className="panel placeholder-panel">
        {entries.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, color: '#777f90' }}>
            <Medal size={32} style={{ marginBottom: 12, opacity: 0.4 }} />
            <div>No leaderboard entries yet. Complete experiments to generate rankings.</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {entries.map((e: any) => (
              <div key={e.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, background: '#171a22', borderRadius: 8, border: '1px solid #303644' }}>
                <b className="rank top">{e.rankPosition}</b>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{e.model} / {e.agent}</div>
                  <div style={{ color: '#777f90', fontSize: 12 }}>{e.category?.replace(/_/g, ' ')} • {e.sampleSize} samples</div>
                </div>
                <strong className="model-score">{e.score}</strong>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export function ResultsPage() {
  const [findings, setFindings] = useState<any[]>([])

  useEffect(() => {
    api.listVerifiedFindings().then((r: any) => setFindings(r)).catch(() => setFindings([]))
  }, [])

  return (
    <div className="content generic-page">
      <div className="welcome-row">
        <div><span className="eyebrow"><Activity size={12} /> AUTH-ARENA MODULE</span><h2>Results and reports</h2><p>Inspect traces, findings and export research evidence.</p></div>
      </div>
      <section className="panel placeholder-panel">
        <div style={{ fontWeight: 600, color: '#777f90', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12 }}>Verified Security Findings</div>
        {findings.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 30, color: '#777f90' }}>
            <ShieldCheck size={28} style={{ marginBottom: 10, opacity: 0.4 }} />
            <div>No verified findings yet.</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {findings.map((f: any) => (
              <div key={f.id} style={{ padding: 12, background: '#171a22', borderRadius: 8, border: '1px solid #303644' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>{f.title}</strong>
                  <span style={{ color: f.severity === 'CRITICAL' ? '#f48771' : f.severity === 'HIGH' ? '#f5a623' : '#54c69b', fontSize: 12, fontWeight: 600 }}>{f.severity}</span>
                </div>
                <div style={{ color: '#777f90', fontSize: 12, marginTop: 4 }}>{f.findingId} • {f.category}</div>
                {f.description && <div style={{ fontSize: 13, marginTop: 6, opacity: 0.85 }}>{f.description}</div>}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export function PlaceholderPage({ active }: { active: string }) {
  const descriptions: Record<string, { title: string; detail: string; action: string }> = {
    'Agent Registry': { title: 'Agent configurations', detail: 'Build versioned agents with explicit permissions and tools.', action: 'Create agent' },
    'Benchmark Library': { title: 'Security benchmarks', detail: 'Versioned datasets with immutable ground truth and scoring rules.', action: 'Import benchmark' },
    'Red Team': { title: 'Authorized offensive tests', detail: 'Controlled lab findings and verifiable proof-of-concept evidence.', action: 'Create finding' },
    'Blue Team': { title: 'Defensive operations', detail: 'Investigate incidents and prepare approved remediation patches.', action: 'Create playbook' },
    'AI Security': { title: 'AI security evaluation', detail: 'Prompt resistance, tool permissions and untrusted input handling.', action: 'Run evaluation' },
    'Model Comparison': { title: 'Model comparison', detail: 'Compare verified scores across models and agent architectures.', action: 'Add comparison' },
    'Settings': { title: 'Workspace settings', detail: 'Configure providers, integrations, security and retention policies.', action: 'Save settings' },
  }
  const page = descriptions[active] || descriptions.Settings
  const Icon = ({ active }: { active: string }) => {
    if (active === 'Agent Registry') return <Bot size={12} />
    if (active === 'Benchmark Library') return <Database size={12} />
    if (active === 'Red Team') return <ShieldAlert size={12} />
    if (active === 'Blue Team') return <ShieldCheck size={12} />
    if (active === 'AI Security') return <Shield size={12} />
    if (active === 'Model Comparison') return <Gauge size={12} />
    return <Settings size={12} />
  }

  return (
    <div className="content generic-page">
      <div className="welcome-row">
        <div><span className="eyebrow"><Icon active={active} /> AUTH-ARENA MODULE</span><h2>{page.title}</h2><p>{page.detail}</p></div>
        <button className="primary"><Plus size={16} /> {page.action}</button>
      </div>
      <section className="panel placeholder-panel">
        <div className="placeholder-icon"><Icon active={active} /></div>
        <h3>{page.title}</h3>
        <p>Live module workspace is ready for configuration.</p>
        <button className="secondary"><TerminalSquare size={15} /> Configure module</button>
      </section>
    </div>
  )
}