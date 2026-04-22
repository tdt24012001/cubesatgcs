'use client'

import { TelemetryPacket } from '@/lib/telemetry'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Terminal } from 'lucide-react'

interface PacketLogProps {
  history: TelemetryPacket[]
}

export function PacketLog({ history }: PacketLogProps) {
  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    return `${hours.toString().padStart(2, '0')}:${(minutes % 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`
  }

  return (
    <Card className="border-border/50 bg-card/80 backdrop-blur">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm font-medium">
          <Terminal className="h-4 w-4 text-primary" />
          Packet Log
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[200px] rounded-md bg-secondary/30 p-2">
          <div className="space-y-1 font-mono text-xs">
            {history.length === 0 ? (
              <div className="text-muted-foreground">Waiting for packets...</div>
            ) : (
              history.slice(0, 20).map((packet, index) => (
                <div key={index} className="flex gap-2 text-muted-foreground">
                  <span className="text-primary">[{formatTime(packet.timeMs)}]</span>
                  <span>
                    ALT:{packet.gpsAlt.toFixed(0)}m
                  </span>
                  <span>
                    T:{packet.temp.toFixed(1)}°C
                  </span>
                  <span>
                    V:{packet.busVoltage.toFixed(1)}V
                  </span>
                  <span>
                    I:{packet.current.toFixed(0)}mA
                  </span>
                  <span className="text-accent">
                    SAT:{packet.gpsSats}
                  </span>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
