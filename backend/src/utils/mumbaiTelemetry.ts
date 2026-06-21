import logger from './logger';

export interface MumbaiTelemetryData {
  aqi: number;
  pm25: number;
  pm10: number;
  temperature: number;
  humidity: number;
  windSpeed: number;
  status: 'HEALTHY' | 'WARNING' | 'CRITICAL';
  lastUpdated: string;
}

let cachedData: MumbaiTelemetryData | null = null;
let cacheTimestamp = 0;
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes cache TTL

export async function getMumbaiTelemetry(): Promise<MumbaiTelemetryData> {
  const now = Date.now();

  if (cachedData && now - cacheTimestamp < CACHE_TTL) {
    return cachedData;
  }

  try {
    const aqiUrl = 'https://air-quality-api.open-meteo.com/v1/air-quality?latitude=19.0760&longitude=72.8777&current=pm2_5,pm10,us_aqi';
    const weatherUrl = 'https://api.open-meteo.com/v1/forecast?latitude=19.0760&longitude=72.8777&current=temperature_2m,relative_humidity_2m,wind_speed_10m';

    const [aqiRes, weatherRes] = await Promise.all([
      fetch(aqiUrl),
      fetch(weatherUrl)
    ]);

    if (!aqiRes.ok || !weatherRes.ok) {
      throw new Error('Failed to query external telemetry streams.');
    }

    const aqiJson = (await aqiRes.json()) as any;
    const weatherJson = (await weatherRes.json()) as any;

    const aqi = aqiJson.current?.us_aqi ?? 75;
    const pm25 = aqiJson.current?.pm2_5 ?? 22.0;
    const pm10 = aqiJson.current?.pm10 ?? 45.0;

    const temperature = weatherJson.current?.temperature_2m ?? 30.5;
    const humidity = weatherJson.current?.relative_humidity_2m ?? 70;
    const windSpeed = weatherJson.current?.wind_speed_10m ?? 12.0;

    // Determine environmental health status based on AQI
    let status: 'HEALTHY' | 'WARNING' | 'CRITICAL' = 'HEALTHY';
    if (aqi > 150) {
      status = 'CRITICAL';
    } else if (aqi > 100) {
      status = 'WARNING';
    }

    cachedData = {
      aqi,
      pm25,
      pm10,
      temperature,
      humidity,
      windSpeed,
      status,
      lastUpdated: new Date().toISOString()
    };
    cacheTimestamp = now;

    return cachedData;
  } catch (error) {
    logger.error({ err: error }, 'Failed to fetch live Mumbai telemetry');
    
    // Return stale cache if available, else nominal fallback data
    if (cachedData) {
      return cachedData;
    }

    return {
      aqi: 72,
      pm25: 21.5,
      pm10: 44.0,
      temperature: 31.0,
      humidity: 68,
      windSpeed: 14.0,
      status: 'HEALTHY',
      lastUpdated: new Date().toISOString()
    };
  }
}
