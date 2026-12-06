// ==========================================
// 1. SAMPLE WEATHER DATA
// ==========================================

const sampleWeather = {
    current: {
        city: "Mumbai",
        temperature: 32,
        condition: "Sunny",
        humidity: 65,
        windSpeed: 12,
        feelsLike: 35
    },

    daily: [
        { day: "Monday", temperature: 32, lowTemperature: 24, condition: "Sunny" },
        { day: "Tuesday", temperature: 30, lowTemperature: 23, condition: "Cloudy" },
        { day: "Wednesday", temperature: 29, lowTemperature: 22, condition: "Rain" },
        { day: "Thursday", temperature: 31, lowTemperature: 23, condition: "Sunny" },
        { day: "Friday", temperature: 28, lowTemperature: 21, condition: "Rain" },
        { day: "Saturday", temperature: 30, lowTemperature: 24, condition: "Cloudy" },
        { day: "Sunday", temperature: 33, lowTemperature: 25, condition: "Sunny" }
    ]
};


// ==========================================
// 2. TEMPERATURE UNIT & CONVERSION
// ==========================================

let unit = "C";

function toFahrenheit(celsius) {
    return Math.round((celsius * 9 / 5) + 32);
}

function convertTemperature(celsius) {
    if (unit === "F") {
        return toFahrenheit(celsius);
    }
    return Math.round(celsius);
}


// ==========================================
// 3. WEATHER EMOJI HELPER
// ==========================================

function getWeatherEmoji(condition) {
    const cleanCondition = condition.toLowerCase();

    if (cleanCondition === "sunny") {
        return "☀️";
    } else if (cleanCondition === "cloudy") {
        return "☁️";
    } else if (cleanCondition === "rain") {
        return "🌧️";
    } else {
        return "🌤️";
    }
}


// ==========================================
// 4. RENDER CURRENT WEATHER
// ==========================================

function renderCurrent(data) {
    const cityEl = document.querySelector(".city-name");
    const conditionEl = document.querySelector(".weather-condition");
    const iconEl = document.querySelector(".weather-icon");
    const tempEl = document.querySelector(".current-temp");
    const windEl = document.querySelector(".wind-speed");
    const humidityEl = document.querySelector(".humidity");

    if (cityEl) cityEl.textContent = data.city + ", India";
    if (conditionEl) conditionEl.textContent = data.condition;
    if (iconEl) iconEl.textContent = getWeatherEmoji(data.condition);
    if (tempEl) tempEl.textContent = convertTemperature(data.temperature) + "°" + unit;
    if (windEl) windEl.textContent = data.windSpeed + " km/h";
    if (humidityEl) humidityEl.textContent = data.humidity + "%";
}


// ==========================================
// 5. RENDER 7-DAY FORECAST
// ==========================================

function renderForecast(data) {
    const forecastRow = document.querySelector(".forecast-row");
    if (!forecastRow) return;

    forecastRow.innerHTML = data.map(day => `
        <div class="forecast-card">
            <p class="day">${day.day.slice(0, 3)}</p>
            <span class="icon">${getWeatherEmoji(day.condition)}</span>
            <p class="temps">
                <strong>${convertTemperature(day.temperature)}°${unit}</strong> / ${convertTemperature(day.lowTemperature)}°${unit}
            </p>
        </div>
    `).join("");
}


// ==========================================
// 6. CREATE CELSIUS / FAHRENHEIT BUTTON
// ==========================================

const currentCard = document.querySelector(".current-weather-card");

if (currentCard) {
    const unitButton = document.createElement("button");
    unitButton.textContent = "Switch to °F";
    unitButton.type = "button";
    unitButton.className = "unit-toggle-btn";
    
    // Basic button styling taaki button saaf dikhe
    unitButton.style.marginTop = "12px";
    unitButton.style.padding = "8px 16px";
    unitButton.style.cursor = "pointer";
    unitButton.style.borderRadius = "8px";
    unitButton.style.border = "none";
    unitButton.style.fontWeight = "bold";

    currentCard.appendChild(unitButton);

    unitButton.addEventListener("click", function () {
        if (unit === "C") {
            unit = "F";
            unitButton.textContent = "Switch to °C";
        } else {
            unit = "C";
            unitButton.textContent = "Switch to °F";
        }

        renderCurrent(sampleWeather.current);
        renderForecast(sampleWeather.daily);
    });
}


// ==========================================
// 7. SEARCH FORM
// ==========================================

const searchForm = document.querySelector(".search-form");
const cityInput = document.querySelector("#city-input");

if (searchForm && cityInput) {
    const searchMessage = document.createElement("p");
    searchMessage.className = "search-message";
    searchMessage.style.color = "#ff6b6b";
    searchMessage.style.marginTop = "6px";
    searchForm.insertAdjacentElement("afterend", searchMessage);

    searchForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const city = cityInput.value.trim();

        if (city === "") {
            searchMessage.textContent = "Please enter a city name!";
            return;
        }

        searchMessage.textContent = "";
        sampleWeather.current.city = city;
        renderCurrent(sampleWeather.current);
        cityInput.value = "";
    });
}


// ==========================================
// 8. INITIAL WEATHER DISPLAY
// ==========================================

renderCurrent(sampleWeather.current);
renderForecast(sampleWeather.daily);
