/*
Placeholder for Weather Widget JavaScript

To make this dynamic, you'll need:
1. Sign up for a weather API key (e.g., OpenWeatherMap).
2. Add JavaScript here to:
   - Fetch weather data using the API key for a specific location (e.g., Coochbehar).
   - Parse the response.
   - Update the elements in the footer's weather section (icon, temp, location, update time).
   - Handle potential errors (API limit, network issues).
*/

const weatherApiUrl = 'https://api.open-meteo.com/v1/forecast';
const latitude = 26.325; // Cooch Behar Latitude
const longitude = 89.45; // Cooch Behar Longitude
const CACHE_KEY = 'weatherDataCache';
const CACHE_DURATION_MS = 2 * 60 * 60 * 1000; // 2 hours

async function getWeatherData() {
    const now = Date.now();
    let cachedData = null;

    try {
        const cachedItem = localStorage.getItem(CACHE_KEY);
        if (cachedItem) {
            cachedData = JSON.parse(cachedItem);
            // Check if cache is still valid
            if (cachedData.timestamp + CACHE_DURATION_MS > now) {
                console.log("Serving weather data from cache.");
                return cachedData.data;
            } else {
                console.log("Weather cache expired.");
                localStorage.removeItem(CACHE_KEY); // Remove expired cache
            }
        }
    } catch (error) {
        console.error("Error reading weather cache:", error);
        // Clear potentially corrupted cache
        localStorage.removeItem(CACHE_KEY);
    }

    // Fetch new data if cache is invalid or doesn't exist
    console.log("Fetching new weather data...");
    const params = new URLSearchParams({
        latitude: latitude,
        longitude: longitude,
        current: 'temperature_2m,weather_code,is_day', // Request current temp, code, and is_day
        timezone: 'auto',
        forecast_days: 1
    });

    try {
        const response = await fetch(`${weatherApiUrl}?${params}`);
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const data = await response.json();

        // Store new data in cache
        const newCacheItem = {
            timestamp: now,
            data: data
        };
        localStorage.setItem(CACHE_KEY, JSON.stringify(newCacheItem));
        console.log("Weather data cached.");
        return data;

    } catch (error) {
        console.error("Error fetching weather data:", error);
        // Return old cached data if fetch fails but cache existed (even if expired)
        if (cachedData) {
            console.warn("API fetch failed, returning expired cache data.");
            return cachedData.data;
        }
        throw error; // Re-throw if no cache available
    }
}

function updateWeatherDisplay(data) {
    const weatherLocation = document.querySelector('.weather-location');
    const weatherTemp = document.querySelector('.weather-temp');
    const weatherIcon = document.querySelector('.weather-icon');
    const weatherUpdate = document.querySelector('.weather-update');

    if (!data || !data.current) {
        console.error("Invalid weather data structure received.", data);
        if (weatherUpdate) weatherUpdate.textContent = 'Error loading';
        if (weatherTemp) weatherTemp.textContent = '--°C';
        if (weatherIcon) weatherIcon.textContent = '?'; // Error icon
        return;
    }

    try {
        const current = data.current;
        const temp = current.temperature_2m;
        const code = current.weather_code;
        const isDay = current.is_day === 1; // Check if it's daytime

        if (weatherLocation) weatherLocation.textContent = 'Coochbehar';
        if (weatherTemp) weatherTemp.textContent = temp !== undefined ? `${Math.round(temp)}°C` : '--°C';
        if (weatherIcon) {
            const iconText = getWeatherIconText(code, isDay);
            weatherIcon.textContent = iconText;
        }
        if (weatherUpdate) {
            // Get timestamp from cache
            let updateText = 'Updated just now';
            try {
                const cachedItem = localStorage.getItem(CACHE_KEY);
                if (cachedItem) {
                    const cache = JSON.parse(cachedItem);
                    updateText = getTimeAgo(cache.timestamp);
                }
            } catch (e) {
                console.error("Could not parse cache timestamp:", e);
                // Fallback text is already set
            }
            weatherUpdate.textContent = updateText;
             // Optional: show description on hover or similar
             // const description = getWeatherDescription(code);
             // weatherIcon.title = description;
        }

    } catch (error) {
        console.error("Error updating weather display elements:", error);
        if (weatherUpdate) weatherUpdate.textContent = 'Display Error';
    }
}

