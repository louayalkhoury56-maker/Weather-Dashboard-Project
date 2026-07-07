// ========== Weather Dashboard JS ==========

// جلب عناصر DOM
const cityInput = document.getElementById('cityInput');
const searchForm = document.getElementById('searchForm');
const searchBtn = document.getElementById('searchBtn');
const errorMessage = document.getElementById('errorMessage');
const successMessage = document.getElementById('successMessage');
const loadingIndicator = document.getElementById('loadingIndicator');
const cityName = document.getElementById('cityName');
const currentDate = document.getElementById('currentDate');
const weatherIcon = document.getElementById('weatherIcon');
const temperature = document.getElementById('temperature');
const description = document.getElementById('description');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');
const feelsLike = document.getElementById('feelsLike');
const pressure = document.getElementById('pressure');
const tempUnitToggle = document.getElementById('tempUnitToggle');
const searchHistoryContainer = document.getElementById('searchHistoryContainer');
const searchHistory = document.getElementById('searchHistory');

// متغيرات حالة التطبيق
let currentWeatherData = null;
let isCelsius = true;
let searchHistoryData = [];

// ⚠️ تحذير أمني: API Key يجب أن يكون في الـ backend
const apiKey = '7cccf67039d36cff069c568b12ed3b65';

// ============= Event Listeners =============

// الاستماع للنموذج عند الإرسال
searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const city = cityInput.value.trim();
    
    if (city === '') {
        showError('الرجاء إدخال اسم مدينة!');
    } else {
        getWeather(city);
    }
});

// زر تحويل الوحدات
tempUnitToggle.addEventListener('click', toggleTemperatureUnit);

// ============= Functions =============

/**
 * عرض رسالة خطأ
 */
function showError(message) {
    clearMessages();
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
    setTimeout(() => {
        errorMessage.style.display = 'none';
    }, 5000);
}

/**
 * عرض رسالة نجاح
 */
function showSuccess(message) {
    clearMessages();
    successMessage.textContent = message;
    successMessage.style.display = 'block';
    setTimeout(() => {
        successMessage.style.display = 'none';
    }, 3000);
}

/**
 * إخفاء جميع الرسائل
 */
function clearMessages() {
    errorMessage.style.display = 'none';
    successMessage.style.display = 'none';
}

/**
 * عرض/إخفاء مؤشر التحميل
 */
function showLoadingState(show = true) {
    loadingIndicator.style.display = show ? 'flex' : 'none';
    searchBtn.disabled = show;
}

/**
 * جلب بيانات الطقس من الـ API
 */
async function getWeather(city) {
    try {
        showLoadingState(true);
        clearMessages();

        const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${apiKey}`;
        
        const response = await fetch(url);

        if (!response.ok) {
            if (response.status === 404) {
                showError('المدينة غير موجودة. الرجاء التحقق من الاسم.');
            } else if (response.status === 429) {
                showError('عدد الطلبات كثير جداً. الرجاء المحاولة لاحقاً.');
            } else if (response.status === 401) {
                showError('خطأ في المصادقة. تحقق من API Key.');
            } else {
                showError(`خطأ في الخادم (${response.status}). الرجاء المحاولة لاحقاً.`);
            }
            return;
        }

        const data = await response.json();

        // تحقق من البيانات الأساسية
        if (!data.main || !Array.isArray(data.weather) || !data.wind) {
            showError('بيانات غير كاملة من الخادم.');
            return;
        }

        currentWeatherData = data;
        isCelsius = true;

        displayWeatherData(data);
        saveWeatherData(data);
        addToSearchHistory(data.name);
        showSuccess('تم تحديث بيانات الطقس بنجاح ✓');

        cityInput.value = '';

    } catch (err) {
        console.error('خطأ في جلب البيانات:', err);

        if (err instanceof TypeError) {
            showError('تحقق من اتصالك بالإنترنت.');
        } else if (err instanceof SyntaxError) {
            showError('خطأ في معالجة البيانات من الخادم.');
        } else {
            showError('حدث خطأ غير متوقع. الرجاء المحاولة لاحقاً.');
        }
    } finally {
        showLoadingState(false);
    }
}

/**
 * عرض بيانات الطقس على الواجهة
 */
function displayWeatherData(data) {
    const tempValue = data.main?.temp || 0;
    const windSpeedValue = data.wind?.speed || 0;
    const humidityValue = data.main?.humidity || 0;
    const pressureValue = data.main?.pressure || 0;
    const feelsLikeValue = data.main?.feels_like || tempValue;
    
    cityName.textContent = data.name || 'Unknown';
    
    try {
        currentDate.textContent = new Date().toLocaleDateString("ar-SA", { 
            weekday: 'long', 
            day: 'numeric', 
            month: 'long', 
            year: 'numeric' 
        });
    } catch (e) {
        currentDate.textContent = new Date().toLocaleDateString("en-US", { 
            weekday: 'long', 
            day: 'numeric', 
            month: 'long', 
            year: 'numeric' 
        });
    }
    
    temperature.textContent = `${Math.round(tempValue)}°C`;
    temperature.dataset.celsius = tempValue;
    
    humidity.textContent = `${humidityValue}%`;
    windSpeed.textContent = `${(windSpeedValue * 3.6).toFixed(1)} km/h`;
    feelsLike.textContent = `${Math.round(feelsLikeValue)}°C`;
    feelsLike.dataset.celsius = feelsLikeValue;
    pressure.textContent = `${pressureValue} hPa`;
    
    description.textContent = data.weather?.[0]?.description 
        ? data.weather[0].description.charAt(0).toUpperCase() + data.weather[0].description.slice(1)
        : 'Unknown';
    
    if (data.weather?.[0]?.icon) {
        weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png`;
        weatherIcon.alt = data.weather[0].description || 'Weather icon';
    }
    
    weatherIcon.onerror = () => {
        weatherIcon.src = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22%3E%3Ctext x=%2250%22 y=%2250%22 font-size=%2250%22 text-anchor=%22middle%22 dy=%22.3em%22%3E☁️%3C/text%3E%3C/svg%3E';
    };
}

