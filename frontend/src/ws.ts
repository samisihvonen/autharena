import { Client } from '@stomp/stompjs'
import type { IMessage } from '@stomp/stompjs'

let client: Client | null = null
let connected = false
const listeners: ((msg: any) => void)[] = []

export function connectWebSocket() {
    if (client && connected) return
    client = new Client({
        brokerURL: `ws://${window.location.host}/ws`,
        reconnectDelay: 5000,
        onConnect: () => {
            connected = true
            client?.subscribe('/topic/experiments', (message: IMessage) => {
                try {
                    const data = JSON.parse(message.body)
                    listeners.forEach(fn => fn(data))
                } catch {}
            })
        },
        onDisconnect: () => { connected = false },
    })
    client.activate()
}

export function onExperimentUpdate(fn: (msg: any) => void) {
    listeners.push(fn)
    return () => {
        const idx = listeners.indexOf(fn)
        if (idx >= 0) listeners.splice(idx, 1)
    }
}

export function disconnectWebSocket() {
    client?.deactivate()
    client = null
    connected = false
}