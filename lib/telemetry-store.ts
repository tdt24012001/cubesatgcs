import { TelemetryPacket, ConnectionStatus } from './telemetry'

const MAX_HISTORY = 100

export interface TelemetryStore {
  current: TelemetryPacket | null
  history: TelemetryPacket[]
  connection: ConnectionStatus
}

export const initialStore: TelemetryStore = {
  current: null,
  history: [],
  connection: {
    isConnected: false,
    lastPacketTime: null,
    packetsReceived: 0,
    connectionType: 'none'
  }
}

export function addPacket(store: TelemetryStore, packet: TelemetryPacket): TelemetryStore {
  const history = [packet, ...store.history].slice(0, MAX_HISTORY)
  
  return {
    current: packet,
    history,
    connection: {
      ...store.connection,
      lastPacketTime: packet.timestamp,
      packetsReceived: store.connection.packetsReceived + 1
    }
  }
}

export function setConnected(store: TelemetryStore, connected: boolean, type: ConnectionStatus['connectionType'] = 'websocket', ip?: string): TelemetryStore {
  return {
    ...store,
    connection: {
      ...store.connection,
      isConnected: connected,
      connectionType: connected ? type : 'none',
      ipAddress: ip
    }
  }
}
