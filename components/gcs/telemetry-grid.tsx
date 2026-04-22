'use client'

import { TelemetryPacket } from '@/lib/telemetry'
import { Card, CardContent } from '@/components/ui/card'
import { 
  Thermometer, 
  Gauge, 
  Zap, 
  MapPin, 
  Satellite,
  Wind,
  Droplets,
  Activity,
  Clock,
  Battery
} from 'lucide-react'

interface TelemetryGridProps {
  data: TelemetryPacket | null
}

export function TelemetryGrid({ data }: TelemetryGridProps) {
  if (!data) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border/50 bg-card/50">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">No telemetry data</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    return `${hours.toString().padStart(2, '0')}:${(minutes % 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`
  }

  const metrics = [
    {
      label: 'System Time',
      value: formatTime(data.timeMs),
      icon: Clock,
      color: 'text-blue-500'
    },
    {
      label: 'Bus Voltage',
      value: `${data.busVoltage.toFixed(2)} V`,
      icon: Zap,
      color: 'text-yellow-500'
    },
    {
      label: 'Current',
      value: `${data.current.toFixed(1)} mA`,
      icon: Battery,
      color: 'text-green-500'
    },
    {
      label: 'Temperature',
      value: `${data.temp.toFixed(2)} °C`,
      icon: Thermometer,
      color: 'text-orange-500'
    },
    {
      label: 'Humidity',
      value: `${data.humi.toFixed(1)} %`,
      icon: Droplets,
      color: 'text-cyan-500'
    },
    {
      label: 'Pressure',
      value: `${data.press.toFixed(2)} hPa`,
      icon: Gauge,
      color: 'text-purple-500'
    },
    {
      label: 'CO Level (Raw)',
      value: `${data.coRaw.toFixed(0)}`,
      icon: Wind,
      color: 'text-red-500'
    },
    {
      label: 'GPS Satellites',
      value: `${data.gpsSats}`,
      icon: Satellite,
      color: 'text-green-500'
    },
    {
      label: 'GPS Latitude',
      value: `${data.gpsLat.toFixed(6)}°`,
      icon: MapPin,
      color: 'text-emerald-500'
    },
    {
      label: 'GPS Longitude',
      value: `${data.gpsLon.toFixed(6)}°`,
      icon: MapPin,
      color: 'text-teal-500'
    },
    {
      label: 'GPS Altitude',
      value: `${data.gpsAlt.toFixed(1)} m`,
      icon: Activity,
      color: 'text-indigo-500'
    }
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {metrics.map((metric) => {
        const Icon = metric.icon
        return (
          <Card key={metric.label} className="border-border/50 bg-card/50 backdrop-blur">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">{metric.label}</p>
                  <p className="text-lg font-bold font-mono">{metric.value}</p>
                </div>
                <Icon className={`h-8 w-8 ${metric.color} opacity-80`} />
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
