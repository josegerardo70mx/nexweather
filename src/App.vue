

<script setup lang="ts">
import { ref, computed } from 'vue'
import { searchCities, getWeather } from './services/weather'
import type { City, WeatherForecast } from './services/weather'

const language = ref<'en' | 'es'>('en')

const translations = {
  en: {
    eyebrow: 'YOUR GLOBAL WEATHER COMPANION',
    title: 'Explore the weather.',
    subtitle: 'Anywhere.',
    description: 'Discover current conditions and forecasts around the world.',
    placeholder: 'Search for a city...',
    search: 'Search',
    loading: 'Loading...',
    selectCity: 'Select a city',
    welcome: 'Welcome to NexWeather',
    welcomeText: 'Your next destination starts here.',
    feelsLike: 'Feels like',
    humidity: 'Humidity',
    wind: 'Wind',
    forecast: '7-Day Forecast',
    today: 'Today',
    noCities: 'No cities found. Please try again.',
    searchError: 'Unable to search cities. Please try again.',
    weatherError: 'Unable to load weather data. Please try again.'
  },
  es: {
    eyebrow: 'TU COMPAÑERO METEOROLÓGICO GLOBAL',
    title: 'Explora el clima.',
    subtitle: 'En cualquier lugar.',
    description: 'Descubre las condiciones actuales y los pronósticos de todo el mundo.',
    placeholder: 'Busca una ciudad...',
    search: 'Buscar',
    loading: 'Cargando...',
    selectCity: 'Selecciona una ciudad',
    welcome: 'Bienvenido a NexWeather',
    welcomeText: 'Tu próximo destino comienza aquí.',
    feelsLike: 'Sensación térmica',
    humidity: 'Humedad',
    wind: 'Viento',
    forecast: 'Pronóstico de 7 días',
    today: 'Hoy',
    noCities: 'No se encontraron ciudades.',
    searchError: 'No fue posible buscar ciudades.',
    weatherError: 'No fue posible cargar los datos meteorológicos.'
  }
}

const t = computed(() => translations[language.value])

function toggleLanguage() {
  language.value = language.value === 'en' ? 'es' : 'en'
}const city = ref('')
const cities = ref<City[]>([])
const selectedCity = ref<City | null>(null)
const weather = ref<WeatherForecast | null>(null)
const loading = ref(false)
const error = ref('')

async function handleSearch() {
  const query = city.value.trim()

  if (!query || loading.value) return

  loading.value = true
  error.value = ''
  cities.value = []
  weather.value = null
  selectedCity.value = null

  try {
    cities.value = await searchCities(query)

    if (cities.value.length === 0) {
      error.value = 'No cities found. Please try again.'
    }
  } catch {
    error.value = 'Unable to search cities. Please try again.'
  } finally {
    loading.value = false
  }
}

async function selectCity(location: City) {
  if (loading.value) return

  loading.value = true
  error.value = ''
  cities.value = []
  weather.value = null
  selectedCity.value = location
  city.value = location.name

  try {
    weather.value = await getWeather(
      location.latitude,
      location.longitude
    )
  } catch {
    error.value = 'Unable to load weather data. Please try again.'
  } finally {
    loading.value = false
  }
}

function weatherIcon(code: number): string {
  if (code === 0) return '☀️'
  if (code <= 2) return '⛅'
  if (code === 3) return '☁️'
  if (code <= 48) return '🌫️'
  if (code <= 67) return '🌧️'
  if (code <= 77) return '❄️'
  if (code <= 82) return '🌦️'
  if (code <= 86) return '🌨️'
  return '⛈️'
}

function formatDay(date: string): string {
  return new Date(`${date}T12:00:00`).toLocaleDateString(
    language.value === 'es' ? 'es-MX' : 'en-US',
    { weekday: 'short' }
  )
}
</script>

<template>
  <main class="weather-app">
    <header class="header">
      <div class="brand">
        <span class="logo">☀️</span>
        <h1>NexWeather</h1>
      </div>
      <button
  class="language"
  type="button"
  @click="toggleLanguage"
  aria-label="Change language / Cambiar idioma"
>
  {{ language.toUpperCase() }}
</button>
    </header>

    <section class="hero">
      <span class="eyebrow">{{ t.eyebrow }}</span>
      <h2>{{ t.title }}<br />{{ t.subtitle }}</h2>
      <p>{{ t.description }}</p>

      <form class="search" @submit.prevent="handleSearch">
        <input
          v-model="city"
          id="city-search"
          name="city"
          type="search"
          :placeholder="t.placeholder"
          :aria-label="language === 'es' ? 'Nombre de la ciudad' : 'City name'"
        />
          <button type="submit" :disabled="loading">
  {{ loading ? t.loading : t.search }}
</button>
      </form>
    </section>

    <section v-if="error" class="welcome-card">
  <p>{{ error }}</p>
</section>

<section v-if="cities.length" class="welcome-card">
  <h2>{{ t.selectCity }}</h2>

  <button
    v-for="location in cities"
    :key="location.id"
    class="city-result"
    @click="selectCity(location)"
  >
    <strong>{{ location.name }}</strong>
    <span>
      {{ location.admin1 }} · {{ location.country }}
    </span>
  </button>
