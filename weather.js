// konfiguracja API
const API_KEY = 'b94c74e3d5bb3cb1f3d8b8404400b3a3';
const API_BASE_URL = 'https://api.openweathermap.org/data/2.5';

// elementy DOM
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const loadingDiv = document.getElementById('loading');
const errorDiv = document.getElementById('error');
const currentWeatherDiv = document.getElementById('currentWeather');
const forecastDiv = document.getElementById('forecastWeather');
const currentWeatherInfo = document.getElementById('currentWeatherInfo');
const forecastGrid = document.getElementById('forecastGrid');

// event listener dla przycisku
searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        getWeatherData(city);
    } else {
        showError('Proszę wpisać nazwę miasta');
    }
});

// enter w polu tekstowym też uruchamia wyszukiwanie
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchBtn.click();
    }
});

// główna funkcja pobierająca dane pogodowe
function getWeatherData(city) {
    // reset UI
    hideError();
    showLoading();
    hideWeatherData();

    // równoległe pobieranie aktualnej pogody i prognozy
    Promise.all([
        getCurrentWeatherXHR(city),
        getForecastFetch(city)
    ])
        .then(([currentData, forecastData]) => {
            console.log('Current Weather:', currentData);
            console.log('Forecast:', forecastData);

            displayCurrentWeather(currentData);
            displayForecast(forecastData);

            hideLoading();
            showWeatherData();
        })
        .catch(error => {
            console.error('Błąd:', error);
            hideLoading();
            showError(`Nie udało się pobrać danych dla miasta "${city}"`);
        });
}

// pobieranie aktualnej pogody za pomocą XMLHttpRequest
function getCurrentWeatherXHR(city) {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        const url = `${API_BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric&lang=pl`;

        xhr.open('GET', url, true);

        xhr.onload = function() {
            if (xhr.status === 200) {
                const data = JSON.parse(xhr.responseText);
                console.log('XMLHttpRequest response:', data); // log dla sprawdzenia w konsoli
                resolve(data);
            } else {
                reject(new Error(`HTTP Error: ${xhr.status}`));
            }
        };

        xhr.onerror = function() {
            reject(new Error('Network Error'));
        };

        xhr.send();
    });
}

// pobieranie prognozy za pomocą Fetch API
async function getForecastFetch(city) {
    const url = `${API_BASE_URL}/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric&lang=pl`;

    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        const data = await response.json();
        console.log('Fetch API response:', data); // log dla sprawdzenia w konsoli
        return data;
    } catch (error) {
        throw error;
    }
}

// wyświetlanie aktualnej pogody
function displayCurrentWeather(data) {
    const sunrise = new Date(data.sys.sunrise * 1000).toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' });
    const sunset = new Date(data.sys.sunset * 1000).toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' });

    currentWeatherInfo.innerHTML = `
        <div class="weather-item">
            <div class="label">Miasto</div>
            <div class="value">${data.name}, ${data.sys.country}</div>
        </div>
        <div class="weather-item">
            <div class="label">Temperatura</div>
            <div class="value">${Math.round(data.main.temp)}°C</div>
        </div>
        <div class="weather-item">
            <div class="label">Odczuwalna</div>
            <div class="value">${Math.round(data.main.feels_like)}°C</div>
        </div>
        <div class="weather-item">
            <div class="label">Opis</div>
            <div class="value">${data.weather[0].description}</div>
        </div>
        <div class="weather-item">
            <div class="label">Ciśnienie</div>
            <div class="value">${data.main.pressure} hPa</div>
        </div>
        <div class="weather-item">
            <div class="label">Wilgotność</div>
            <div class="value">${data.main.humidity}%</div>
        </div>
        <div class="weather-item">
            <div class="label">Wiatr</div>
            <div class="value">${data.wind.speed} m/s</div>
        </div>
        <div class="weather-item">
            <div class="label">Zachmurzenie</div>
            <div class="value">${data.clouds.all}%</div>
        </div>
        <div class="weather-item">
            <div class="label">Wschód słońca</div>
            <div class="value">${sunrise}</div>
        </div>
        <div class="weather-item">
            <div class="label">Zachód słońca</div>
            <div class="value">${sunset}</div>
        </div>
    `;
}

