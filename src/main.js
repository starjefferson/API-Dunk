// --- ELEMENT SELECTION ---
const modal = document.getElementById('alexa-modal');
const nextBtn = document.getElementById('next-to-step-2');
const adviceBtn = document.getElementById('get-advice-btn');
const closeBtn = document.getElementById('close-modal-btn');
const finishBtn = document.getElementById('finish-btn');

// Cards
const weatherCard = document.getElementById('weather-sync-card');
const sportsCard = document.getElementById('sports-sync-card');
const newsCard = document.getElementById('news-sync-card');

// Step 2 Inputs
const locationInput = document.getElementById('location-input');
const locationWrapper = document.getElementById('location-field-wrapper');
const categoryWrapper = document.getElementById('category-selector-wrapper');
const newsCategory = document.getElementById('news-category');
const instructionText = document.getElementById('step-2-instruction');

// --- INTERACTION LOGIC ---

weatherCard.addEventListener('click', () => openModal('weather', "Monitor city weather conditions:", "Ex: Abuja"));
sportsCard.addEventListener('click', () => openModal('sports', "Search by Club Name:", "Ex: Arsenal"));
newsCard.addEventListener('click', () => openModal('news', "Select briefing category:"));

function openModal(mode, instruction, placeholder = "") {
    adviceBtn.setAttribute('data-mode', mode);
    instructionText.innerText = instruction;
    
    // Toggle Visibility based on mode
    if (mode === 'news') {
        locationWrapper.classList.add('hidden');
        categoryWrapper.classList.remove('hidden');
    } else {
        locationWrapper.classList.remove('hidden');
        categoryWrapper.classList.add('hidden');
        locationInput.placeholder = placeholder;
    }
    
    modal.classList.remove('hidden');
}

nextBtn.addEventListener('click', () => {
    const name = document.getElementById('user-name-input').value;
    if (name) {
        document.getElementById('personalized-greeting').innerText = `Hello, ${name}.`;
        document.getElementById('step-1').classList.add('hidden');
        document.getElementById('step-2').classList.remove('hidden');
    }
});

// --- THE MASTER ROUTER (Merged Click Listener) ---
adviceBtn.addEventListener('click', async () => {
    const mode = adviceBtn.getAttribute('data-mode');
    const locationValue = locationInput.value;
    const catValue = newsCategory.value;

    // Validation
    if (mode !== 'news' && !locationValue) return;

    // Transition UI
    document.getElementById('step-2').classList.add('hidden');
    document.getElementById('step-3').classList.remove('hidden');
    
    // Route to correct function
    switch (mode) {
        case 'weather':
            await fetchWeatherData(locationValue);
            break;
        case 'sports':
            await fetchSportsData(locationValue);
            break;
        case 'news':
            await fetchNewsData(catValue);
            break;
        // You can add 'crypto' or 'finance' cases here later!
    }
});

// --- API FETCHERS ---

async function fetchWeatherData(location) {
    const resultsDiv = document.getElementById('weather-results');
    const miniDisplay = document.getElementById('weather-mini-display');
    const apiKey = import.meta.env.VITE_WEATHER_API_KEY;

    try {
        const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${location}&units=metric&appid=${apiKey}`);
        if (!response.ok) throw new Error("Location unreachable.");
        const data = await response.json();
        const temp = Math.round(data.main.temp);

        miniDisplay.innerHTML = `<p class="text-sm font-black text-slate-800">${temp}°C in ${data.name}</p>`;
        resultsDiv.innerHTML = `
            <div class="text-center animate-fadeIn">
                <span class="text-6xl">🌤️</span>
                <h3 class="text-5xl font-black mt-4">${temp}°C</h3>
                <p class="text-slate-400 font-bold uppercase text-xs mt-2">${data.weather[0].description} • ${data.name}</p>
            </div>`;
    } catch (err) {
        resultsDiv.innerHTML = `<p class="text-red-500 font-bold text-center">${err.message}</p>`;
    }
}

async function fetchSportsData(query) {
    const resultsDiv = document.getElementById('weather-results');
    const miniDisplay = document.getElementById('sports-mini-display');
    
    resultsDiv.innerHTML = `<p class="animate-pulse text-center text-blue-600 font-bold uppercase text-xs">Syncing...</p>`;

    try {
        const response = await fetch(`https://www.thesportsdb.com/api/v1/json/3/searchteams.php?t=${encodeURIComponent(query)}`);
        const data = await response.json();

        if (data.teams && data.teams.length > 0) {
            const team = data.teams[0];
            miniDisplay.innerHTML = `<p class="text-sm font-black text-slate-800">${team.strTeam}</p>`;
            resultsDiv.innerHTML = `
                <div class="animate-fadeIn text-center">
                    ${team.strTeamBadge ? `<img src="${team.strTeamBadge}" class="w-20 mx-auto mb-4">` : '⚽'}
                    <h3 class="text-xl font-black">${team.strTeam}</h3>
                    <p class="text-xs text-slate-400 uppercase mt-1">${team.strLeague}</p>
                </div>`;
        } else { throw new Error("Club not found."); }
    } catch (err) {
        resultsDiv.innerHTML = `<p class="text-red-500 font-bold text-center">${err.message}</p>`;
    }
}

async function fetchNewsData(category) {
    const resultsDiv = document.getElementById('weather-results');
    const miniDisplay = document.getElementById('news-mini-display');
    const apiKey = import.meta.env.VITE_NEWS_API_KEY;

    try {
        const response = await fetch(`https://newsapi.org/v2/top-headlines?category=${category}&language=en&pageSize=9&apiKey=${apiKey}`);
        const data = await response.json();
        if (data.status !== "ok") throw new Error(data.message);

        const top = data.articles[0];
        miniDisplay.innerHTML = `<p class="text-xs font-bold truncate">${top.title}</p>`;
        
        resultsDiv.innerHTML = `
            <div class="space-y-3 animate-fadeIn max-h-[300px] overflow-y-auto pr-2">
                <p class="text-[10px] font-black text-slate-400 uppercase text-center mb-2">Breaking ${category}</p>
                ${data.articles.map(art => `
                    <a href="${art.url}" target="_blank" class="block bg-slate-50 p-3 rounded-xl border border-slate-100 hover:border-orange-200 transition-all">
                        <p class="text-[9px] font-black text-orange-500 uppercase">${art.source.name}</p>
                        <p class="text-xs font-bold text-slate-800 leading-tight">${art.title}</p>
                    </a>
                `).join('')}
            </div>`;
    } catch (err) {
        resultsDiv.innerHTML = `<p class="text-red-500 text-center font-bold">${err.message}</p>`;
    }
}

// --- RESET ---
function resetModal() {
    modal.classList.add('hidden');
    setTimeout(() => {
        document.getElementById('step-1').classList.remove('hidden');
        document.getElementById('step-2').classList.add('hidden');
        document.getElementById('step-3').classList.add('hidden');
        locationInput.value = '';
        document.getElementById('user-name-input').value = '';
        document.getElementById('weather-results').innerHTML = '';
    }, 300);
}

closeBtn.addEventListener('click', resetModal);
finishBtn.addEventListener('click', resetModal);