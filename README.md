# ⛅ WeatherNow: City Weather Dashboard

A responsive, real-time city weather dashboard built with HTML5, CSS3, and Vanilla JavaScript as part of the **SkillMe Full Stack Web Development Internship (Week 3 Milestone)**.

---

## 🚀 Features

- **Live City Weather Search:** Search any city worldwide to view real-time temperature, weather conditions, humidity, and wind speed.
- **7-Day Weather Forecast:** Displays daily weather icons along with maximum and minimum temperatures for the next 7 days.
- **°C / °F Unit Toggle:** Instantly switch temperatures between Celsius (°C) and Fahrenheit (°F) without making extra API requests.
- **Use My Location (Geolocation):** Fetch weather data automatically for your current GPS location with one click.
- **Smart State & Error Handling:** Includes a loading indicator (`Loading...`), disables the search button during requests to prevent spam, and shows clear messages for invalid cities (`City not found`) or network failures.
- **Responsive Design:** Clean glassmorphism UI that adapts smoothly across mobile, tablet, and desktop screens.

---

## 🛠️ Tech Stack & APIs

- **Frontend:** HTML5, CSS3 (Flexbox & Grid), Vanilla JavaScript (`async/await`, `fetch`)
- **APIs Used (Free, No API Key Required):**
  - [Open-Meteo Geocoding API](https://open-meteo.com) – Converts city names into latitude and longitude coordinates.
  - [Open-Meteo Weather Forecast API](https://open-meteo.com) – Fetches live weather and 7-day daily forecasts.

---

## 📂 Project Structure

```text
├── index.html      # Semantic HTML layout for the dashboard
├── style.css       # Responsive styling and glassmorphism cards
├── script.js       # API integration, data formatting, and DOM rendering
└── README.md       # Project documentation
```

---

## 💻 How to Run Locally

1. Clone this repository:
   ```bash
   git clone https://github.com<your-username>/<your-repo-name>.git
   ```
2. Open the project folder and double-click `index.html` (or run with VS Code Live Server).
3. Enter any city name in the search bar and press **Search**.

---

## 📌 Internship Progress

- **Week 1:** Weather Dashboard Layout with HTML & CSS
- **Week 2:** Rendering Weather Data & °C/°F Toggle with JavaScript
- **Week 3:** Live Weather Integration from the Open-Meteo API *(Completed)*
- **Week 4:** Saved Cities, Responsive Polish & Deployment *(Upcoming)*
