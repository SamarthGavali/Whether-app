const API_KEY = "f87a9f1b0764db711c33d492342be1e4"; 

function updateDate() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('date').textContent = now.toLocaleDateString('en-US', options);
}

async function getWeather(city) {
    // Clear any previous error message
    document.getElementById('error-message').textContent = '';
    
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`;
    
    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('City not found');
        
        const data = await response.json();

        // Update the main weather data
        document.getElementById('location').textContent = `${data.name}, ${data.sys.country}`;
        document.getElementById('temperature').textContent = `${Math.round(data.main.temp)}°C`;
        document.getElementById('description').textContent = data.weather[0].description;
        document.getElementById('humidity').textContent = `${data.main.humidity}%`;
        
        // Wind speed conversion from m/s to km/h (m/s * 3.6)
        document.getElementById('wind').textContent = `${Math.round(data.wind.speed * 3.6)} km/h`;
        
        document.getElementById('feels-like').textContent = `${Math.round(data.main.feels_like)}°C`;

        // Update the weather icon
        const iconCode = data.weather[0].icon;
        const iconElement = document.querySelector('#weather-icon i');
        const weatherIconMap = {
            '01d': 'fa-sun','01n': 'fa-moon','02d': 'fa-cloud-sun','02n': 'fa-cloud-moon',
            '03d': 'fa-cloud','03n': 'fa-cloud','04d': 'fa-cloud','04n': 'fa-cloud',
            '09d': 'fa-cloud-rain','09n': 'fa-cloud-rain','10d': 'fa-cloud-sun-rain','10n': 'fa-cloud-moon-rain',
            '11d': 'fa-bolt','11n': 'fa-bolt','13d': 'fa-snowflake','13n': 'fa-snowflake',
            '50d': 'fa-smog','50n': 'fa-smog'
        };
        iconElement.className = `fas ${weatherIconMap[iconCode] || 'fa-cloud'}`;
        
    } catch (err) {
        document.getElementById('error-message').textContent = 'City not found. Please try again.';
        console.error(err);
    }
}

// Event listener for the search button
document.getElementById('search-btn').addEventListener('click', () => {
    const city = document.getElementById('city-input').value.trim();
    if (city) getWeather(city);
});

// Event listener for pressing 'Enter' in the input field
document.getElementById('city-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = document.getElementById('city-input').value.trim();
        if (city) getWeather(city);
    }
});

// Initialization function when the page loads
window.onload = () => {
    updateDate();
    
    // Attempt to get the user's current location weather
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(async (pos) => {
            const { latitude, longitude } = pos.coords;
            try {
                // Reverse geocoding to get weather based on coordinates
                const url = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&units=metric&appid=${API_KEY}`;
                const response = await fetch(url);
                const data = await response.json();
                
                // Set the input box to the current city and load the weather
                document.getElementById('city-input').value = data.name;
                getWeather(data.name);
            } catch {
                // Fallback if coordinate-based lookup fails
                getWeather('London');
            }
        }, () => {
            // Fallback if user denies geolocation
            getWeather('London');
        });
    } else {
        // Fallback if browser doesn't support geolocation
        getWeather('London');
    }
};