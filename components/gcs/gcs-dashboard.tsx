'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import { 
  TelemetryPacket, 
  parseTelemetryPacket, 
  generateMockTelemetry 
} from '@/lib/telemetry'
import { 
  TelemetryStore, 
  initialStore, 
  addPacket, 
  setConnected 
} from '@/lib/telemetry-store'
import { StatusPanel } from './status-panel'
import { TelemetryGrid } from './telemetry-grid'
import { IMUPanel } from './imu-panel'
import { TelemetryCharts } from './telemetry-charts'
import { PacketLog } from './packet-log'
import { ConnectionForm } from './connection-form'
import { ServoControl } from './servo-control'
import { Satellite } from 'lucide-react'

export function GCSDashboard() {
  const [store, setStore] = useState<TelemetryStore>(initialStore)
  const [isDemoRunning, setIsDemoRunning] = useState(false)
  const wsRef = useRef<WebSocket | null>(null)
  const demoIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const timeRef = useRef(0)

  // Force UI update for "time since last packet"
  const [, setTick] = useState(0)
  useEffect(() => {
    const interval = setInterval(() => setTick(t => t + 1), 1000)
    return () => clearInterval(interval)
  }, [])

  const handlePacket = useCallback((packet: TelemetryPacket) => {
    setStore(prev => addPacket(prev, packet))
  }, [])

  const handleConnect = useCallback((wsUrl: string) => {
    try {
      const ws = new WebSocket(wsUrl)
      
      ws.onopen = () => {
        setStore(prev => setConnected(prev, true, 'websocket', wsUrl))
      }
      
      ws.onmessage = (event) => {
        const packet = parseTelemetryPacket(event.data)
        if (packet) {
          handlePacket(packet)
        }
      }
      
      ws.onclose = () => {
        setStore(prev => setConnected(prev, false, 'none'))
        wsRef.current = null
      }
      
      ws.onerror = () => {
        setStore(prev => setConnected(prev, false, 'none'))
        wsRef.current = null
      }
      
      wsRef.current = ws
    } catch {
      setStore(prev => setConnected(prev, false, 'none'))
    }
  }, [handlePacket])

  const handleDisconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close()
      wsRef.current = null
    }
    setStore(prev => setConnected(prev, false, 'none'))
  }, [])

  const handleStartDemo = useCallback(() => {
    setIsDemoRunning(true)
    setStore(prev => setConnected(prev, true, 'websocket', 'DEMO MODE'))
    
    demoIntervalRef.current = setInterval(() => {
      timeRef.current += 1000
      const mockPacket = generateMockTelemetry(timeRef.current)
      handlePacket(mockPacket)
    }, 1000)
  }, [handlePacket])

  const handleStopDemo = useCallback(() => {
    setIsDemoRunning(false)
    if (demoIntervalRef.current) {
      clearInterval(demoIntervalRef.current)
      demoIntervalRef.current = null
    }
    timeRef.current = 0
    setStore(prev => setConnected(prev, false, 'none'))
  }, [])

  const handleSendCommand = useCallback((command: string) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(command)
    }
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (wsRef.current) wsRef.current.close()
      if (demoIntervalRef.current) clearInterval(demoIntervalRef.current)
    }
  }, [])

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur sticky top-0 z-10">
        <div className="mx-auto max-w-7xl px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Satellite className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">CubeSat GCS</h1>
                <p className="text-xs text-muted-foreground">Ground Control Station</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className={`h-2 w-2 rounded-full ${store.connection.isConnected ? 'bg-accent animate-pulse' : 'bg-destructive'}`} />
              <span className="text-sm text-muted-foreground">
                {store.connection.isConnected ? 'ONLINE' : 'OFFLINE'}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6">
        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          {/* Sidebar */}
          <div className="space-y-4">
            <ConnectionForm
              isConnected={store.connection.isConnected}
              onConnect={handleConnect}
              onDisconnect={handleDisconnect}
              onStartDemo={handleStartDemo}
              onStopDemo={handleStopDemo}
              isDemoRunning={isDemoRunning}
            />
            <StatusPanel connection={store.connection} />
            <ServoControl
              isConnected={store.connection.isConnected}
              onSendCommand={handleSendCommand}
            />
            <IMUPanel data={store.current} />
          </div>

          {/* Main Dashboard */}
          <div className="space-y-6">
            {/* System Info */}
            {store.current && (
              <div className="flex items-center gap-4 rounded-lg bg-secondary/30 px-4 py-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">UPTIME:</span>
                  <span className="font-mono text-sm font-bold text-primary">
                    {Math.floor(store.current.timeMs / 1000)}s
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">PACKETS:</span>
                  <span className="font-mono text-sm font-bold text-foreground">
                    {store.connection.packetsReceived}
                  </span>
                </div>
              </div>
            )}

            {/* Telemetry Values */}
            <section>
              <h2 className="mb-3 text-sm font-medium text-muted-foreground uppercase tracking-wider">
                Telemetry Data
              </h2>
              <TelemetryGrid data={store.current} />
            </section>

            {/* Charts */}
            <section>
              <h2 className="mb-3 text-sm font-medium text-muted-foreground uppercase tracking-wider">
                Real-time Charts
              </h2>
              <TelemetryCharts history={store.history} current={store.current} />
            </section>

            {/* Packet Log */}
            <section>
              <PacketLog history={store.history} />
            </section>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 bg-card/30">
        <div className="mx-auto max-w-7xl px-4 py-4">
          <p className="text-center text-xs text-muted-foreground">
            CubeSat Ground Control Station - STM32 + NRF24L01 + ESP32 Telemetry System
          </p>
        </div>
      </footer>
    </div>
  )
}