/**
 * تحويل الوحدات الحرارية
 */
function toggleTemperatureUnit() {
    if (!currentWeatherData) return;

    isCelsius = !isCelsius;

    if (isCelsius) {
        const celsiusTemp = parseFloat(temperature.dataset.celsius);
        temperature.textContent = `${Math.round(celsiusTemp)}°C`;
        tempUnitToggle.textContent = '°C/°F';

        const celsius_feelsLike = parseFloat(feelsLike.dataset.celsius);
        feelsLike.textContent = `${Math.round(celsius_feelsLike)}°C`;
    } else {
        const celsiusTemp = parseFloat(temperature.dataset.celsius);
        const fahrenheit = (celsiusTemp * 9/5) + 32;
        temperature.textContent = `${Math.round(fahrenheit)}°F`;
        tempUnitToggle.textContent = '°F/°C';

        const celsius_feelsLike = parseFloat(feelsLike.dataset.celsius);
        const fahrenheit_feelsLike = (celsius_feelsLike * 9/5) + 32;
        feelsLike.textContent = `${Math.round(fahrenheit_feelsLike)}°F`;
    }

    localStorage.setItem('temperatureUnit', isCelsius ? 'celsius' : 'fahrenheit');
}

/**
 * حفظ بيانات الطقس في localStorage
 */
function saveWeatherData(data) {
    const weatherDataToSave = {
        city: data.name,
        data: data,
        timestamp: new Date().getTime()
    };
    localStorage.setItem('lastWeatherData', JSON.stringify(weatherDataToSave));
    localStorage.setItem('lastCity', data.name);
}

/**
 * تحميل بيانات الطقس المحفوظة
 */
function loadSavedWeatherData() {
    const saved = localStorage.getItem('lastWeatherData');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            const now = new Date().getTime();
            if (now - parsed.timestamp < 3600000) {
                displayWeatherData(parsed.data);
                currentWeatherData = parsed.data;
                return true;
            }
        } catch (err) {
            console.error('خطأ في تحميل البيانات المحفوظة:', err);
        }
    }
    return false;
}

/**
 * إضافة مدينة لسجل البحث
 */
function addToSearchHistory(city) {
    searchHistoryData = searchHistoryData.filter(c => c.toLowerCase() !== city.toLowerCase());
    searchHistoryData.unshift(city);
    
    if (searchHistoryData.length > 8) {
        searchHistoryData.pop();
    }
    
    localStorage.setItem('searchHistory', JSON.stringify(searchHistoryData));
    displaySearchHistory();
}

/**
 * عرض سجل البحث
 */
function displaySearchHistory() {
    if (searchHistoryData.length === 0) {
        searchHistoryContainer.style.display = 'none';
        return;
    }

    searchHistoryContainer.style.display = 'block';
    searchHistory.innerHTML = '';
    
    searchHistoryData.forEach((city) => {
        const button = document.createElement('button');
        button.className = 'history-btn';
        button.type = 'button';
        button.title = city;
        button.textContent = city;
        button.addEventListener('click', () => {
            getWeather(city);
        });
        searchHistory.appendChild(button);
    });
}

/**
 * تحميل سجل البحث من localStorage
 */
function loadSearchHistory() {
    const saved = localStorage.getItem('searchHistory');
    if (saved) {
        try {
            searchHistoryData = JSON.parse(saved);
            displaySearchHistory();
        } catch (err) {
            console.error('خطأ في تحميل سجل البحث:', err);
        }
    }
}

/**
 * تحميل تفضيل الوحدة الحرارية
 */
function loadTemperaturePreference() {
    const saved = localStorage.getItem('temperatureUnit');
    if (saved === 'fahrenheit') {
        isCelsius = false;
    }
}

// ============= Initialization =============

window.addEventListener('load', () => {
    loadTemperaturePreference();
    loadSearchHistory();
    const hasData = loadSavedWeatherData();
});