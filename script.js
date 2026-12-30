// ==========================================
// 1. DOM ELEMENTS
// ==========================================
const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");
const locationBtn = document.getElementById("location-btn");
const statusMessage = document.getElementById("status-message");
const unitToggleBtn = document.getElementById("unit-toggle");

const weatherContainer = document.getElementById("weather-container");
const cityNameEl = document.getElementById("city-name");
const currentDateEl = document.getElementById("current-date");
const currentTempEl = document.getElementById("current-temp");
const weatherEmojiEl = document.getElementById("weather-emoji");
const humidityEl = document.getElementById("humidity");
const windSpeedEl = document.getElementById("wind-speed");
const forecastContainer = document.getElementById("forecast-container");

let cleanWeatherState = null;
let isCelsius = true;

// ==========================================
// 2. API FUNCTIONS (Geocoding & Live Forecast)
// ==========================================
async function getCoordinates(city) {
  const host = "geocoding-api" + ".open-meteo.com";
  const endpoint = "https://" + host + "/v1/search?name=" + encodeURIComponent(city) + "&count=1";
  const response = await fetch(endpoint);
  if (!response.ok) throw new Error("Network error");

  const data = await response.json();
  if (!data.results || data.results.length === 0) {
    throw new Error("City not found");
  }
  return data.results[0];
}

async function getWeather(lat, lon) {
  const host = "api" + ".open-meteo.com";
  const endpoint = "https://" + host + "/v1/forecast?latitude=" + lat + "&longitude=" + lon + "&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto";
  const response = await fetch(endpoint);
  if (!response.ok) throw new Error("Network error");

  return await response.json();
}

// ==========================================
// 3. DATA FORMAT CONVERTER
// ==========================================
function convertToMyFormat(geoData, weatherData) {
  return {
    city: geoData.name,
    country: geoData.country || "",
    tempC: weatherData.current.temperature_2m,
    humidity: weatherData.current.relative_humidity_2m,
    wind: weatherData.current.wind_speed_10m,
    code: weatherData.current.weather_code,
    forecast: weatherData.daily.time.map((date, i) => ({
      date: date,
      maxTempC: weatherData.daily.temperature_2m_max[i],
      minTempC: weatherData.daily.temperature_2m_min[i],
      code: weatherData.daily.weather_code[i]
    }))
  };
}

// ==========================================
// 4. HELPERS (Emoji & °C / °F Converter)
// ==========================================
function getWeatherEmoji(code) {
  if (code === 0) return "☀️";
  if (code >= 1 && code <= 3) return "⛅";
  if (code >= 45 && code <= 48) return "🌫️";
  if (code >= 51 && code <= 67) return "🌧️";
  if (code >= 71 && code <= 77) return "❄️";
  if (code >= 80 && code <= 82) return "🌦️";
  if (code >= 95) return "⛈️";
  return "🌡️";
}

function formatTemp(tempC) {
  if (isCelsius) {
    return `${Math.round(tempC)}°C`;
  }
  const tempF = (tempC * 9) / 5 + 32;
  return `${Math.round(tempF)}°F`;
}

// ==========================================
// 5. RENDER UI ON SCREEN
// ==========================================
function renderWeather() {
  if (!cleanWeatherState) return;

  const { city, country, tempC, humidity, wind, code, forecast } = cleanWeatherState;

  cityNameEl.textContent = country ? `${city}, ${country}` : city;
  currentDateEl.textContent = new Date().toDateString();
  currentTempEl.textContent = formatTemp(tempC);
  weatherEmojiEl.textContent = getWeatherEmoji(code);
  humidityEl.textContent = `${humidity}%`;
  windSpeedEl.textContent = `${wind} km/h`;

  forecastContainer.innerHTML = "";
  forecast.forEach((day) => {
    const dayName = new Date(day.date).toLocaleDateString("en-US", { weekday: "short" });
    const card = document.createElement("div");
    card.className = "forecast-card";
    card.innerHTML = `
      <p class="day">${dayName}</p>
      <p class="emoji">${getWeatherEmoji(day.code)}</p>
      <p class="temps">${formatTemp(day.maxTempC)} / ${formatTemp(day.minTempC)}</p>
    `;
    forecastContainer.appendChild(card);
  });

  weatherContainer.style.display = "block";
}

// ==========================================
// 6. MAIN SEARCH & ERROR HANDLING
// ==========================================
async function handleCitySearch(city) {
  try {
    statusMessage.textContent = "Loading...";
    statusMessage.style.color = "#ffffff";
    searchBtn.disabled = true;

    const geoData = await getCoordinates(city);
    const rawWeather = await getWeather(geoData.latitude, geoData.longitude);

    cleanWeatherState = convertToMyFormat(geoData, rawWeather);
    console.log("Clean Weather Data:", cleanWeatherState);

    renderWeather();
    statusMessage.textContent = "";
  } catch (error) {
    weatherContainer.style.display = "none";
    statusMessage.style.color = "#ff6b6b";

    if (error.message === "City not found") {
      statusMessage.textContent = "City not found. Please check the spelling!";
    } else {
      statusMessage.textContent = "Network error! Please check your internet connection.";
    }
  } finally {
    searchBtn.disabled = false;
  }
}

// Search Form Event
searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (city) handleCitySearch(city);
});

// °C / °F Toggle Event
unitToggleBtn.addEventListener("click", () => {
  isCelsius = !isCelsius;
  unitToggleBtn.textContent = isCelsius ? "Switch to °F" : "Switch to °C";
  renderWeather();
});

// Stretch Goal: Use My Location Button
locationBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    statusMessage.textContent = "Geolocation is not supported by your browser.";
    return;
  }
  statusMessage.textContent = "Getting your location...";
  statusMessage.style.color = "#ffffff";
  searchBtn.disabled = true;

  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      try {
        const rawWeather = await getWeather(pos.coords.latitude, pos.coords.longitude);
        cleanWeatherState = convertToMyFormat({ name: "Your Location", country: "" }, rawWeather);
        renderWeather();
        statusMessage.textContent = "";
      } catch {
        statusMessage.style.color = "#ff6b6b";
        statusMessage.textContent = "Network error! Could not fetch location weather.";
      } finally {
        searchBtn.disabled = false;
      }
    },
    () => {
      statusMessage.style.color = "#ff6b6b";
      statusMessage.textContent = "Location permission denied.";
      searchBtn.disabled = false;
    }
  );
});

// Default load: Pune
handleCitySearch("Pune");
