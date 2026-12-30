const STORAGE_KEYS = {
  SAVED_CITIES: "weathernow_saved_cities",
  LAST_CITY: "weathernow_last_city",
  UNIT: "weathernow_unit"
};

let savedCities = new Array();
let currentCityData = null;
let lastFetchedWeather = null;
let unit = "celsius";

const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const unitToggleBtn = document.getElementById("unit-toggle");
const savedCitiesList = document.getElementById("saved-cities-list");
const statusMessage = document.getElementById("status-message");
const dashboard = document.getElementById("weather-dashboard");

const currentCityEl = document.getElementById("current-city");
const currentDateEl = document.getElementById("current-date");
const saveCityBtn = document.getElementById("save-city-btn");
const currentIconEl = document.getElementById("current-icon");
const currentTempEl = document.getElementById("current-temp");
const currentDescEl = document.getElementById("current-desc");
const currentWindEl = document.getElementById("current-wind");
const hourlyChartEl = document.getElementById("hourly-chart");
const forecastGridEl = document.getElementById("forecast-grid");

function getWeatherInfo(code) {
  if (code === 0) return { label: "Clear Sky", icon: "☀️" };
  if (code === 1 || code === 2 || code === 3) return { label: "Partly Cloudy", icon: "⛅" };
  if (code === 45 || code === 48) return { label: "Foggy", icon: "🌫️" };
  if (code === 51 || code === 53 || code === 55 || code === 61 || code === 63 || code === 65 || code === 80 || code === 81 || code === 82) {
    return { label: "Rain", icon: "🌧️" };
  }
  if (code === 71 || code === 73 || code === 75 || code === 85 || code === 86) {
    return { label: "Snow", icon: "❄️" };
  }
  if (code === 95 || code === 96 || code === 99) {
    return { label: "Thunderstorm", icon: "⛈️" };
  }
  return { label: "Cloudy", icon: "☁️" };
}

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    return fallback;
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn("Storage error:", err);
  }
}

function formatTemp(tempCelsius) {
  if (unit === "fahrenheit") {
    return Math.round((tempCelsius * 9) / 5 + 32) + "°F";
  }
  return Math.round(tempCelsius) + "°C";
}

function rawTempValue(tempCelsius) {
  return unit === "fahrenheit"
    ? Math.round((tempCelsius * 9) / 5 + 32)
    : Math.round(tempCelsius);
}

function showStatus(msg, isError) {
  statusMessage.textContent = msg;
  statusMessage.className = isError ? "status-message error" : "status-message";
}

function clearStatus() {
  statusMessage.textContent = "";
  statusMessage.className = "status-message";
}

function renderSavedCities() {
  savedCitiesList.innerHTML = "";

  if (!Array.isArray(savedCities) || savedCities.length === 0) {
    savedCitiesList.innerHTML =
      '<p class="empty-msg">No saved cities yet. Search and save your favourites!</p>';
    return;
  }

  savedCities.forEach(function (city, index) {
    const wrapper = document.createElement("div");
    wrapper.className = "city-chip-wrapper";

    const cityBtn = document.createElement("button");
    cityBtn.type = "button";
    cityBtn.className = "city-chip-btn";
    cityBtn.textContent = city.name;
    cityBtn.setAttribute("aria-label", "Load weather for " + city.name);
    cityBtn.addEventListener("click", function () {
      fetchWeatherByCoords(city);
    });

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "chip-remove-btn";
    removeBtn.textContent = "×";
    removeBtn.setAttribute("aria-label", "Remove " + city.name);
    removeBtn.addEventListener("click", function () {
      removeSavedCity(index);
    });

    wrapper.appendChild(cityBtn);
    wrapper.appendChild(removeBtn);
    savedCitiesList.appendChild(wrapper);
  });
}

function isCitySaved(city) {
  return savedCities.some(function (item) {
    return (
      item.name.toLowerCase() === city.name.toLowerCase() ||
      (Math.abs(item.latitude - city.latitude) < 0.05 &&
        Math.abs(item.longitude - city.longitude) < 0.05)
    );
  });
}

function updateSaveButtonState() {
  if (!currentCityData) return;
  if (isCitySaved(currentCityData)) {
    saveCityBtn.textContent = "★ Saved";
    saveCityBtn.classList.add("saved");
    saveCityBtn.disabled = true;
  } else {
    saveCityBtn.textContent = "☆ Save City";
    saveCityBtn.classList.remove("saved");
    saveCityBtn.disabled = false;
  }
}

function saveCurrentCity() {
  if (!currentCityData || isCitySaved(currentCityData)) return;

  savedCities.push({
    name: currentCityData.name,
    latitude: currentCityData.latitude,
    longitude: currentCityData.longitude
  });

  saveToStorage(STORAGE_KEYS.SAVED_CITIES, savedCities);
  renderSavedCities();
  updateSaveButtonState();
}

function removeSavedCity(index) {
  savedCities.splice(index, 1);
  saveToStorage(STORAGE_KEYS.SAVED_CITIES, savedCities);
  renderSavedCities();
  updateSaveButtonState();
}

async function searchCity(query) {
  showStatus('Searching for "' + query + '"...', false);
  try {
    const geoHost = "geocoding-api." + "open-meteo.com";
    const geoUrl =
      "https://" +
      geoHost +
      "/v1/search?name=" +
      encodeURIComponent(query) +
      "&count=1&language=en&format=json";

    const response = await fetch(geoUrl);
    if (!response.ok) {
      throw new Error("Search HTTP error: " + response.status);
    }

    const data = await response.json();
    if (!data.results || data.results.length === 0) {
      showStatus('No city found matching "' + query + '". Try another name.', true);
      return;
    }

    const place = data.results[0];
    const cityObj = {
      name: place.country ? place.name + ", " + place.country : place.name,
      latitude: place.latitude,
      longitude: place.longitude
    };

    await fetchWeatherByCoords(cityObj);
  } catch (error) {
    console.error("Search error:", error);
    showStatus("Network error while searching city. Please try again.", true);
  }
}

