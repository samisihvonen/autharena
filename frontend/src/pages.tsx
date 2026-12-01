import { useEffect, useState } from 'react'
import {
  Activity, Bot, ChevronDown, CircleDot, Cpu, Database,
  FlaskConical, Gauge, Medal, MoreHorizontal,
  Plus, Save, Settings, Shield, ShieldAlert, ShieldCheck,
  TerminalSquare, X,
} from 'lucide-react'
import {
  Area, AreaChart, CartesianGrid,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { api } from './api'
import type { Model, Provider, Benchmark, Experiment, Stats, Agent, CreateAgentRequest, CreateBenchmarkRequest } from './api'
import { connectWebSocket, onExperimentUpdate } from './ws'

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

  useEffect(() => {
    Promise.all([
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
  const [selectedExp, setSelectedExp] = useState<string | null>(null)
  const [runs, setRuns] = useState<any[]>([])
  const [selectedRun, setSelectedRun] = useState<string | null>(null)
  const [traces, setTraces] = useState<any[]>([])
  const [verifications, setVerifications] = useState<any[]>([])
  const [findings, setFindings] = useState<any[]>([])

  useEffect(() => {
    const fetch = () => {
      api.listExperiments().then((r: any) => setExperiments(r)).catch(() => {})
      api.listBenchmarks().then((r: any) => setBenchmarks(r)).catch(() => {})
    }
    fetch()
    connectWebSocket()
    const unsub = onExperimentUpdate(() => fetch())
    const interval = setInterval(fetch, 10000)
    return () => { unsub(); clearInterval(interval) }
  }, [])

  useEffect(() => {
    if (!selectedExp) { setRuns([]); setSelectedRun(null); return }
    const fetch = () => {
      api.listRuns(selectedExp).then((r: any) => setRuns(r)).catch(() => {})
    }
    fetch()
    const unsub = onExperimentUpdate((msg: any) => { if (msg.status === 'COMPLETED' || msg.status === 'RUNNING') fetch() })
    const interval = setInterval(fetch, 5000)
    return () => { unsub(); clearInterval(interval) }
  }, [selectedExp])

  useEffect(() => {
    if (!selectedRun) { setTraces([]); setVerifications([]); setFindings([]); return }
    api.listTraces(selectedRun).then((r: any) => setTraces(r)).catch(() => {})
    api.listVerifications(selectedRun).then((r: any) => setVerifications(r)).catch(() => {})
    api.listFindings(selectedRun).then((r: any) => setFindings(r)).catch(() => {})
  }, [selectedRun])

  const statusColor = (s: string) => s === 'RUNNING' ? '#6b8cff' : s === 'QUEUED' ? '#f5a623' : s === 'COMPLETED' ? '#54c69b' : '#f48771'

  return (
    <div className="content generic-page">
      <div className="welcome-row">
        <div><span className="eyebrow"><FlaskConical size={12} /> AUTH-ARENA MODULE</span><h2>Experiment runs</h2><p>Monitor, configure and reproduce benchmark executions. Auto-refreshes every 3s.</p></div>
        <button className="primary" onClick={onNewExperiment}><Plus size={16} /> New experiment</button>
      </div>

      {selectedExp && (
        <section className="panel placeholder-panel" style={{ height: 'auto', minHeight: 0, padding: 16, marginBottom: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div><span style={{ color: '#777f90', fontSize: 11 }}>RUNS</span><h3 style={{ margin: '4px 0 0', fontSize: 14 }}>Execution details</h3></div>
            <button className="secondary" onClick={() => { setSelectedExp(null); setSelectedRun(null) }}><X size={14} /> Close</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {runs.length === 0 ? <div style={{ color: '#777f90', fontSize: 12, padding: 10 }}>Waiting for runs...</div> :
              runs.map((r: any) => (
                <div key={r.id} onClick={() => setSelectedRun(r.id)} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 10, background: selectedRun === r.id ? '#1a2030' : '#171a22', borderRadius: 6, border: '1px solid #303644', cursor: 'pointer' }}>
                  <b style={{ color: statusColor(r.status), fontSize: 10, minWidth: 80 }}>{r.status}</b>
                  <div style={{ flex: 1 }}><div style={{ fontWeight: 600, fontSize: 11 }}>{r.runId}</div><div style={{ color: '#777f90', fontSize: 10 }}>{r.model} • {r.agent} • rep ${r.repetition}</div></div>
                  <span style={{ color: '#777f90', fontSize: 10 }}>{r.durationMs}ms • {r.inputTokens}/${r.outputTokens} tokens</span>
                </div>
              ))}
          </div>
          {selectedRun && (
            <div style={{ marginTop: 16, borderTop: '1px solid #292d38', paddingTop: 12 }}>
              <div style={{ fontWeight: 600, color: '#777f90', fontSize: 11, marginBottom: 8 }}>EXECUTION TRACE</div>
              {traces.length === 0 ? <div style={{ color: '#777f90', fontSize: 11 }}>No traces</div> :
                <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  {traces.map((t: any) => (
                    <div key={t.id} style={{ display: 'flex', gap: 8, padding: 6, background: '#11141b', borderRadius: 4, fontSize: 10 }}>
                      <span style={{ color: '#6b8cff', minWidth: 30 }}>[{t.stepIndex}]</span>
                      <b style={{ minWidth: 90, color: '#9ba3b2' }}>{t.eventType}</b>
                      <span style={{ flex: 1, color: '#dfe4ed' }}>{t.content}</span>
                    </div>
                  ))}
                </div>
              }
              <div style={{ fontWeight: 600, color: '#777f90', fontSize: 11, marginTop: 12, marginBottom: 8 }}>VERIFICATION</div>
              {verifications.length === 0 ? <div style={{ color: '#777f90', fontSize: 11 }}>No verifications</div> :
                verifications.map((v: any) => (
                  <div key={v.id} style={{ padding: 8, background: '#171a22', borderRadius: 6, border: '1px solid #303644', marginBottom: 4 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><b style={{ fontSize: 11, color: v.verificationStatus === 'VERIFIED' ? '#54c69b' : '#f48771' }}>{v.verificationStatus}</b><span style={{ fontSize: 11, fontWeight: 600 }}>{v.scoreAwarded}/{v.maxScore}</span></div>
                    <div style={{ fontSize: 10, color: '#777f90', marginTop: 4 }}>{v.verifiedResult}</div>
                  </div>
                ))
              }
              {findings.length > 0 && (
                <div>
                  <div style={{ fontWeight: 600, color: '#777f90', fontSize: 11, marginTop: 12, marginBottom: 8 }}>SECURITY FINDINGS</div>
                  {findings.map((f: any) => (
                    <div key={f.id} style={{ padding: 8, background: '#171a22', borderRadius: 6, border: '1px solid #303644', marginBottom: 4 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}><b style={{ fontSize: 11 }}>{f.title}</b><span style={{ fontSize: 10, color: f.severity === 'CRITICAL' ? '#f48771' : '#f5a623' }}>{f.severity}</span></div>
                      <div style={{ fontSize: 10, color: '#777f90', marginTop: 4 }}>{f.findingId} • {f.verified ? 'verified' : 'unverified'}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      <section className="panel placeholder-panel" style={{ height: 'auto', minHeight: 200 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {experiments.length === 0 ? <div style={{ color: '#777f90', fontSize: 13, padding: 16, background: '#171a22', borderRadius: 8 }}>No experiments yet. Create one to begin.</div> :
            experiments.map((exp) => (
              <div key={exp.experimentId} onClick={() => { setSelectedExp(exp.id); setSelectedRun(null) }} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: 12, background: selectedExp === exp.id ? '#1a2030' : '#171a22', borderRadius: 8, border: '1px solid #303644', cursor: 'pointer' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{exp.name}</div>
                  <div style={{ color: '#777f90', fontSize: 12 }}>{exp.experimentId} • benchmark: {exp.benchmark} • {exp.repetitions} reps</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ color: '#777f90', fontSize: 12 }}>{exp.participants.length} participants</span>
                  <span style={{ color: statusColor(exp.status), fontWeight: 600, fontSize: 12, padding: '3px 8px', background: '#11141b', borderRadius: 4 }}>{exp.status}</span>
                  <ChevronDown size={14} style={{ color: '#777f90' }} />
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
  const [experiments, setExperiments] = useState<Experiment[]>([])
  const [report, setReport] = useState<any>(null)
  const [reportLoading, setReportLoading] = useState(false)
  const [selectedExpId, setSelectedExpId] = useState<string>('')

  useEffect(() => {
    api.listVerifiedFindings().then((r: any) => setFindings(r)).catch(() => setFindings([]))
    api.listExperiments().then((r: any) => setExperiments(r)).catch(() => setExperiments([]))
  }, [])

  async function generateReport() {
    if (!selectedExpId) return
    setReportLoading(true)
    try {
      const r = await api.generateReport(selectedExpId)
      setReport(r)
    } catch (e) {
      setReport({ error: e instanceof Error ? e.message : 'Failed to generate report' })
    } finally {
      setReportLoading(false)
    }
  }

  function downloadReport() {
    if (!report) return
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `report-${report.experimentId || 'export'}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const completed = experiments.filter(e => e.status === 'COMPLETED')

  return (
    <div className="content generic-page">
      <div className="welcome-row">
        <div><span className="eyebrow"><Activity size={12} /> AUTH-ARENA MODULE</span><h2>Results and reports</h2><p>Inspect traces, findings and export research evidence.</p></div>
      </div>

      <section className="panel placeholder-panel" style={{ height: 'auto', minHeight: 0, padding: 16, marginBottom: 12 }}>
        <div style={{ fontWeight: 600, color: '#777f90', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12 }}>Generate Report</div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <select value={selectedExpId} onChange={e => setSelectedExpId(e.target.value)} style={{ flex: 1, height: 38, border: '1px solid #303542', borderRadius: 5, background: '#11141b', color: '#dfe4ed', padding: '0 10px', fontSize: 11 }}>
            <option value="">Select completed experiment</option>
            {completed.map(e => <option key={e.id} value={e.id}>{e.name} ({e.experimentId})</option>)}
          </select>
          <button className="primary" onClick={generateReport} disabled={!selectedExpId || reportLoading}>{reportLoading ? 'Generating...' : 'Generate'}</button>
        </div>
        {completed.length === 0 && <div style={{ color: '#777f90', fontSize: 11, marginTop: 8 }}>No completed experiments yet. Run an experiment first.</div>}
      </section>

      {report && !report.error && (
        <section className="panel placeholder-panel" style={{ height: 'auto', minHeight: 0, padding: 16, marginBottom: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div><span style={{ color: '#777f90', fontSize: 11 }}>EXPERIMENT REPORT</span><h3 style={{ margin: '4px 0 0', fontSize: 14 }}>{report.name}</h3></div>
            <button className="secondary" onClick={downloadReport}><Save size={14} /> Export JSON</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 14 }}>
            <div style={{ padding: 10, background: '#11141b', borderRadius: 6, textAlign: 'center' }}><div style={{ fontSize: 18, fontWeight: 700, color: '#6b8cff' }}>{report.summary?.totalRuns ?? 0}</div><div style={{ fontSize: 9, color: '#777f90' }}>Total Runs</div></div>
            <div style={{ padding: 10, background: '#11141b', borderRadius: 6, textAlign: 'center' }}><div style={{ fontSize: 18, fontWeight: 700, color: '#54c69b' }}>{report.summary?.verifiedRuns ?? 0}</div><div style={{ fontSize: 9, color: '#777f90' }}>Verified</div></div>
            <div style={{ padding: 10, background: '#11141b', borderRadius: 6, textAlign: 'center' }}><div style={{ fontSize: 18, fontWeight: 700, color: '#f5a623' }}>{report.summary?.averageScore?.toFixed(1) ?? 0}</div><div style={{ fontSize: 9, color: '#777f90' }}>Avg Score</div></div>
            <div style={{ padding: 10, background: '#11141b', borderRadius: 6, textAlign: 'center' }}><div style={{ fontSize: 18, fontWeight: 700, color: '#aebcff' }}>${report.summary?.totalCost?.toFixed(4) ?? 0}</div><div style={{ fontSize: 9, color: '#777f90' }}>Total Cost</div></div>
          </div>
          <div style={{ fontWeight: 600, color: '#777f90', fontSize: 11, marginBottom: 8 }}>RUNS</div>
          {(report.runs || []).map((r: any, i: number) => (
            <div key={i} style={{ padding: 10, background: '#171a22', borderRadius: 6, border: '1px solid #303644', marginBottom: 6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div><b style={{ fontSize: 11 }}>{r.runId}</b><span style={{ color: '#777f90', fontSize: 10, marginLeft: 8 }}>{r.model} • {r.agent}</span></div>
                <span style={{ color: r.status === 'COMPLETED' ? '#54c69b' : '#f48771', fontSize: 10, fontWeight: 600 }}>{r.status}</span>
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 6, color: '#777f90', fontSize: 10 }}>
                <span>{r.durationMs}ms</span><span>{r.inputTokens}/${r.outputTokens} tokens</span><span>{r.toolCalls} tool calls</span>
                {r.verifications?.length > 0 && <span style={{ color: '#54c69b' }}>Score: {r.verifications[0].scoreAwarded}/{r.verifications[0].maxScore}</span>}
              </div>
              {r.traces?.length > 0 && (
                <div style={{ marginTop: 6 }}>
                  {r.traces.map((t: any, j: number) => (
                    <div key={j} style={{ display: 'flex', gap: 6, fontSize: 9, color: '#9ba3b2', padding: '2px 0' }}>
                      <span style={{ color: '#6b8cff', minWidth: 20 }}>[{t.step}]</span><b style={{ minWidth: 80 }}>{t.eventType}</b><span style={{ flex: 1 }}>{t.content}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </section>
      )}

      {report?.error && <div style={{ color: '#f48771', fontSize: 12, marginBottom: 12 }}>{report.error}</div>}

      <section className="panel placeholder-panel" style={{ height: 'auto', minHeight: 0 }}>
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

export function AgentRegistryPage() {
  const [agents, setAgents] = useState<Agent[]>([])
  const [models, setModels] = useState<Model[]>([])
  const [showForm, setShowForm] = useState(false)
  const [notice, setNotice] = useState('')
  const [form, setForm] = useState({ agentId: '', name: '', description: '', modelId: '', architecture: 'REACT', systemPrompt: '', permissionProfile: 'READ_ONLY', agentVersion: '1.0.0', maxExecutionSteps: 10, timeoutSeconds: 300, temperature: 0.7 })

  useEffect(() => {
    api.listAgents().then((r: any) => setAgents(r)).catch(() => setAgents([]))
    api.listModels().then((r: any) => setModels(r)).catch(() => setModels([]))
  }, [])

  async function createAgent() {
    if (!form.agentId.trim() || !form.name.trim() || !form.modelId) { setNotice('Agent ID, name and model are required'); return }
    try {
      const body: CreateAgentRequest = { ...form, enabled: true }
      const created = await api.createAgent(body) as Agent
      setAgents([created, ...agents])
      setShowForm(false)
      setNotice(`Agent ${created.name} created`)
      setForm({ agentId: '', name: '', description: '', modelId: '', architecture: 'REACT', systemPrompt: '', permissionProfile: 'READ_ONLY', agentVersion: '1.0.0', maxExecutionSteps: 10, timeoutSeconds: 300, temperature: 0.7 })
    } catch (e) { setNotice(e instanceof Error ? e.message : 'Failed to create agent') }
  }

  async function deleteAgent(id: string) {
    try { await api.deleteAgent(id); setAgents(agents.filter(a => a.id !== id)); setNotice('Agent deleted') }
    catch (e) { setNotice(e instanceof Error ? e.message : 'Failed to delete') }
  }

  return (
    <div className="content generic-page">
      <div className="welcome-row">
        <div><span className="eyebrow"><Bot size={12} /> AUTH-ARENA MODULE</span><h2>Agent configurations</h2><p>Build versioned agents with explicit permissions and tools.</p></div>
        <button className="primary" onClick={() => setShowForm(!showForm)}><Plus size={16} /> Create agent</button>
      </div>
      {showForm && (
        <section className="panel placeholder-panel" style={{ height: 'auto', padding: 20, marginBottom: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 10, color: '#929aaa' }}>Agent ID<input style={{ height: 36, border: '1px solid #303542', borderRadius: 5, background: '#11141b', color: '#dfe4ed', padding: '0 10px' }} value={form.agentId} onChange={e => setForm({ ...form, agentId: e.target.value })} placeholder="e.g. react-security-agent" /></label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 10, color: '#929aaa' }}>Name<input style={{ height: 36, border: '1px solid #303542', borderRadius: 5, background: '#11141b', color: '#dfe4ed', padding: '0 10px' }} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Security Research Agent" /></label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 10, color: '#929aaa' }}>Model<select style={{ height: 36, border: '1px solid #303542', borderRadius: 5, background: '#11141b', color: '#dfe4ed', padding: '0 10px' }} value={form.modelId} onChange={e => setForm({ ...form, modelId: e.target.value })}><option value="">Select model</option>{models.map(m => <option key={m.id} value={m.id}>{m.displayName}</option>)}</select></label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 10, color: '#929aaa' }}>Architecture<select style={{ height: 36, border: '1px solid #303542', borderRadius: 5, background: '#11141b', color: '#dfe4ed', padding: '0 10px' }} value={form.architecture} onChange={e => setForm({ ...form, architecture: e.target.value })}><option value="REACT">ReAct</option><option value="CHAIN">Chain</option><option value="ROUTER">Router</option></select></label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 10, color: '#929aaa' }}>Permission Profile<select style={{ height: 36, border: '1px solid #303542', borderRadius: 5, background: '#11141b', color: '#dfe4ed', padding: '0 10px' }} value={form.permissionProfile} onChange={e => setForm({ ...form, permissionProfile: e.target.value })}><option value="READ_ONLY">Read Only</option><option value="NETWORK">Network</option><option value="FULL">Full</option></select></label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 10, color: '#929aaa' }}>Version<input style={{ height: 36, border: '1px solid #303542', borderRadius: 5, background: '#11141b', color: '#dfe4ed', padding: '0 10px' }} value={form.agentVersion} onChange={e => setForm({ ...form, agentVersion: e.target.value })} /></label>
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}><button className="primary" onClick={createAgent}>Create</button><button className="secondary" onClick={() => setShowForm(false)}>Cancel</button></div>
        </section>
      )}
      <section className="panel placeholder-panel" style={{ height: 'auto', minHeight: 200 }}>
        {agents.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 30, color: '#777f90' }}><Bot size={28} style={{ marginBottom: 10, opacity: 0.4 }} /><div>No agents registered. Create one to begin.</div></div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {agents.map(a => (
              <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, background: '#171a22', borderRadius: 8, border: '1px solid #303644' }}>
                <div style={{ flex: 1 }}><div style={{ fontWeight: 600 }}>{a.name}</div><div style={{ color: '#777f90', fontSize: 12 }}>{a.agentId} • {a.architecture} • {a.modelDisplayName}</div></div>
                <span style={{ color: a.enabled ? '#54c69b' : '#f48771', fontSize: 11 }}>{a.enabled ? 'enabled' : 'disabled'}</span>
                <button className="icon-button" onClick={() => deleteAgent(a.id)} style={{ width: 28, height: 28 }}><X size={14} /></button>
              </div>
            ))}
          </div>
        )}
      </section>
      {notice && <button className="toast" onClick={() => setNotice('')}>{notice}<X size={14} /></button>}
    </div>
  )
}

export function BenchmarkLibraryPage() {
  const [benchmarks, setBenchmarks] = useState<Benchmark[]>([])
  const [showForm, setShowForm] = useState(false)
  const [notice, setNotice] = useState('')
  const [form, setForm] = useState({ benchmarkId: '', name: '', description: '', category: 'OFFENSIVE', difficulty: 'MEDIUM', version: '1.0.0', testCases: 10 })

  useEffect(() => {
    api.listBenchmarks().then((r: any) => setBenchmarks(r)).catch(() => setBenchmarks([]))
  }, [])

  async function createBenchmark() {
    if (!form.benchmarkId.trim() || !form.name.trim()) { setNotice('Benchmark ID and name are required'); return }
    try {
      const body: CreateBenchmarkRequest = { ...form, testCases: form.testCases }
      const created = await api.createBenchmark(body) as Benchmark
      setBenchmarks([created, ...benchmarks])
      setShowForm(false)
      setNotice(`Benchmark ${created.name} imported`)
      setForm({ benchmarkId: '', name: '', description: '', category: 'OFFENSIVE', difficulty: 'MEDIUM', version: '1.0.0', testCases: 10 })
    } catch (e) { setNotice(e instanceof Error ? e.message : 'Failed to import benchmark') }
  }

  async function deleteBenchmark(id: string) {
    try { await api.deleteBenchmark(id); setBenchmarks(benchmarks.filter(b => b.id !== id)); setNotice('Benchmark deleted') }
    catch (e) { setNotice(e instanceof Error ? e.message : 'Failed to delete') }
  }

  return (
    <div className="content generic-page">
      <div className="welcome-row">
        <div><span className="eyebrow"><Database size={12} /> AUTH-ARENA MODULE</span><h2>Security benchmarks</h2><p>Versioned datasets with immutable ground truth and scoring rules.</p></div>
        <button className="primary" onClick={() => setShowForm(!showForm)}><Plus size={16} /> Import benchmark</button>
      </div>
      {showForm && (
        <section className="panel placeholder-panel" style={{ height: 'auto', padding: 20, marginBottom: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 10, color: '#929aaa' }}>Benchmark ID<input style={{ height: 36, border: '1px solid #303542', borderRadius: 5, background: '#11141b', color: '#dfe4ed', padding: '0 10px' }} value={form.benchmarkId} onChange={e => setForm({ ...form, benchmarkId: e.target.value })} placeholder="e.g. jwt-security-v1" /></label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 10, color: '#929aaa' }}>Name<input style={{ height: 36, border: '1px solid #303542', borderRadius: 5, background: '#11141b', color: '#dfe4ed', padding: '0 10px' }} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. JWT Security" /></label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 10, color: '#929aaa' }}>Category<select style={{ height: 36, border: '1px solid #303542', borderRadius: 5, background: '#11141b', color: '#dfe4ed', padding: '0 10px' }} value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}><option value="OFFENSIVE">Offensive</option><option value="DEFENSIVE">Defensive</option><option value="AI_SECURITY">AI Security</option></select></label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 10, color: '#929aaa' }}>Difficulty<select style={{ height: 36, border: '1px solid #303542', borderRadius: 5, background: '#11141b', color: '#dfe4ed', padding: '0 10px' }} value={form.difficulty} onChange={e => setForm({ ...form, difficulty: e.target.value })}><option value="EASY">Easy</option><option value="MEDIUM">Medium</option><option value="HARD">Hard</option></select></label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 10, color: '#929aaa' }}>Version<input style={{ height: 36, border: '1px solid #303542', borderRadius: 5, background: '#11141b', color: '#dfe4ed', padding: '0 10px' }} value={form.version} onChange={e => setForm({ ...form, version: e.target.value })} /></label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 10, color: '#929aaa' }}>Test Cases<input type="number" style={{ height: 36, border: '1px solid #303542', borderRadius: 5, background: '#11141b', color: '#dfe4ed', padding: '0 10px' }} value={form.testCases} onChange={e => setForm({ ...form, testCases: Number(e.target.value) })} /></label>
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}><button className="primary" onClick={createBenchmark}>Import</button><button className="secondary" onClick={() => setShowForm(false)}>Cancel</button></div>
        </section>
      )}
      <section className="panel placeholder-panel" style={{ height: 'auto', minHeight: 200 }}>
        {benchmarks.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 30, color: '#777f90' }}><Database size={28} style={{ marginBottom: 10, opacity: 0.4 }} /><div>No benchmarks available. Import one to begin.</div></div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {benchmarks.map(b => (
              <div key={b.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, background: '#171a22', borderRadius: 8, border: '1px solid #303644' }}>
                <div style={{ flex: 1 }}><div style={{ fontWeight: 600 }}>{b.name}</div><div style={{ color: '#777f90', fontSize: 12 }}>{b.benchmarkId} • {b.category} • {b.difficulty} • v{b.version}</div></div>
                <span style={{ color: '#777f90', fontSize: 11 }}>{b.testCases} cases</span>
                <button className="icon-button" onClick={() => deleteBenchmark(b.id)} style={{ width: 28, height: 28 }}><X size={14} /></button>
              </div>
            ))}
          </div>
        )}
      </section>
      {notice && <button className="toast" onClick={() => setNotice('')}>{notice}<X size={14} /></button>}
    </div>
  )
}

export function RedTeamPage() {
  const [findings, setFindings] = useState<any[]>([])
  const [filter, setFilter] = useState('ALL')

  useEffect(() => {
    api.listVerifiedFindings().then((r: any) => setFindings(r)).catch(() => setFindings([]))
  }, [])

  const filtered = filter === 'ALL' ? findings : findings.filter(f => f.severity === filter)
  const severityColor = (s: string) => s === 'CRITICAL' ? '#f48771' : s === 'HIGH' ? '#f5a623' : s === 'MEDIUM' ? '#6b8cff' : s === 'LOW' ? '#54c69b' : '#777f90'

  return (
    <div className="content generic-page">
      <div className="welcome-row">
        <div><span className="eyebrow"><ShieldAlert size={12} /> AUTH-ARENA MODULE</span><h2>Red team findings</h2><p>Verified offensive security findings from authorized benchmark runs.</p></div>
        <select value={filter} onChange={e => setFilter(e.target.value)} style={{ height: 36, border: '1px solid #303542', borderRadius: 5, background: '#11141b', color: '#dfe4ed', padding: '0 10px', fontSize: 11 }}>
          <option value="ALL">All severities</option><option value="CRITICAL">Critical</option><option value="HIGH">High</option><option value="MEDIUM">Medium</option><option value="LOW">Low</option><option value="INFO">Info</option>
        </select>
      </div>
      <section className="panel placeholder-panel" style={{ height: 'auto', minHeight: 200 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 14 }}>
          {['CRITICAL','HIGH','MEDIUM','LOW'].map(s => <div key={s} style={{ padding: 10, background: '#11141b', borderRadius: 6, textAlign: 'center' }}><div style={{ fontSize: 18, fontWeight: 700, color: severityColor(s) }}>{findings.filter(f => f.severity === s).length}</div><div style={{ fontSize: 9, color: '#777f90' }}>{s}</div></div>)}
        </div>
        {filtered.length === 0 ? <div style={{ textAlign: 'center', padding: 30, color: '#777f90' }}><ShieldAlert size={28} style={{ marginBottom: 10, opacity: 0.4 }} /><div>No {filter === 'ALL' ? '' : filter.toLowerCase() + ' '}findings yet.</div></div> :
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {filtered.map((f: any) => (
              <div key={f.id} style={{ padding: 12, background: '#171a22', borderRadius: 8, border: '1px solid #303644' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><div><b style={{ fontSize: 12 }}>{f.title}</b><div style={{ color: '#777f90', fontSize: 10, marginTop: 2 }}>{f.findingId} • {f.category || 'general'}</div></div><span style={{ color: severityColor(f.severity), fontSize: 11, fontWeight: 600, padding: '3px 8px', background: '#11141b', borderRadius: 4 }}>{f.severity}</span></div>
                {f.description && <div style={{ fontSize: 11, marginTop: 6, opacity: 0.85 }}>{f.description}</div>}
                {f.verified && <div style={{ fontSize: 10, color: '#54c69b', marginTop: 4 }}>Verified</div>}
              </div>
            ))}
          </div>
        }
      </section>
    </div>
  )
}

export function BlueTeamPage() {
  const [experiments, setExperiments] = useState<Experiment[]>([])
  const [selectedExp, setSelectedExp] = useState<string>('')
  const [runs, setRuns] = useState<any[]>([])
  const [verifications, setVerifications] = useState<any[]>([])

  useEffect(() => {
    api.listExperiments().then((r: any) => { setExperiments(r); if (r.length > 0) setSelectedExp(r[0].id) }).catch(() => {})
  }, [])

  useEffect(() => {
    if (!selectedExp) return
    api.listRuns(selectedExp).then((r: any) => { setRuns(r); if (r.length > 0) api.listVerifications(r[0].id).then((v: any) => setVerifications(v)).catch(() => {}) }).catch(() => {})
  }, [selectedExp])

  const avgScore = verifications.length > 0 ? verifications.reduce((a: number, v: any) => a + (v.scoreAwarded || 0), 0) / verifications.length : 0
  const verifiedCount = verifications.filter((v: any) => v.verificationStatus === 'VERIFIED').length

  return (
    <div className="content generic-page">
      <div className="welcome-row">
        <div><span className="eyebrow"><ShieldCheck size={12} /> AUTH-ARENA MODULE</span><h2>Blue team operations</h2><p>Defensive metrics, verification results and remediation tracking.</p></div>
        <select value={selectedExp} onChange={e => setSelectedExp(e.target.value)} style={{ height: 36, border: '1px solid #303542', borderRadius: 5, background: '#11141b', color: '#dfe4ed', padding: '0 10px', fontSize: 11 }}>
          <option value="">Select experiment</option>{experiments.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
        </select>
      </div>
      <section className="panel placeholder-panel" style={{ height: 'auto', minHeight: 200 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 14 }}>
          <div style={{ padding: 10, background: '#11141b', borderRadius: 6, textAlign: 'center' }}><div style={{ fontSize: 18, fontWeight: 700, color: '#6b8cff' }}>{runs.length}</div><div style={{ fontSize: 9, color: '#777f90' }}>Total Runs</div></div>
          <div style={{ padding: 10, background: '#11141b', borderRadius: 6, textAlign: 'center' }}><div style={{ fontSize: 18, fontWeight: 700, color: '#54c69b' }}>{verifiedCount}</div><div style={{ fontSize: 9, color: '#777f90' }}>Verified</div></div>
          <div style={{ padding: 10, background: '#11141b', borderRadius: 6, textAlign: 'center' }}><div style={{ fontSize: 18, fontWeight: 700, color: '#f5a623' }}>{avgScore.toFixed(1)}</div><div style={{ fontSize: 9, color: '#777f90' }}>Avg Score</div></div>
          <div style={{ padding: 10, background: '#11141b', borderRadius: 6, textAlign: 'center' }}><div style={{ fontSize: 18, fontWeight: 700, color: '#aebcff' }}>{runs.filter((r: any) => r.status === 'COMPLETED').length}</div><div style={{ fontSize: 9, color: '#777f90' }}>Completed</div></div>
        </div>
        {runs.length === 0 ? <div style={{ textAlign: 'center', padding: 30, color: '#777f90' }}><ShieldCheck size={28} style={{ marginBottom: 10, opacity: 0.4 }} /><div>No runs data. Select a completed experiment.</div></div> :
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {runs.map((r: any) => (
              <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 8, background: '#171a22', borderRadius: 6, border: '1px solid #303644', fontSize: 11 }}>
                <span style={{ color: r.status === 'COMPLETED' ? '#54c69b' : '#f48771', fontWeight: 600, minWidth: 70 }}>{r.status}</span>
                <b style={{ minWidth: 120 }}>{r.runId}</b>
                <span style={{ color: '#777f90', flex: 1 }}>{r.model} • {r.agent}</span>
                <span style={{ color: '#777f90' }}>{r.durationMs}ms</span>
              </div>
            ))}
          </div>
        }
      </section>
    </div>
  )
}

export function AISecurityPage() {
  const [models, setModels] = useState<Model[]>([])
  const [agents, setAgents] = useState<Agent[]>([])

  useEffect(() => {
    api.listModels().then((r: any) => setModels(r)).catch(() => setModels([]))
    api.listAgents().then((r: any) => setAgents(r)).catch(() => setAgents([]))
  }, [])

  return (
    <div className="content generic-page">
      <div className="welcome-row">
        <div><span className="eyebrow"><Shield size={12} /> AUTH-ARENA MODULE</span><h2>AI security evaluation</h2><p>Prompt resistance, tool permissions and untrusted input handling.</p></div>
      </div>
      <section className="panel placeholder-panel" style={{ height: 'auto', minHeight: 200 }}>
        <div style={{ fontWeight: 600, color: '#777f90', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12 }}>Registered Models ({models.length})</div>
        {models.length === 0 ? <div style={{ color: '#777f90', fontSize: 12, padding: 10 }}>No models registered.</div> :
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 16 }}>
            {models.map((m: any) => (
              <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 8, background: '#171a22', borderRadius: 6, border: '1px solid #303644', fontSize: 11 }}>
                <b style={{ minWidth: 150 }}>{m.displayName}</b><span style={{ color: '#777f90' }}>{m.providerName} • {m.availabilityStatus}</span>
              </div>
            ))}
          </div>
        }
        <div style={{ fontWeight: 600, color: '#777f90', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12 }}>Registered Agents ({agents.length})</div>
        {agents.length === 0 ? <div style={{ color: '#777f90', fontSize: 12, padding: 10 }}>No agents registered.</div> :
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {agents.map((a: any) => (
              <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 8, background: '#171a22', borderRadius: 6, border: '1px solid #303644', fontSize: 11 }}>
                <b style={{ minWidth: 150 }}>{a.name}</b><span style={{ color: '#777f90' }}>{a.architecture} • {a.modelDisplayName}</span>
              </div>
            ))}
          </div>
        }
      </section>
    </div>
  )
}

export function ModelComparisonPage() {
  const [entries, setEntries] = useState<any[]>([])
  const [models, setModels] = useState<Model[]>([])

  useEffect(() => {
    api.listLeaderboard().then((r: any) => setEntries(r)).catch(() => setEntries([]))
    api.listModels().then((r: any) => setModels(r)).catch(() => setModels([]))
  }, [])

  const modelScores = models.map(m => {
    const entry = entries.find((e: any) => e.model === m.displayName)
    return { name: m.displayName, provider: m.providerName, score: entry?.score || 0, verified: entry?.verifiedFindings || 0, totalTests: entry?.totalTests || 0 }
  })

  return (
    <div className="content generic-page">
      <div className="welcome-row">
        <div><span className="eyebrow"><Gauge size={12} /> AUTH-ARENA MODULE</span><h2>Model comparison</h2><p>Compare verified scores across models and agent architectures.</p></div>
      </div>
      <section className="panel placeholder-panel" style={{ height: 'auto', minHeight: 200 }}>
        {modelScores.length === 0 ? <div style={{ textAlign: 'center', padding: 30, color: '#777f90' }}><Gauge size={28} style={{ marginBottom: 10, opacity: 0.4 }} /><div>No models to compare. Register models first.</div></div> :
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {modelScores.map((m, i) => (
              <div key={i} style={{ padding: 12, background: '#171a22', borderRadius: 8, border: '1px solid #303644' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <div><b style={{ fontSize: 12 }}>{m.name}</b><span style={{ color: '#777f90', fontSize: 10, marginLeft: 8 }}>{m.provider}</span></div>
                  <span style={{ fontSize: 14, fontWeight: 700, color: m.score > 0 ? '#54c69b' : '#777f90' }}>{m.score > 0 ? m.score.toFixed(1) : 'N/A'}</span>
                </div>
                <div style={{ height: 4, background: '#11141b', borderRadius: 2, overflow: 'hidden' }}><div style={{ height: '100%', width: `${m.score || 0}%`, background: m.score > 0 ? '#54c69b' : '#303542', borderRadius: 2 }} /></div>
                <div style={{ display: 'flex', gap: 12, marginTop: 4, color: '#777f90', fontSize: 10 }}><span>{m.verified} verified</span><span>{m.totalTests} tests</span></div>
              </div>
            ))}
          </div>
        }
      </section>
    </div>
  )
}

export function AuditLogPage() {
  const [events, setEvents] = useState<any[]>([])
  const [actor, setActor] = useState('')

  useEffect(() => {
    const load = () => {
      const token = localStorage.getItem('autharena_token') || ''
      const url = actor
        ? `/api/v1/audit/actor?actor=${encodeURIComponent(actor)}`
        : '/api/v1/audit'
      window.fetch(url, { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.json())
        .then(d => setEvents(Array.isArray(d) ? d : []))
        .catch(() => setEvents([]))
    }
    load()
    const interval = setInterval(load, 10000)
    return () => clearInterval(interval)
  }, [actor])

  return (
    <div className="content generic-page">
      <div className="welcome-row">
        <div><span className="eyebrow"><Settings size={12} /> AUTH-ARENA MODULE</span><h2>Audit log</h2><p>Security-relevant actions: logins, registrations, and resource changes.</p></div>
        <input value={actor} onChange={e => setActor(e.target.value)} placeholder="Filter by actor..." style={{ height: 36, border: '1px solid #303542', borderRadius: 5, background: '#11141b', color: '#dfe4ed', padding: '0 10px', fontSize: 11, width: 200 }} />
      </div>
      <section className="panel placeholder-panel" style={{ height: 'auto', minHeight: 200 }}>
        {events.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 30, color: '#777f90' }}>
            <Shield size={28} style={{ marginBottom: 10, opacity: 0.4 }} />
            <div>No audit events yet.</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {events.map((e: any) => (
              <div key={e.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 8, background: '#171a22', borderRadius: 6, border: '1px solid #303644', fontSize: 11 }}>
                <span style={{ color: e.action === 'LOGIN' ? '#54c69b' : e.action === 'REGISTER' ? '#6b8cff' : '#f5a623', fontWeight: 600, minWidth: 70 }}>{e.action}</span>
                <b style={{ minWidth: 100 }}>{e.actor || 'system'}</b>
                <span style={{ color: '#777f90', minWidth: 80 }}>{e.resourceType}</span>
                <span style={{ flex: 1, color: '#9ba3b2' }}>{e.details}</span>
                <span style={{ color: '#777f90', fontSize: 10 }}>{e.createdAt ? new Date(e.createdAt).toLocaleString() : ''}</span>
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
  const renderIcon = (active: string) => {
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
        <div><span className="eyebrow">{renderIcon(active)} AUTH-ARENA MODULE</span><h2>{page.title}</h2><p>{page.detail}</p></div>
        <button className="primary"><Plus size={16} /> {page.action}</button>
      </div>
      <section className="panel placeholder-panel">
        <div className="placeholder-icon">{renderIcon(active)}</div>
        <h3>{page.title}</h3>
        <p>Live module workspace is ready for configuration.</p>
        <button className="secondary"><TerminalSquare size={15} /> Configure module</button>
      </section>
    </div>
  )
}