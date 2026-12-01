import { useCallback, useEffect, useRef, useState } from 'react'
import { Activity, Bot, CheckCircle2, Clock3, RefreshCw, Wifi, XCircle, WifiOff } from 'lucide-react'
import { api } from './api'
import type { Experiment, ExperimentRun, ExecutionTrace } from './api'
import { Client, type IMessage } from '@stomp/stompjs'
import SockJS from 'sockjs-client'

type RunEventType = 'RUN_CREATED' | 'AGENT_STARTED' | 'TOOL_CALL_STARTED' | 'TOOL_CALL_FINISHED' | 'FINDING_REPORTED' | 'VERIFICATION_FINISHED' | 'RUN_FINISHED'

interface RunEvent {
  type: RunEventType
  runId: string
  experimentId: string
  runDisplayId: string
  model: string
  agent: string
  participantIndex: number
  repetition: number
  payload: Record<string, unknown>
  timestamp: number
}

type RunView = { run: ExperimentRun; experiment: Experiment; traces: ExecutionTrace[] }
const ACTIVE = new Set(['RUNNING', 'IN_PROGRESS', 'PROCESSING'])
const DONE = new Set(['COMPLETED', 'SUCCEEDED', 'SUCCESS'])
const QUEUED = new Set(['QUEUED', 'PENDING', 'CREATED'])
const FAILED = new Set(['FAILED', 'ERROR', 'CANCELLED'])

function normalized(status?: string) { return (status || 'UNKNOWN').toUpperCase() }
function statusText(status?: string) {
  const value = normalized(status)
  if (ACTIVE.has(value)) return 'Työskentelee'
  if (DONE.has(value)) return 'Valmis'
  if (QUEUED.has(value)) return 'Jonossa'
  if (FAILED.has(value)) return 'Epäonnistui'
  return value === 'UNKNOWN' ? 'Ei tietoa' : value
}
function statusClass(status?: string) {
  const value = normalized(status)
  if (ACTIVE.has(value)) return 'agent-status active'
  if (DONE.has(value)) return 'agent-status done'
  if (FAILED.has(value)) return 'agent-status failed'
  if (QUEUED.has(value)) return 'agent-status queued'
  return 'agent-status unknown'
}
function eventName(event: ExecutionTrace) {
  const value = (event.eventType || 'TAPAHTUMA').replace(/[_-]+/g, ' ').toLowerCase()
  return value.charAt(0).toUpperCase() + value.slice(1)
}
function formatTime(value?: number) {
  if (value == null) return 'Aikaleima puuttuu'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Tuntematon aika' : date.toLocaleString('fi-FI')
}

function getWsUrl(): string {
  const protocol = window.location.protocol === 'https:' ? 'https:' : 'http:'
  const host = window.location.host
  // Backend uses SockJS with endpoint "/ws"
  return `${protocol}//${host}/ws`
}