</section>
<section v-if="weather && selectedCity" class="welcome-card">
  <h2>{{ selectedCity.name }}</h2>
  <p>{{ selectedCity.admin1 }} · {{ selectedCity.country }}</p>

  <div class="weather-icon">
    {{ weatherIcon(weather.current.weather_code) }}
  </div>

  <div class="temperature">
    {{ Math.round(weather.current.temperature_2m) }}°C
  </div>

  <div class="weather-details">
    <div>
      <span>🌡️ {{ t.feelsLike }}</span>
      <strong>{{ weather.current.apparent_temperature }}°C</strong>
    </div>

    <div>
      <span>💧 {{ t.humidity }}</span>
      <strong>{{ weather.current.relative_humidity_2m }}%</strong>
    </div>

    <div>
      <span>💨 {{ t.wind }}</span>
      <strong>{{ weather.current.wind_speed_10m }} km/h</strong>
    </div>
  </div>
</section>

<section v-if="!weather && !cities.length && !loading && !error" class="welcome-card">
  <span class="weather-icon">⛅</span>
  <h2>{{ t.welcome }}</h2>
  <p>{{ t.welcomeText }}</p>
</section>
<section v-if="weather" class="welcome-card forecast-card">
  <h2>{{ t.forecast }}</h2>

  <div class="forecast-grid">
    <div
      v-for="(day, index) in weather.daily.time"
      :key="day"
      class="forecast-day"
    >
      <strong>{{ index === 0 ? t.today : formatDay(day) }}</strong>

      <span class="forecast-icon">
        {{ weatherIcon(weather.daily.weather_code[index] ?? 0) }}
      </span>

      <span class="temp-max">
        {{ Math.round(weather.daily.temperature_2m_max[index] ?? 0) }}°
      </span>

      <span class="temp-min">
        {{ Math.round(weather.daily.temperature_2m_min[index] ?? 0) }}°
      </span>
    </div>
  </div>
</section>
    <footer>
      <p>Built with Vue 3 & TypeScript</p>
      <p>NexWeather © {{ new Date().getFullYear() }}</p>
    </footer>
  </main>
</template>

<style>
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-width: 320px;
  font-family: Inter, system-ui, sans-serif;
  background: #0f172a;
  color: #f8fafc;
}

#app {
  width: 100%;
  max-width: none;
  padding: 0;
  display: block;
}

.weather-app {
  min-height: 100vh;
  width: 100%;
  padding: 32px 6%;
  background: radial-gradient(
    ellipse at top right,
    #1e3a5f,
    #0f172a 65%
  );
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.brand h1 {
  font-size: 24px;
  font-weight: 700;
}

.logo {
  font-size: 32px;
}

.language {
  border: 1px solid #475569;
  border-radius: 8px;
  padding: 8px 14px;
}

.hero {
  max-width: 800px;
  margin: 80px auto 40px;
  text-align: center;
}

.eyebrow {
  color: #7dd3fc;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 3px;
}

.hero h2 {
  font-size: clamp(36px, 6vw, 64px);
  line-height: 1.1;
  margin: 24px 0;
  font-weight: 700;
}

.hero p,
.welcome-card p {
  color: #94a3b8;
}

.search {
  display: flex;
  gap: 12px;
  max-width: 560px;
  margin: 32px auto;
}

.search input {
  flex: 1;
  min-width: 0;
  padding: 16px;
  border: 1px solid #475569;
  border-radius: 12px;
  background: #1e293b;
  color: white;
  font: inherit;
}

.search button {
  border: none;
  border-radius: 12px;
  padding: 16px 24px;
  background: #38bdf8;
  color: #0f172a;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s;
}

.search button:hover {
  background: #7dd3fc;
}

.welcome-card {
  max-width: 800px;
  margin: 0 auto;
  padding: 40px 24px;
  text-align: center;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 24px;
  backdrop-filter: blur(12px);
}

.weather-icon {
  font-size: 64px;
}

footer {
  text-align: center;
  margin-top: 48px;
  color: #94a3b8;
  font-size: 13px;
}

@media (max-width: 600px) {
  .weather-app {
    padding: 20px;
  }

  .hero {
    margin-top: 48px;
  }

  .search {
    flex-direction: column;
  }

  .eyebrow {
    letter-spacing: 2px;
  }
}
.city-result {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
  padding: 16px;
  margin-top: 12px;
  background: #1e293b;
  color: #f8fafc;
  border: 1px solid #475569;
  border-radius: 12px;
  text-align: left;
  cursor: pointer;
  font: inherit;
  transition: background 0.2s;
}

.city-result:hover {
  background: #334155;
  border-color: #38bdf8;
}

.city-result span {
  color: #94a3b8;
  font-size: 14px;
}
.temperature {
  font-size: 64px;
  font-weight: 700;
  color: #f8fafc;
  margin: 12px 0 24px;
}

.weather-details {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.weather-details div {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px 12px;
  background: #1e293b;
  border-radius: 16px;
}

.weather-details span {
  color: #94a3b8;
  font-size: 14px;
}

.weather-details strong {
  font-size: 22px;
  color: #7dd3fc;
  font-weight: 700;
}

@media (max-width: 600px) {
  .weather-details {
    grid-template-columns: 1fr;
  }
}
.forecast-card {
  margin-top: 24px;
}

.forecast-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 10px;
  margin-top: 24px;
}

.forecast-day {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 18px 8px;
  background: #1e293b;
  border-radius: 14px;
}

.forecast-icon {
  font-size: 32px;
}

.temp-max {
  color: #f8fafc;
  font-size: 20px;
  font-weight: 700;
}

.temp-min {
  color: #94a3b8;
  font-size: 16px;
}

@media (max-width: 600px) {
  .forecast-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
