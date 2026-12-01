import { useEffect, useMemo, useState } from 'react'
import { Activity, ArrowRight, Bot, CircleAlert, FlaskConical, Plus, RefreshCw, ShieldCheck } from 'lucide-react'
import { api } from './api'
import type { Experiment, Stats } from './api'

type Props = { onNewExperiment: () => void; navigate: (path: string) => void }

const RUNNING = new Set(['RUNNING', 'IN_PROGRESS', 'PROCESSING'])
const QUEUED = new Set(['QUEUED', 'PENDING', 'CREATED'])
const FAILED = new Set(['FAILED', 'ERROR', 'CANCELLED'])
const COMPLETED = new Set(['COMPLETED', 'SUCCEEDED', 'SUCCESS'])

function statusLabel(status?: string) {
  const value = (status || 'UNKNOWN').toUpperCase()
  if (RUNNING.has(value)) return 'Käynnissä'
  if (QUEUED.has(value)) return 'Jonossa'
  if (COMPLETED.has(value)) return 'Valmis'
  if (FAILED.has(value)) return 'Epäonnistui'
  return value === 'UNKNOWN' ? 'Ei tietoa' : value
}

function statusClass(status?: string) {
  const value = (status || '').toUpperCase()
  if (RUNNING.has(value)) return 'home-status running'
  if (QUEUED.has(value)) return 'home-status queued'
  if (COMPLETED.has(value)) return 'home-status completed'
  if (FAILED.has(value)) return 'home-status failed'
  return 'home-status unknown'
}

export function HomePage({ onNewExperiment, navigate }: Props) {
  const [experiments, setExperiments] = useState<Experiment[]>([])
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null)

  async function refresh() {
    try {
      const [experimentResult, statsResult] = await Promise.all([
        api.listExperiments() as Promise<Experiment[]>,
        api.stats() as Promise<Stats>,
      ])
      setExperiments(Array.isArray(experimentResult) ? experimentResult : [])
      setStats(statsResult || null)
      setError('')
      setUpdatedAt(new Date())
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Tietojen haku epäonnistui')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void refresh()
    const timer = window.setInterval(() => void refresh(), 10000)
    return () => window.clearInterval(timer)
  }, [])

  const counts = useMemo(() => {
    const values = experiments.map(item => (item.status || '').toUpperCase())
    return {
      running: values.filter(value => RUNNING.has(value)).length,
      queued: values.filter(value => QUEUED.has(value)).length,
      failed: values.filter(value => FAILED.has(value)).length,
    }
  }, [experiments])

  const recent = [...experiments].sort((a, b) =>
    new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()).slice(0, 6)

  return <div className="content home-page">
    <div className="welcome-row">
      <div>
        <span className="eyebrow"><Activity size={12} /> AUTH-ARENA / TILANNEKUVA</span>
        <h2>Benchmark-ympäristön tilanne</h2>
        <p>Yksi näkymä kokeisiin, agenttien suorituksiin ja varmennettuihin tuloksiin.</p>
      </div>
      <button className="primary" onClick={onNewExperiment}><Plus size={16} /> Uusi benchmark</button>
    </div>

    {error && <div className="home-error"><CircleAlert size={16} /> Tietojen päivitys epäonnistui: {error}</div>}

    <section className="home-metrics">
      <article className="home-metric"><div className="home-metric-icon"><FlaskConical size={18} /></div><div><span>Kokeita yhteensä</span><strong>{stats?.experiments ?? experiments.length}</strong></div></article>
      <article className="home-metric"><div className="home-metric-icon active"><Activity size={18} /></div><div><span>Käynnissä</span><strong>{stats?.experimentsRunning ?? counts.running}</strong></div></article>
      <article className="home-metric"><div className="home-metric-icon"><Bot size={18} /></div><div><span>Jonossa</span><strong>{counts.queued}</strong></div></article>
      <article className="home-metric"><div className="home-metric-icon verified"><ShieldCheck size={18} /></div><div><span>Varmennetut löydökset</span><strong>{stats?.verifiedFindings ?? '—'}</strong></div></article>
    </section>

    <section className="panel home-experiments">
      <div className="home-section-head">
        <div><h3>Viimeisimmät kokeet</h3><p>Tilatiedot haetaan backendistä, ei simuloidusta demodatasta.</p></div>
        <button className="secondary" onClick={() => navigate('/activity')}><Bot size={15} /> Seuraa agentteja <ArrowRight size={14} /></button>
      </div>
      {loading ? <div className="home-empty">Haetaan kokeita…</div> : recent.length === 0 ?
        <div className="home-empty"><FlaskConical size={26} /><strong>Ei vielä kokeita</strong><span>Luo ensimmäinen benchmark aloittaaksesi.</span></div> :
        <div className="home-experiment-list">{recent.map(experiment => <article className="home-experiment-row" key={experiment.id || experiment.experimentId}>
          <div className="home-experiment-icon"><FlaskConical size={17} /></div>
          <div className="home-experiment-copy"><strong>{experiment.name}</strong><span>{experiment.experimentId || experiment.id} · {experiment.benchmark}</span></div>
          <span className={statusClass(experiment.status)}>{statusLabel(experiment.status)}</span>
          <small>{experiment.createdAt ? new Date(experiment.createdAt).toLocaleString('fi-FI') : 'Aika ei tiedossa'}</small>
        </article>)}</div>}
      <div className="home-footer"><span>{updatedAt ? `Päivitetty ${updatedAt.toLocaleTimeString('fi-FI')}` : 'Odotetaan ensimmäistä päivitystä'} · automaattinen päivitys 10 s välein</span><button className="text-button" onClick={() => void refresh()}><RefreshCw size={13} /> Päivitä</button></div>
    </section>
  </div>
}
