// CubeSat Telemetry Packet Structure
// Format: TIME_MS,BUS_V,CURRENT,TEMP,HUMI,PRESS,AX,AY,AZ,GX,GY,GZ,CO_RAW,LAT,LON,ALT,SATS
export interface TelemetryPacket {
  // Time
  timeMs: number         // milliseconds since boot
  
  // Power System (INA219)
  busVoltage: number     // Bus voltage (V)
  current: number        // Current (mA)
  
  // Environmental Sensors
  temp: number           // Temperature °C (AHT20)
  humi: number           // Humidity % (AHT20)
  press: number          // Pressure hPa (BMP280)
  
  // IMU (MPU6050)
  accX: number           // Accelerometer X (m/s²)
  accY: number           // Accelerometer Y (m/s²)
  accZ: number           // Accelerometer Z (m/s²)
  gyroX: number          // Gyroscope X (°/s)
  gyroY: number          // Gyroscope Y (°/s)
  gyroZ: number          // Gyroscope Z (°/s)
  
  // Gas Sensor
  coRaw: number          // CO sensor raw value (MQ7)
  
  // GPS (NEO-6M)
  gpsLat: number         // Latitude (decimal degrees)
  gpsLon: number         // Longitude (decimal degrees)
  gpsAlt: number         // Altitude (meters)
  gpsSats: number        // Number of satellites
  
  // Metadata
  timestamp: number      // local receive timestamp
}

export interface ConnectionStatus {
  isConnected: boolean
  lastPacketTime: number | null
  packetsReceived: number
  connectionType: 'websocket' | 'serial' | 'none'
  ipAddress?: string
}

// Parse raw telemetry string from ESP32
// Expected format: TIME_MS,BUS_V,CURRENT,TEMP,HUMI,PRESS,AX,AY,AZ,GX,GY,GZ,CO_RAW,LAT,LON,ALT,SATS
export function parseTelemetryPacket(raw: string): TelemetryPacket | null {
  try {
    // Handle both JSON and CSV formats
    if (raw.startsWith('{')) {
      // JSON format from ESP32
      const data = JSON.parse(raw)
      if (data.type === 'TELEMETRY') {
        return {
          timeMs: data.uptime || 0,
          busVoltage: data.voltage || 0,
          current: data.current || 0,
          temp: data.temp || 0,
          humi: data.humi || 0,
          press: data.pressure || 0,
          accX: data.accelX || 0,
          accY: data.accelY || 0,
          accZ: data.accelZ || 0,
          gyroX: data.gyroX || 0,
          gyroY: data.gyroY || 0,
          gyroZ: data.gyroZ || 0,
          coRaw: data.co || 0,
          gpsLat: data.gpsLat || 0,
          gpsLon: data.gpsLon || 0,
          gpsAlt: data.gpsAlt || 0,
          gpsSats: data.gpsSats || 0,
          timestamp: Date.now()
        }
      }
      return null
    }
    
    // CSV format: TIME_MS,BUS_V,CURRENT,TEMP,HUMI,PRESS,AX,AY,AZ,GX,GY,GZ,CO_RAW,LAT,LON,ALT,SATS
    const parts = raw.split(',')
    if (parts.length < 17) return null
    
    return {
      timeMs: parseFloat(parts[0]),
      busVoltage: parseFloat(parts[1]),
      current: parseFloat(parts[2]),
      temp: parseFloat(parts[3]),
      humi: parseFloat(parts[4]),
      press: parseFloat(parts[5]),
      accX: parseFloat(parts[6]),
      accY: parseFloat(parts[7]),
      accZ: parseFloat(parts[8]),
      gyroX: parseFloat(parts[9]),
      gyroY: parseFloat(parts[10]),
      gyroZ: parseFloat(parts[11]),
      coRaw: parseFloat(parts[12]),
      gpsLat: parseFloat(parts[13]),
      gpsLon: parseFloat(parts[14]),
      gpsAlt: parseFloat(parts[15]),
      gpsSats: parseInt(parts[16]),
      timestamp: Date.now()
    }
  } catch (error) {
    console.error('Parse error:', error)
    return null
  }
}

// Generate mock telemetry for testing
export function generateMockTelemetry(timeMs: number): TelemetryPacket {
  return {
    timeMs,
    busVoltage: 3.7 + Math.random() * 0.3 - 0.15, // 3.55-3.85V (Li-ion)
    current: 150 + Math.random() * 50 - 25, // 125-175mA
    temp: 22 + Math.random() * 6 - 3, // 19-25°C
    humi: 55 + Math.random() * 20 - 10, // 45-65%
    press: 1013.25 + Math.random() * 10 - 5, // ~1013 hPa
    accX: Math.random() * 0.4 - 0.2, // -0.2 to 0.2 m/s²
    accY: Math.random() * 0.4 - 0.2,
    accZ: 9.8 + Math.random() * 0.2 - 0.1, // ~9.8 m/s²
    gyroX: Math.random() * 4 - 2, // -2 to 2 °/s
    gyroY: Math.random() * 4 - 2,
    gyroZ: Math.random() * 4 - 2,
    coRaw: Math.floor(Math.random() * 200 + 300), // 300-500 raw ADC
    gpsLat: 21.0285 + Math.random() * 0.001 - 0.0005, // Hanoi area
    gpsLon: 105.8542 + Math.random() * 0.001 - 0.0005,
    gpsAlt: 15 + Math.random() * 10 - 5, // 10-20m altitude
    gpsSats: Math.floor(6 + Math.random() * 6), // 6-11 satellites
    timestamp: Date.now()
  }
}
