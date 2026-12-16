const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const message = document.getElementById("message");
const weatherCard = document.getElementById("weather-card");

const cityName = document.getElementById("city-name");
const weatherDescription = document.getElementById("weather-description");
const temperature = document.getElementById("temperature");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("wind-speed");

const searchButton = searchForm.querySelector("button");

function getWeatherDescription(code) {
    const weatherCodes = {
        0: "Clear sky",
        1: "Mainly clear",
        2: "Partly cloudy",
        3: "Overcast",
        45: "Fog",
        48: "Depositing rime fog",
        51: "Light drizzle",
        53: "Moderate drizzle",
        55: "Dense drizzle",
        61: "Slight rain",
        63: "Moderate rain",
        65: "Heavy rain",
        71: "Slight snowfall",
        73: "Moderate snowfall",
        75: "Heavy snowfall",
        80: "Rain showers",
        81: "Moderate rain showers",
        82: "Heavy rain showers",
        95: "Thunderstorm"
    };

    return weatherCodes[code] || "Weather information unavailable";
}

async function getWeather(city) {
    const geoUrl =
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

    const geoResponse = await fetch(geoUrl);

    if (!geoResponse.ok) {
        throw new Error("Unable to find the city. Please try again.");
    }

    const geoData = await geoResponse.json();

    if (!geoData.results || geoData.results.length === 0) {
        throw new Error("City not found. Please check the spelling.");
    }

    const location = geoData.results[0];

    const weatherUrl =
        `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&timezone=auto`;

    const weatherResponse = await fetch(weatherUrl);

    if (!weatherResponse.ok) {
        throw new Error("Unable to fetch weather information.");
    }

    const weatherData = await weatherResponse.json();

    if (!weatherData.current) {
        throw new Error("Weather data is unavailable.");
    }

    const current = weatherData.current;

    cityName.textContent = `${location.name}, ${location.country}`;
    weatherDescription.textContent =
        getWeatherDescription(current.weather_code);

    temperature.textContent = current.temperature_2m;
    humidity.textContent = `${current.relative_humidity_2m}%`;
    windSpeed.textContent = `${current.wind_speed_10m} km/h`;

    weatherCard.hidden = false;
    message.textContent = "Current weather information loaded successfully.";
}

searchForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (!city) {
        message.textContent = "Please enter a city name.";
        return;
    }

    weatherCard.hidden = true;
    message.textContent = "Loading weather...";
    searchButton.disabled = true;

    try {
        await getWeather(city);
    } catch (error) {
        message.textContent =
            error.message || "Something went wrong. Please try again.";

        weatherCard.hidden = true;
    } finally {
        searchButton.disabled = false;
    }
});