export function AgentActivityPage() {
  const [items, setItems] = useState<RunView[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null)
  const [wsConnected, setWsConnected] = useState(false)

  const refresh = useCallback(async () => {
    try {
      const result = await api.listExperiments() as Experiment[]
      const experiments = Array.isArray(result) ? [...result] : []
      experiments.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      const runGroups = await Promise.all(experiments.slice(0, 8).map(async experiment => {
        try {
          const response = await api.listRuns(experiment.id) as ExperimentRun[]
          return (Array.isArray(response) ? response : []).map(run => ({ run, experiment }))
        } catch { return [] }
      }))
      const latestRuns = runGroups.flat().sort((a, b) =>
        new Date(b.run.startedAt || b.run.finishedAt || b.experiment.createdAt || 0).getTime() -
        new Date(a.run.startedAt || a.run.finishedAt || a.experiment.createdAt || 0).getTime()).slice(0, 15)
      const withTraces = await Promise.all(latestRuns.map(async ({ run, experiment }) => {
        try {
          const response = await api.listTraces(run.id || run.runId) as ExecutionTrace[]
          const traces = Array.isArray(response) ? response : []
          return { run, experiment, traces: [...traces].sort((a, b) => (a.timestampMs || 0) - (b.timestampMs || 0)) }
        } catch { return { run, experiment, traces: [] as ExecutionTrace[] } }
      }))
      setItems(withTraces)
      setUpdatedAt(new Date())
      setError('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Tietojen haku epäonnistui')
    } finally { setLoading(false) }
  }, [])

  const applyRunEvent = useCallback((event: RunEvent) => {
    setItems(prev => {
      const existingIndex = prev.findIndex(item => item.run.id === event.runId || item.run.runId === event.runDisplayId)
      if (existingIndex >= 0) {
        // Update existing run
        const newItems = [...prev]
        const item = { ...newItems[existingIndex] }
        item.run = { ...item.run }
        
        switch (event.type) {
          case 'RUN_CREATED':
            item.run.status = 'RUNNING'
            item.run.startedAt = new Date(event.timestamp).toISOString()
            break
          case 'AGENT_STARTED':
            item.run.status = 'RUNNING'
            break
          case 'TOOL_CALL_STARTED':
            // Could add tool call indicator
            break
          case 'TOOL_CALL_FINISHED':
            // Could add tool call result
            break
          case 'FINDING_REPORTED':
            // Could add finding indicator
            break
          case 'VERIFICATION_FINISHED':
            item.run.status = 'COMPLETED'
            break
          case 'RUN_FINISHED':
            item.run.status = event.payload.status as string || 'COMPLETED'
            item.run.durationMs = event.payload.durationMs as number
            item.run.inputTokens = event.payload.inputTokens as number
            item.run.outputTokens = event.payload.outputTokens as number
            item.run.totalCost = event.payload.totalCost as number
            item.run.toolCalls = event.payload.toolCalls as number
            item.run.errorMessage = event.payload.errorMessage as string
            item.run.finishedAt = new Date(event.timestamp).toISOString()
            break
        }
        newItems[existingIndex] = item
        return newItems
      }
      // If run doesn't exist yet, we'll pick it up on next refresh
      return prev
    })
    setUpdatedAt(new Date())
  }, [])

  const stompClientRef = useRef<Client | null>(null)
  const subscriptionsRef = useRef<string[]>([])

  const connectStomp = useCallback(() => {
    if (stompClientRef.current?.connected) return

    try {
      const wsUrl = getWsUrl()
      const client = new Client({
        webSocketFactory: () => new SockJS(wsUrl),
        reconnectDelay: 3000,
        heartbeatIncoming: 10000,
        heartbeatOutgoing: 10000,
        onConnect: () => {
          setWsConnected(true)
          console.log('STOMP connected')
          // Subscribe to experiment topics for all known experiments
          // We'll subscribe dynamically when we have experiment IDs
        },
        onDisconnect: () => {
          setWsConnected(false)
          subscriptionsRef.current = []
          console.log('STOMP disconnected')
        },
        onWebSocketClose: () => {
          setWsConnected(false)
          subscriptionsRef.current = []
        },
        onStompError: (frame) => {
          console.error('STOMP error:', frame.headers['message'], frame.body)
        },
      })
      client.activate()
      stompClientRef.current = client
    } catch (e) {
      console.error('STOMP connection failed:', e)
    }
  }, [])

  const subscribeToExperiment = useCallback((experimentId: string) => {
    const client = stompClientRef.current
    if (!client?.connected) return
    const subId = `sub-exp-${experimentId}`
    if (subscriptionsRef.current.includes(subId)) return
    const subscription = client.subscribe(`/topic/experiments/${experimentId}`, (msg: IMessage) => {
      try {
        const event = JSON.parse(msg.body) as RunEvent
        if (event.runId && event.type) {
          applyRunEvent(event)
        }
      } catch {
        // Ignore non-JSON messages
      }
    })
    subscriptionsRef.current.push(subId)
    return () => {
      subscription.unsubscribe()
      subscriptionsRef.current = subscriptionsRef.current.filter(s => s !== subId)
    }
  }, [applyRunEvent])

  const subscribeToRun = useCallback((runId: string) => {
    const client = stompClientRef.current
    if (!client?.connected) return
    const subId = `sub-run-${runId}`
    if (subscriptionsRef.current.includes(subId)) return
    const subscription = client.subscribe(`/topic/runs/${runId}`, (msg: IMessage) => {
      try {
        const event = JSON.parse(msg.body) as RunEvent
        if (event.runId && event.type) {
          applyRunEvent(event)
        }
      } catch {
        // Ignore non-JSON messages
      }
    })
    subscriptionsRef.current.push(subId)
    return () => {
      subscription.unsubscribe()
      subscriptionsRef.current = subscriptionsRef.current.filter(s => s !== subId)
    }
  }, [applyRunEvent])

  useEffect(() => {
    connectStomp()
    return () => {
      if (stompClientRef.current) {
        stompClientRef.current.deactivate()
      }
    }
  }, [connectStomp])

  // Subscribe to experiments when we have items
  useEffect(() => {
    const client = stompClientRef.current
    if (!client?.connected) return
    const experimentIds = new Set(items.map(item => item.experiment.id))
    experimentIds.forEach(id => subscribeToExperiment(id))
    items.forEach(item => subscribeToRun(item.run.id))
  }, [items, subscribeToExperiment, subscribeToRun, wsConnected])

  // Fallback polling when WebSocket is not connected
  useEffect(() => {
    let disposed = false
    let timer: number | undefined
    const tick = async () => {
      if (disposed) return
      if (!wsConnected) {
        await refresh()
      }
      if (!disposed) timer = window.setTimeout(tick, 5000)
    }
    void tick()
    return () => { disposed = true; if (timer !== undefined) window.clearTimeout(timer) }
  }, [refresh, wsConnected])

  const running = items.filter(item => ACTIVE.has(normalized(item.run.status))).length
  const waiting = items.filter(item => QUEUED.has(normalized(item.run.status))).length
  const failed = items.filter(item => FAILED.has(normalized(item.run.status))).length

  return <div className="content agent-activity-page">
    <div className="welcome-row">
      <div><span className="eyebrow"><Activity size={12} /> AGENTTIEN SEURANTA</span>
        <h2>Mitä agentit tekevät?</h2>
        <p>Suoritukset ja tapahtumat näytetään reaaliaikaisesti WebSocket-yhteyden kautta.</p></div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <span className={wsConnected ? 'ws-status connected' : 'ws-status disconnected'}>
          {wsConnected ? <Wifi size={14} /> : <WifiOff size={14} />}
          {wsConnected ? 'Yhdistetty' : 'Yhteys katkaistu (pollaus)'}
        </span>
        <button className="secondary" onClick={() => void refresh()} disabled={loading}><RefreshCw size={15} /> Päivitä</button>
      </div>
    </div>
    <section className="agent-summary">
      <article className="agent-summary-card"><span>Aktiiviset suoritukset</span><strong>{running}</strong></article>
      <article className="agent-summary-card"><span>Jonossa</span><strong>{waiting}</strong></article>
      <article className="agent-summary-card"><span>Epäonnistuneet</span><strong>{failed}</strong></article>
    </section>
    <div className="agent-refresh-meta"><span>{updatedAt ? `Päivitetty ${updatedAt.toLocaleTimeString('fi-FI')}` : 'Haetaan tietoja…'}</span><span>{wsConnected ? 'Reaaliaikainen' : 'Päivitys 5 sekunnin välein'}</span></div>
    {error && <div className="agent-error"><XCircle size={16} /> {error}</div>}
    {loading && <div className="panel agent-empty">Haetaan kokeita, suorituksia ja tapahtumia…</div>}
    {!loading && items.length === 0 && <section className="panel agent-empty">
      <Bot size={30} /><h3>Agenttien suorituksia ei vielä ole</h3>
      <p>Kun benchmark luo suorituksia ja tallentaa tapahtumia, ne näkyvät tässä.</p>
      <p className="agent-muted">Kokeen luominen ei yksin tarkoita, että agentti olisi käynnissä.</p>
    </section>}
    <section className="agent-run-list">
      {items.map(({ run, experiment, traces }) => {
        const latest = traces[traces.length - 1]
        return <article className="panel agent-run-card" key={run.id || run.runId}>
          <div className="agent-run-head">
            <div className="agent-run-identity"><div className="agent-avatar"><Bot size={18} /></div><div>
              <h3>{run.agent || 'Nimeämätön agentti'}</h3><p>{experiment.name} · {run.model || 'Malli ei tiedossa'}</p>
            </div></div>
            <span className={statusClass(run.status)}>
              {DONE.has(normalized(run.status)) && <CheckCircle2 size={13} />}
              {ACTIVE.has(normalized(run.status)) && <Activity size={13} />}
              {statusText(run.status)}
            </span>
          </div>
          <div className="agent-run-meta"><span>Koe: {experiment.experimentId || experiment.id}</span>
            <span>Suoritus: {run.runId}</span><span>{run.durationMs != null ? `Kesto ${Math.round(run.durationMs / 1000)} s` : 'Kesto ei tiedossa'}</span></div>
          <div className="agent-current-task"><strong>Viimeisin tallennettu tapahtuma</strong>
            {latest ? <><span>{eventName(latest)}</span><p>{latest.content || latest.toolName || 'Ei tekstikuvausta.'}</p><small>{formatTime(latest.timestampMs)}</small></> :
              <p>Backend ei ole vielä palauttanut tälle suoritukselle tapahtumajälkeä.</p>}
          </div>
          <details className="agent-trace-details"><summary><Clock3 size={14} /> Tapahtumaloki ({traces.length})</summary>
            {!traces.length ? <p className="agent-muted">Ei tallennettuja tapahtumia.</p> :
              <ol className="agent-trace-list">{traces.map((trace, index) => <li key={trace.id || `${trace.stepIndex}-${index}`}>
                <div className="agent-trace-time">{formatTime(trace.timestampMs)}</div><div className="agent-trace-body">
                  <strong>{eventName(trace)}</strong>{trace.toolName && <span className="agent-tool">{trace.toolName}</span>}
                  {trace.content && <p>{trace.content}</p>}{trace.toolOutput && <pre>{trace.toolOutput}</pre>}
                </div></li>)}</ol>}
          </details>
          {run.errorMessage && <div className="agent-error"><XCircle size={14} /> {run.errorMessage}</div>}
        </article>
      })}
    </section>
  </div>
}
