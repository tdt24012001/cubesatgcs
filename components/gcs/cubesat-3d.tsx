'use client'

import { useEffect, useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Box } from 'lucide-react'

interface CubeSat3DProps {
  accX: number   // accel X (m/s²)
  accY: number   // accel Y
  accZ: number   // accel Z
  gyroX: number  // gyro X (deg/s)
  gyroY: number  // gyro Y
  gyroZ: number  // gyro Z
}

export function CubeSat3D({ accX, accY, accZ, gyroX, gyroY, gyroZ }: CubeSat3DProps) {
  // Tích phân gyro để lấy góc (deg)
  const angleRef = useRef({ x: 0, y: 0, z: 0 })
  const lastTimeRef = useRef<number>(Date.now())
  const rafRef = useRef<number>(0)
  const cubeRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const now = Date.now()
    const dt = (now - lastTimeRef.current) / 1000
    lastTimeRef.current = now

    angleRef.current.x += gyroX * dt
    angleRef.current.y += gyroY * dt
    angleRef.current.z += gyroZ * dt

    const accelPitch = Math.atan2(accY, Math.sqrt(accX * accX + accZ * accZ)) * (180 / Math.PI)
    const accelRoll  = Math.atan2(-accX, accZ) * (180 / Math.PI)

    const alpha = 0.96
    angleRef.current.x = alpha * angleRef.current.x + (1 - alpha) * accelPitch
    angleRef.current.y = alpha * angleRef.current.y + (1 - alpha) * accelRoll

    if (cubeRef.current) {
      const { x, y, z } = angleRef.current
      cubeRef.current.style.transform =
        `rotateX(${x}deg) rotateY(${y}deg) rotateZ(${z}deg)`
    }
  }, [accX, accY, accZ, gyroX, gyroY, gyroZ])

  const faces = [
    { label: '',  transform: 'rotateX(90deg)  translateZ(40px)', bg: 'rgba(56,189,248,0.25)', border: '#38bdf8' },
    { label: '',  transform: 'rotateX(-90deg) translateZ(40px)', bg: 'rgba(56,189,248,0.15)', border: '#38bdf8' },
    { label: '',  transform: 'translateZ(40px)',                  bg: 'rgba(99,102,241,0.25)', border: '#6366f1' },
    { label: '',  transform: 'rotateY(180deg) translateZ(40px)', bg: 'rgba(99,102,241,0.15)', border: '#6366f1' },
    { label: '',  transform: 'rotateY(90deg)  translateZ(40px)', bg: 'rgba(34,197,94,0.20)',  border: '#22c55e' },
    { label: '',  transform: 'rotateY(-90deg) translateZ(40px)', bg: 'rgba(34,197,94,0.12)',  border: '#22c55e' },
  ]

  // Trục XYZ arrows
  const axes = [
    { label: 'X', color: '#ef4444', val: accX.toFixed(1) },
    { label: 'Y', color: '#22c55e', val: accY.toFixed(1) },
    { label: 'Z', color: '#38bdf8', val: accZ.toFixed(1) },
  ]

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Box className="h-4 w-4 text-primary" />
          CubeSat 3D Orientation
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* 3D scene */}
        <div
          className="flex items-center justify-center"
          style={{ height: 200, perspective: '600px' }}
        >
          <div
            ref={cubeRef}
            style={{
              width: 80,
              height: 80,
              position: 'relative',
              transformStyle: 'preserve-3d',
              transform: 'rotateX(20deg) rotateY(30deg)',
              transition: 'transform 0.1s linear',
            }}
          >
            {faces.map((f, i) => (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  width: 80,
                  height: 80,
                  transform: f.transform,
                  background: f.bg,
                  border: `1.5px solid ${f.border}`,
                  backfaceVisibility: 'visible',
                }}
              />
            ))}

            {/* Trục X - đỏ, hướng phải */}
            <div style={{
              position: 'absolute', top: 37, left: 40,
              width: 55, height: 3,
              background: '#ef4444',
              transformStyle: 'preserve-3d',
              transform: 'translateZ(0px)',
            }}>
              <span style={{
                position: 'absolute', right: -14, top: -5,
                color: '#ef4444', fontSize: 10, fontWeight: 700
              }}>X</span>
            </div>

            {/* Trục Y - xanh lá, hướng xuống */}
            <div style={{
              position: 'absolute', top: 40, left: 37,
              width: 3, height: 55,
              background: '#22c55e',
              transformStyle: 'preserve-3d',
              transform: 'translateZ(0px)',
            }}>
              <span style={{
                position: 'absolute', bottom: -14, left: -4,
                color: '#22c55e', fontSize: 10, fontWeight: 700
              }}>Y</span>
            </div>

            {/* Trục Z - xanh dương, hướng ra ngoài */}
            <div style={{
              position: 'absolute', top: 37, left: 37,
              width: 3, height: 3,
              transformStyle: 'preserve-3d',
              transform: 'translateZ(0px)',
            }}>
              <div style={{
                position: 'absolute',
                width: 3, height: 55,
                background: '#38bdf8',
                transform: 'rotateX(90deg)',
                transformOrigin: 'top center',
              }} />
              <span style={{
                position: 'absolute', top: -50, left: 6,
                color: '#38bdf8', fontSize: 10, fontWeight: 700,
                transform: 'translateZ(55px)',
              }}>Z</span>
            </div>
          </div>
        </div>

        {/* Gyro + Accel values */}
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
          <div className="rounded bg-secondary/30 p-2">
            <p className="text-muted-foreground mb-1 font-medium">GYRO (°/s)</p>
            {[['X', gyroX, '#ef4444'], ['Y', gyroY, '#22c55e'], ['Z', gyroZ, '#38bdf8']].map(([l, v, c]) => (
              <div key={l as string} className="flex justify-between">
                <span style={{ color: c as string }} className="font-mono font-bold">{l}</span>
                <span className="font-mono">{(v as number).toFixed(1)}</span>
              </div>
            ))}
          </div>
          <div className="rounded bg-secondary/30 p-2">
            <p className="text-muted-foreground mb-1 font-medium">ACCEL (m/s²)</p>
            {[['X', accX, '#ef4444'], ['Y', accY, '#22c55e'], ['Z', accZ, '#38bdf8']].map(([l, v, c]) => (
              <div key={l as string} className="flex justify-between">
                <span style={{ color: c as string }} className="font-mono font-bold">{l}</span>
                <span className="font-mono">{(v as number).toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Angle readout */}
        <div className="mt-2 flex justify-around text-xs text-muted-foreground">
          <span>Pitch: <span className="text-primary font-mono font-bold">
            {angleRef.current.x.toFixed(1)}°
          </span></span>
          <span>Roll: <span className="text-primary font-mono font-bold">
            {angleRef.current.y.toFixed(1)}°
          </span></span>
          <span>Yaw: <span className="text-primary font-mono font-bold">
            {angleRef.current.z.toFixed(1)}°
          </span></span>
        </div>
      </CardContent>
    </Card>
  )
}
