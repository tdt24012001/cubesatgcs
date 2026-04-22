'use client'

import { TelemetryPacket } from '@/lib/telemetry'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { CubeSat3D } from './cubesat-3d'

interface TelemetryChartsProps {
  history: TelemetryPacket[]
  current: TelemetryPacket | null
}

export function TelemetryCharts({ history, current }: TelemetryChartsProps) {
  if (history.length === 0) {
    return (
      <Card className="border-border/50 bg-card/50 backdrop-blur">
        <CardHeader>
          <CardTitle className="text-sm font-medium">No chart data</CardTitle>
        </CardHeader>
      </Card>
    )
  }

  // Prepare data for charts (last 60 points = 1 minute at 1Hz)
  const chartData = history.slice(-60).map((packet, index) => ({
    index,
    altitude: packet.gpsAlt,
    temp: packet.temp,
    voltage: packet.busVoltage,
    current: packet.current,
    pressure: packet.press,
    humidity: packet.humi,
    coRaw: packet.coRaw
  }))

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* CubeSat 3D Orientation - dùng store.current giống IMU Panel */}
      <CubeSat3D
        accX={current?.accX ?? 0}
        accY={current?.accY ?? 0}
        accZ={current?.accZ ?? 0}
        gyroX={current?.gyroX ?? 0}
        gyroY={current?.gyroY ?? 0}
        gyroZ={current?.gyroZ ?? 0}
      />

      {/* Temperature Chart */}
      <Card className="border-border/50 bg-card/50 backdrop-blur">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Temperature (°C)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="index" 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="temp" 
                stroke="#f97316" 
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Power System: Voltage & Current */}
      <Card className="border-border/50 bg-card/50 backdrop-blur">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Power System</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="index" 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <YAxis 
                yAxisId="left"
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                label={{ value: 'V', angle: -90, position: 'insideLeft' }}
              />
              <YAxis 
                yAxisId="right"
                orientation="right"
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                label={{ value: 'mA', angle: 90, position: 'insideRight' }}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
              />
              <Legend />
              <Line 
                yAxisId="left"
                type="monotone" 
                dataKey="voltage" 
                stroke="#eab308" 
                strokeWidth={2}
                dot={false}
                name="Voltage (V)"
              />
              <Line 
                yAxisId="right"
                type="monotone" 
                dataKey="current" 
                stroke="#22c55e" 
                strokeWidth={2}
                dot={false}
                name="Current (mA)"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Environmental: Pressure & Humidity */}
      <Card className="border-border/50 bg-card/50 backdrop-blur">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Environmental</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="index" 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <YAxis 
                yAxisId="left"
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                label={{ value: 'hPa', angle: -90, position: 'insideLeft' }}
              />
              <YAxis 
                yAxisId="right"
                orientation="right"
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                label={{ value: '%', angle: 90, position: 'insideRight' }}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
              />
              <Legend />
              <Line 
                yAxisId="left"
                type="monotone" 
                dataKey="pressure" 
                stroke="#a855f7" 
                strokeWidth={2}
                dot={false}
                name="Pressure (hPa)"
              />
              <Line 
                yAxisId="right"
                type="monotone" 
                dataKey="humidity" 
                stroke="#06b6d4" 
                strokeWidth={2}
                dot={false}
                name="Humidity (%)"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