async function fetchWeatherByCoords(cityObj) {
  showStatus("Loading weather for " + cityObj.name + "...", false);
  try {
    const apiHost = "api." + "open-meteo.com";
    const weatherUrl =
      "https://" +
      apiHost +
      "/v1/forecast?latitude=" +
      cityObj.latitude +
      "&longitude=" +
      cityObj.longitude +
      "&current=temperature_2m,weather_code,wind_speed_10m&hourly=temperature_2m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto";

    const response = await fetch(weatherUrl);
    if (!response.ok) {
      throw new Error("Forecast HTTP error: " + response.status);
    }

    const data = await response.json();

    currentCityData = cityObj;
    lastFetchedWeather = data;
    saveToStorage(STORAGE_KEYS.LAST_CITY, cityObj);

    clearStatus();
    renderWeatherUI();
  } catch (error) {
    console.error("Weather fetch error:", error);
    showStatus("Unable to load weather data. Check your internet connection.", true);
  }
}

function renderWeatherUI() {
  if (!currentCityData || !lastFetchedWeather) return;

  dashboard.classList.remove("hidden");

  const current = lastFetchedWeather.current;
  const info = getWeatherInfo(current.weather_code);

  currentCityEl.textContent = currentCityData.name;
  currentDateEl.textContent = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric"
  });
  currentIconEl.textContent = info.icon;
  currentTempEl.textContent = formatTemp(current.temperature_2m);
  currentDescEl.textContent = info.label;
  currentWindEl.textContent = current.wind_speed_10m + " km/h";

  updateSaveButtonState();
  renderHourlyChart(lastFetchedWeather.hourly);
  renderDailyForecast(lastFetchedWeather.daily);
}

function renderHourlyChart(hourly) {
  hourlyChartEl.innerHTML = "";
  const indices = new Array(8).fill(0).map(function (_, idx) {
    return idx * 3;
  });
  const temps = indices.map(function (i) {
    return hourly.temperature_2m[i];
  });
  const minT = Math.min.apply(null, temps);
  const maxT = Math.max.apply(null, temps);
  const range = maxT - minT || 1;

  indices.forEach(function (idx) {
    const tempC = hourly.temperature_2m[idx];
    const timeStr = hourly.time[idx].split("T")[1];
    const heightPercent = Math.round(((tempC - minT) / range) * 70) + 20;

    const barItem = document.createElement("div");
    barItem.className = "hour-bar-item";
    barItem.innerHTML =
      '<span class="hour-temp-label">' +
      rawTempValue(tempC) +
      "°</span>" +
      '<div class="hour-bar" style="height: ' +
      heightPercent +
      '%"></div>' +
      '<span class="hour-time-label">' +
      timeStr +
      "</span>";
    hourlyChartEl.appendChild(barItem);
  });
}

function renderDailyForecast(daily) {
  forecastGridEl.innerHTML = "";

  daily.time.forEach(function (dateStr, i) {
    const dayName =
      i === 0
        ? "Today"
        : new Date(dateStr).toLocaleDateString(undefined, { weekday: "short" });
    const info = getWeatherInfo(daily.weather_code[i]);
    const maxTemp = formatTemp(daily.temperature_2m_max[i]);
    const minTemp = formatTemp(daily.temperature_2m_min[i]);

    const card = document.createElement("div");
    card.className = "forecast-day";
    card.innerHTML =
      '<div class="day-name">' +
      dayName +
      "</div>" +
      '<div class="day-icon">' +
      info.icon +
      "</div>" +
      '<div class="day-temps"><span>' +
      maxTemp +
      '</span> / <span class="min-temp">' +
      minTemp +
      "</span></div>";
    forecastGridEl.appendChild(card);
  });
}

searchForm.addEventListener("submit", function (e) {
  e.preventDefault();
  const query = cityInput.value.trim();
  if (query) {
    searchCity(query);
    cityInput.value = "";
  }
});

saveCityBtn.addEventListener("click", saveCurrentCity);

unitToggleBtn.addEventListener("click", function () {
  unit = unit === "celsius" ? "fahrenheit" : "celsius";
  saveToStorage(STORAGE_KEYS.UNIT, unit);
  unitToggleBtn.textContent = unit === "celsius" ? "Switch to °F" : "Switch to °C";
  renderWeatherUI();
});

function init() {
  const loadedCities = loadFromStorage(STORAGE_KEYS.SAVED_CITIES, new Array());
  savedCities = Array.isArray(loadedCities) ? loadedCities : new Array();

  const loadedUnit = loadFromStorage(STORAGE_KEYS.UNIT, "celsius");
  unit = loadedUnit === "fahrenheit" ? "fahrenheit" : "celsius";
  unitToggleBtn.textContent = unit === "celsius" ? "Switch to °F" : "Switch to °C";

  renderSavedCities();

  const lastCity = loadFromStorage(STORAGE_KEYS.LAST_CITY, null);
  if (lastCity && lastCity.latitude && lastCity.longitude) {
    fetchWeatherByCoords(lastCity);
  } else {
    fetchWeatherByCoords({
      name: "Pune, India",
      latitude: 18.5204,
      longitude: 73.8567
    });
  }
}

init();
