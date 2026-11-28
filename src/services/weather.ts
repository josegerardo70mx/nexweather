export interface City {
  id: number
  name: string
  latitude: number
  longitude: number
  country?: string
  admin1?: string
}

export interface WeatherForecast {
  current: {
    temperature_2m: number
    relative_humidity_2m: number
    apparent_temperature: number
    weather_code: number
    wind_speed_10m: number
  }
  daily: {
    time: string[]
    weather_code: number[]
    temperature_2m_max: number[]
    temperature_2m_min: number[]
  }
}

export async function searchCities(
  name: string
): Promise<City[]> {
  const url =
    'https://geocoding-api.open-meteo.com/v1/search' +
    `?name=${encodeURIComponent(name)}` +
    '&count=5&language=en&format=json'

  const response = await fetch(url)

  if (!response.ok) {
    throw new Error('City search failed')
  }

  const data = await response.json()

  return data.results ?? []
}

export async function getWeather(
  latitude: number,
  longitude: number
): Promise<WeatherForecast> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min',
    timezone: 'auto',
    forecast_days: '7'
  })

  const response = await fetch(
    `https://api.open-meteo.com/v1/forecast?${params}`
  )

  if (!response.ok) {
    throw new Error('Weather request failed')
  }

  return await response.json()
}