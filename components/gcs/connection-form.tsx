'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Wifi, WifiOff, Play, Square } from 'lucide-react'

interface ConnectionFormProps {
  isConnected: boolean
  onConnect: (wsUrl: string) => void
  onDisconnect: () => void
  onStartDemo: () => void
  onStopDemo: () => void
  isDemoRunning: boolean
}

export function ConnectionForm({
  isConnected,
  onConnect,
  onDisconnect,
  onStartDemo,
  onStopDemo,
  isDemoRunning
}: ConnectionFormProps) {
  const [wsUrl, setWsUrl] = useState('ws://192.168.4.1:81')

  const handleConnect = () => {
    if (isConnected) {
      onDisconnect()
    } else {
      onConnect(wsUrl)
    }
  }

  return (
    <Card className="border-border/50 bg-card/80 backdrop-blur">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium">ESP32 Connection</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="ws-url" className="text-xs text-muted-foreground">
            WebSocket URL
          </Label>
          <Input
            id="ws-url"
            value={wsUrl}
            onChange={(e) => setWsUrl(e.target.value)}
            placeholder="ws://192.168.4.1:81"
            className="font-mono text-sm bg-secondary/50 border-border/50"
            disabled={isConnected}
          />
        </div>
        
        <div className="flex gap-2">
          <Button
            onClick={handleConnect}
            variant={isConnected ? 'destructive' : 'default'}
            className="flex-1"
            size="sm"
          >
            {isConnected ? (
              <>
                <WifiOff className="mr-2 h-4 w-4" />
                Disconnect
              </>
            ) : (
              <>
                <Wifi className="mr-2 h-4 w-4" />
                Connect
              </>
            )}
          </Button>
        </div>
        
        <div className="border-t border-border/50 pt-4">
          <Label className="text-xs text-muted-foreground">Demo Mode</Label>
          <Button
            onClick={isDemoRunning ? onStopDemo : onStartDemo}
            variant="outline"
            className="mt-2 w-full"
            size="sm"
          >
            {isDemoRunning ? (
              <>
                <Square className="mr-2 h-4 w-4" />
                Stop Demo
              </>
            ) : (
              <>
                <Play className="mr-2 h-4 w-4" />
                Start Demo
              </>
            )}
          </Button>
          <p className="mt-2 text-xs text-muted-foreground">
            Simulates ESP32 telemetry data for testing
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