// pokazuje prognozy co 6 godzin (co druga z API)
function displayForecast(data) {
    const forecasts = data.list || [];

    if (forecasts.length === 0) {
        forecastGrid.innerHTML = '<div style="text-align: center; padding: 20px;">Brak danych prognozy</div>';
        return;
    }

    // API zwraca prognozy co 3h, bierzemy co drugą = co 6h
    const filteredForecasts = forecasts.filter((_, index) => index % 2 === 0);

    // grupujemy prognozy po dniach
    const forecastsByDay = {};

    filteredForecasts.forEach(item => {
        const date = new Date(item.dt * 1000);

        const dayKey = date.toLocaleDateString('pl-PL', {
            weekday: 'long',
            day: 'numeric',
            month: 'short'
        });

        if (!forecastsByDay[dayKey]) {
            forecastsByDay[dayKey] = [];
        }

        forecastsByDay[dayKey].push(item);
    });

    // tworzymy HTML - każdy dzień w osobnym kontenerze
    let html = '';
    let dayCount = 0;

    for (const [day, dayForecasts] of Object.entries(forecastsByDay)) {
        if (dayCount >= 5) break; // maksymalnie 5 dni

        // pomijamy dni z mniej niż 2 prognozami
        if (dayForecasts.length < 2 && dayCount > 0) continue;

        // kontener na cały dzień
        html += `
            <div style="margin-bottom: 24px;">
                <!-- nagłówek dnia -->
                <div style="padding: 12px; background: #1a1a1a; color: white; text-align: center; border-radius: 8px; margin-bottom: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; font-size: 13px;">
                    ${day}
                </div>
                <!-- prognozy dla tego dnia w poziomym gridzie -->
                <div style="display: grid; grid-template-columns: repeat(${Math.min(dayForecasts.length, 4)}, 1fr); gap: 16px;">
        `;

        // dodaj każdą prognozę dla tego dnia
        dayForecasts.forEach(item => {
            const date = new Date(item.dt * 1000);
            const time = date.toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' });
            const temp = Math.round(item.main.temp);
            const desc = item.weather[0].description;
            const icon = getWeatherEmoji(item.weather[0].main);

            html += `
                <div class="forecast-item">
                    <div class="forecast-time">${time}</div>
                    <div style="font-size: 2em; margin: 8px 0;">${icon}</div>
                    <div class="forecast-temp">${temp}°C</div>
                    <div class="forecast-desc">${desc}</div>
                </div>
            `;
        });

        html += `
                </div>
            </div>
        `;

        dayCount++;
    }

    // jeśli nie ma żadnych prognoz, pokaż komunikat
    if (html === '') {
        html = '<div style="text-align: center; padding: 20px; color: #999;">Nie udało się załadować prognozy. Spróbuj ponownie.</div>';
    }

    // zastąp cały grid nową strukturą
    forecastGrid.style.display = 'block'; // wyłącz grid na głównym kontenerze
    forecastGrid.innerHTML = html;
}

// pomocnicza funkcja do emoji pogodowych
function getWeatherEmoji(weatherMain) {
    const emojis = {
        'Clear': '☀️',
        'Clouds': '☁️',
        'Rain': '🌧️',
        'Drizzle': '🌦️',
        'Thunderstorm': '⛈️',
        'Snow': '❄️',
        'Mist': '🌫️',
        'Fog': '🌫️',
        'Haze': '🌫️'
    };
    return emojis[weatherMain] || '🌡️';
}

// funkcje pomocnicze do zarządzania UI
function showLoading() {
    loadingDiv.classList.remove('hidden');
    searchBtn.disabled = true;
}

function hideLoading() {
    loadingDiv.classList.add('hidden');
    searchBtn.disabled = false;
}

function showError(message) {
    errorDiv.textContent = message;
    errorDiv.classList.remove('hidden');
}

function hideError() {
    errorDiv.classList.add('hidden');
}

function showWeatherData() {
    currentWeatherDiv.classList.remove('hidden');
    forecastDiv.classList.remove('hidden');
}

function hideWeatherData() {
    currentWeatherDiv.classList.add('hidden');
    forecastDiv.classList.add('hidden');
}

// automatyczne ładowanie pogody dla domyślnego miasta po załadowaniu strony
window.addEventListener('DOMContentLoaded', () => {
    // getWeatherData('Szczecin');
});