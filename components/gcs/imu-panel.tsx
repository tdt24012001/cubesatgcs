'use client'

import { TelemetryPacket } from '@/lib/telemetry'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Activity } from 'lucide-react'

interface IMUPanelProps {
  data: TelemetryPacket | null
}

export function IMUPanel({ data }: IMUPanelProps) {
  if (!data) {
    return (
      <Card className="border-border/50 bg-card/80 backdrop-blur">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Activity className="h-4 w-4" />
            IMU Data
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-xs text-muted-foreground">No IMU data</p>
        </CardContent>
      </Card>
    )
  }

  const imuData = [
    { label: 'Accel X', value: data.accX.toFixed(3), unit: 'm/s²', color: 'text-red-400' },
    { label: 'Accel Y', value: data.accY.toFixed(3), unit: 'm/s²', color: 'text-green-400' },
    { label: 'Accel Z', value: data.accZ.toFixed(3), unit: 'm/s²', color: 'text-blue-400' },
    { label: 'Gyro X', value: data.gyroX.toFixed(3), unit: '°/s', color: 'text-orange-400' },
    { label: 'Gyro Y', value: data.gyroY.toFixed(3), unit: '°/s', color: 'text-purple-400' },
    { label: 'Gyro Z', value: data.gyroZ.toFixed(3), unit: '°/s', color: 'text-cyan-400' }
  ]

  return (
    <Card className="border-border/50 bg-card/80 backdrop-blur">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Activity className="h-4 w-4" />
          IMU Data (MPU6050)
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {imuData.map((item) => (
          <div key={item.label} className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">{item.label}</span>
            <span className={`font-mono text-sm font-medium ${item.color}`}>
              {item.value} <span className="text-xs text-muted-foreground">{item.unit}</span>
            </span>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
