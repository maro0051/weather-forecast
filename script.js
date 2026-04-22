let map;

// 🌤️ Weather icon
function getWeatherIcon(code) {
  if (code === 0) return "☀️";
  if (code <= 3) return "⛅";
  if (code <= 48) return "🌫️";
  if (code <= 67) return "🌧️";
  if (code <= 77) return "❄️";
  return "⛈️";
}

// 🎨 Background
function setBackground(code) {
  document.body.className = "";

  if (code >= 61 && code <= 67) {
    document.body.classList.add("rain");
  } else if (code >= 71 && code <= 77) {
    document.body.classList.add("snow");
  }
}

// 🌍 City search
async function getWeatherByCity() {
  const city = document.getElementById("cityInput").value;

  const geo = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`);
  const geoData = await geo.json();

  if (!geoData.results) return alert("City not found");

  const { latitude, longitude, name } = geoData.results[0];
  getWeather(latitude, longitude, name);
}

// 📍 Location
function getLocationWeather() {
  navigator.geolocation.getCurrentPosition(pos => {
    getWeather(pos.coords.latitude, pos.coords.longitude, "Your Location");
  });
}

// 🌦️ Main weather
async function getWeather(lat, lon, name) {

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=temperature_2m&daily=temperature_2m_max,temperature_2m_min&timezone=auto`;

  const res = await fetch(url);
  const data = await res.json();

  const current = data.current_weather;
  const icon = getWeatherIcon(current.weathercode);

  setBackground(current.weathercode);

  document.getElementById("currentWeather").innerHTML = `
    <h2>${name}</h2>
    <div class="temp">${icon} ${current.temperature}°C</div>
    <p>Wind: ${current.windspeed} km/h</p>
  `;

  // ⏰ Hourly
  let hourlyHTML = `<div class="hourly-container">`;
  for (let i = 0; i < 12; i++) {
    hourlyHTML += `
      <div class="hour">
        <p>${new Date(data.hourly.time[i]).getHours()}:00</p>
        <p>${data.hourly.temperature_2m[i]}°</p>
      </div>
    `;
  }
  hourlyHTML += `</div>`;
  document.getElementById("hourly").innerHTML = hourlyHTML;

  // 📅 7 days
  let forecastHTML = "";
  for (let i = 0; i < data.daily.time.length; i++) {
    forecastHTML += `
      <div class="day">
        <span>${new Date(data.daily.time[i]).toLocaleDateString("en-US",{weekday:"short"})}</span>
        <span>${data.daily.temperature_2m_min[i]}° / ${data.daily.temperature_2m_max[i]}°</span>
      </div>
    `;
  }
  document.getElementById("forecast").innerHTML = forecastHTML;

  loadMap(lat, lon);
}

// 🗺️ Map
function loadMap(lat, lon) {
  if (map) {
    map.setView([lat, lon], 10);
    return;
  }

  map = L.map('map').setView([lat, lon], 10);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap'
  }).addTo(map);

  L.marker([lat, lon]).addTo(map);
}

// ⭐ Favorites
function saveCity() {
  const city = document.getElementById("cityInput").value;
  if (!city) return;

  let favs = JSON.parse(localStorage.getItem("cities")) || [];
  favs.push(city);

  localStorage.setItem("cities", JSON.stringify(favs));
  loadFavorites();
}

function loadFavorites() {
  const favs = JSON.parse(localStorage.getItem("cities")) || [];

  document.getElementById("favorites").innerHTML = favs
    .map(c => `<button onclick="selectCity('${c}')">${c}</button>`)
    .join("");
}

function selectCity(city) {
  document.getElementById("cityInput").value = city;
  getWeatherByCity();
}

// init
loadFavorites();