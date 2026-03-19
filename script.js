// Initialize Leaflet map once
let map = L.map('map').setView([51.2538, -85.3232], 4);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

let marker; // single marker for city

window.onload = () => {
  const savedCity = localStorage.getItem("city");
  if (savedCity) {
    document.getElementById("city").value = savedCity;
    getWeather(); // Load last city
  }
};

function getWeatherCondition(code) {
  if (code === 0) return "Clear ☀️";
  if (code === 1 || code === 2) return "Partly Cloudy 🌤️";
  if (code === 3) return "Cloudy ☁️";
  if (code >= 45 && code <= 48) return "Fog 🌫️";
  if (code >= 51 && code <= 67) return "Rain 🌧️";
  if (code >= 71 && code <= 77) return "Snow ❄️";
  if (code >= 80 && code <= 82) return "Showers 🌦️";
  if (code >= 85 && code <= 86) return "Snow Showers ❄️";
  if (code >= 95) return "Thunderstorm ⚡";
  return "Unknown";
}

async function getWeather() {
  const city = document.getElementById("city").value.trim();
  if (!city) { alert("Enter a city"); return; }

  try {
    // Geocoding API
    const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&country=CA`);
    const geoData = await geoRes.json();
    if (!geoData.results || geoData.results.length === 0) {
      document.getElementById("output").innerHTML = "City not found.";
      return;
    }

    const lat = geoData.results[0].latitude;
    const lon = geoData.results[0].longitude;

    // Smooth map animation
    map.flyTo([lat, lon], 12, {animate: true, duration: 3});
    if (marker) marker.setLatLng([lat, lon]);
    else marker = L.marker([lat, lon]).addTo(map);

    // Weather API
    const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`);
    const data = await weatherRes.json();

    // Current weather card
    const currentTemp = Math.round(data.current_weather.temperature);
    const wind = Math.round(data.current_weather.windspeed);
    const condition = getWeatherCondition(data.current_weather.weathercode);

    const currentCard = document.createElement("div");
    currentCard.className = "card";
    currentCard.innerHTML = `<strong>Current Weather in ${city}</strong><br>${condition}<br>Temperature: ${currentTemp}°C<br>Wind: ${wind} km/h`;

    // Forecast cards efficiently
    const forecastContainer = document.createElement("div");
    forecastContainer.className = "card";
    forecastContainer.innerHTML = `<strong>7-Day Forecast</strong>`;

    const fragment = document.createDocumentFragment();
    const days = data.daily.time;
    const maxTemps = data.daily.temperature_2m_max;
    const minTemps = data.daily.temperature_2m_min;
    const codes = data.daily.weathercode;

    for (let i = 0; i < days.length; i++) {
      const dayCard = document.createElement("div");
      dayCard.className = "forecast-card";
      dayCard.innerHTML = `<span>${days[i]}</span><span>${getWeatherCondition(codes[i])} | ${Math.round(maxTemps[i])}°C / ${Math.round(minTemps[i])}°C</span>`;
      fragment.appendChild(dayCard);
    }
    forecastContainer.appendChild(fragment);

    // Render everything once
    const output = document.getElementById("output");
    output.innerHTML = "";
    output.appendChild(currentCard);
    output.appendChild(forecastContainer);

    // Save city
    localStorage.setItem("city", city);

  } catch (err) {
    document.getElementById("output").innerHTML = "Error loading weather.";
    console.error(err);
  }
}

// Current location function
function getLocationWeather() {
  if (!navigator.geolocation) { alert("Geolocation not supported"); return; }

  navigator.geolocation.getCurrentPosition(async (pos) => {
    const lat = pos.coords.latitude;
    const lon = pos.coords.longitude;

    try {
      map.flyTo([lat, lon], 12, {animate: true, duration: 3});
      if (marker) marker.setLatLng([lat, lon]);
      else marker = L.marker([lat, lon]).addTo(map);

      const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`);
      const data = await weatherRes.json();

      const currentTemp = Math.round(data.current_weather.temperature);
      const wind = Math.round(data.current_weather.windspeed);
      const condition = getWeatherCondition(data.current_weather.weathercode);

      const currentCard = document.createElement("div");
      currentCard.className = "card";
      currentCard.innerHTML = `<strong>Your Location Weather</strong><br>${condition}<br>Temperature: ${currentTemp}°C<br>Wind: ${wind} km/h`;

      const forecastContainer = document.createElement("div");
      forecastContainer.className = "card";
      forecastContainer.innerHTML = `<strong>7-Day Forecast</strong>`;

      const fragment = document.createDocumentFragment();
      const days = data.daily.time;
      const maxTemps = data.daily.temperature_2m_max;
      const minTemps = data.daily.temperature_2m_min;
      const codes = data.daily.weathercode;

      for (let i = 0; i < days.length; i++) {
        const dayCard = document.createElement("div");
        dayCard.className = "forecast-card";
        dayCard.innerHTML = `<span>${days[i]}</span><span>${getWeatherCondition(codes[i])} | ${Math.round(maxTemps[i])}°C / ${Math.round(minTemps[i])}°C</span>`;
        fragment.appendChild(dayCard);
      }
      forecastContainer.appendChild(fragment);

      const output = document.getElementById("output");
      output.innerHTML = "";
      output.appendChild(currentCard);
      output.appendChild(forecastContainer);

    } catch (err) {
      document.getElementById("output").innerHTML = "Error loading location weather.";
      console.error(err);
    }
  });
}