function getTimeAgo(timestamp) {
    const now = Date.now();
    const secondsPast = (now - timestamp) / 1000;

    if (secondsPast < 60) {
        return `Updated ${Math.round(secondsPast)} sec ago`;
    } else if (secondsPast < 3600) {
        return `Updated ${Math.round(secondsPast / 60)} min ago`;
    } else if (secondsPast <= 86400) { // 24 hours
        const hours = Math.round(secondsPast / 3600);
        return `Updated ${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else {
        // Optional: Handle older dates differently if needed
        const days = Math.round(secondsPast / 86400);
         return `Updated ${days} day${days > 1 ? 's' : ''} ago`;
    }
}

function getWeatherIconText(code, isDay) {
    // Simple mapping to text/emoji icons (add more as needed)
    // Reference: https://open-meteo.com/en/docs#weathervariables
    switch (code) {
        case 0: return isDay ? '☀️' : '🌙'; // Clear sky
        case 1: return isDay ? '🌤️' : '☁️'; // Mainly clear
        case 2: return isDay ? '⛅' : '☁️'; // Partly cloudy
        case 3: return '☁️'; // Overcast
        case 45: case 48: return '🌫️'; // Fog
        case 51: case 53: case 55: return '🌦️'; // Drizzle
        case 56: case 57: return '❄️'; // Freezing Drizzle
        case 61: case 63: case 65: return '🌧️'; // Rain
        case 66: case 67: return '🌨️'; // Freezing Rain
        case 71: case 73: case 75: case 77: return '❄️'; // Snow
        case 80: case 81: case 82: return '🌦️'; // Rain showers
        case 85: case 86: return '🌨️'; // Snow showers
        case 95: case 96: case 99: return '⛈️'; // Thunderstorm
        default: return '?';
    }
}

// Optional: Description function if needed elsewhere
function getWeatherDescription(code) {
     switch (code) {
        case 0: return "Clear sky";
        case 1: return "Mainly clear";
        case 2: return "Partly cloudy";
        case 3: return "Overcast";
        case 45: return "Fog";
        case 48: return "Depositing rime fog";
        case 51: return "Light drizzle";
        case 53: return "Moderate drizzle";
        case 55: return "Dense drizzle";
        case 56: return "Light freezing drizzle";
        case 57: return "Dense freezing drizzle";
        case 61: return "Slight rain";
        case 63: return "Moderate rain";
        case 65: return "Heavy rain";
        case 66: return "Light freezing rain";
        case 67: return "Heavy freezing rain";
        case 71: return "Slight snow fall";
        case 73: return "Moderate snow fall";
        case 75: return "Heavy snow fall";
        case 77: return "Snow grains";
        case 80: return "Slight rain showers";
        case 81: return "Moderate rain showers";
        case 82: return "Violent rain showers";
        case 85: return "Slight snow showers";
        case 86: return "Heavy snow showers";
        case 95: return "Thunderstorm";
        case 96: return "Thunderstorm with slight hail";
        case 99: return "Thunderstorm with heavy hail";
        default: return "Unknown weather";
    }
}

async function initWeatherWidget() {
    console.log("Initializing weather widget...");
    const weatherUpdate = document.querySelector('.weather-update');
    if (weatherUpdate) weatherUpdate.textContent = 'Loading...'; // Initial state

    try {
        const weatherData = await getWeatherData();
        updateWeatherDisplay(weatherData);
    } catch (error) {
        console.error("Failed to initialize weather widget:", error);
        if (weatherUpdate) weatherUpdate.textContent = 'Load failed';
    }
}

// Call the init function when the DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWeatherWidget);
} else {
    initWeatherWidget();
} 