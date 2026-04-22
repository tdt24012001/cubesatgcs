'use client'

import { ConnectionStatus } from '@/lib/telemetry'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Wifi, WifiOff, Radio, Clock } from 'lucide-react'

interface StatusPanelProps {
  connection: ConnectionStatus
}

export function StatusPanel({ connection }: StatusPanelProps) {
  const timeSinceLastPacket = connection.lastPacketTime
    ? Math.floor((Date.now() - connection.lastPacketTime) / 1000)
    : null

  return (
    <Card className="border-border/50 bg-card/80 backdrop-blur">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm font-medium">
          <Radio className="h-4 w-4 text-primary" />
          Connection Status
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground text-sm">Status</span>
          <div className="flex items-center gap-2">
            {connection.isConnected ? (
              <>
                <Wifi className="h-4 w-4 text-accent" />
                <span className="text-accent text-sm font-medium">Connected</span>
              </>
            ) : (
              <>
                <WifiOff className="h-4 w-4 text-destructive" />
                <span className="text-destructive text-sm font-medium">Disconnected</span>
              </>
            )}
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground text-sm">Type</span>
          <span className="text-foreground text-sm font-mono uppercase">
            {connection.connectionType}
          </span>
        </div>
        
        {connection.ipAddress && (
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground text-sm">IP Address</span>
            <span className="text-foreground text-sm font-mono">
              {connection.ipAddress}
            </span>
          </div>
        )}
        
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground text-sm">Packets</span>
          <span className="text-foreground text-sm font-mono">
            {connection.packetsReceived.toLocaleString()}
          </span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground text-sm">Last Packet</span>
          <div className="flex items-center gap-1 text-sm">
            <Clock className="h-3 w-3 text-muted-foreground" />
            <span className="font-mono text-foreground">
              {timeSinceLastPacket !== null ? `${timeSinceLastPacket}s ago` : '--'}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
