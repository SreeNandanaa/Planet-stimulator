// DOM Elements
const formElements = {
    size: document.getElementById('planet-size'),
    distance: document.getElementById('star-distance'),
    atmosphere: document.getElementById('atmosphere-type'),
    surface: document.getElementById('surface-type'),
    temperature: document.getElementById('temperature-level')
};

const thePlanet = document.getElementById('the-planet');
const btnRandom = document.getElementById('btn-random');
const btnReset = document.getElementById('btn-reset');
const btnSave = document.getElementById('btn-save');
const saveMessage = document.getElementById('save-message');
const starsContainer = document.getElementById('stars-container');

// Report Elements
const repType = document.getElementById('rep-type');
const repTemp = document.getElementById('rep-temp');
const repAtmos = document.getElementById('rep-atmos');
const habMessage = document.getElementById('hab-message');
const habReasons = document.getElementById('hab-reasons');

// Initial setup
function init() {
    generateStars();
    updatePlanet();
    
    // Add event listeners
    Object.values(formElements).forEach(el => {
        el.addEventListener('change', updatePlanet);
    });

    btnRandom.addEventListener('click', randomizePlanet);
    btnReset.addEventListener('click', resetPlanet);
    btnSave.addEventListener('click', savePlanet);
    
    // Check local storage for saved planet
    loadPlanet();
}

// Generate starry background
function generateStars() {
    starsContainer.innerHTML = '';
    const numStars = 200;
    
    for (let i = 0; i < numStars; i++) {
        const star = document.createElement('div');
        star.classList.add('star');
        
        // Random position, size, and animation delay
        const x = Math.random() * 100;
        const y = Math.random() * 100;
        const size = Math.random() * 2 + 1;
        const delay = Math.random() * 3;
        const duration = Math.random() * 2 + 2;
        
        star.style.left = `${x}%`;
        star.style.top = `${y}%`;
        star.style.width = `${size}px`;
        star.style.height = `${size}px`;
        star.style.animationDelay = `${delay}s`;
        star.style.animationDuration = `${duration}s`;
        
        starsContainer.appendChild(star);
    }
}

// Update DOM and visuals based on state
function updatePlanet() {
    const state = {
        size: formElements.size.value,
        distance: formElements.distance.value,
        atmosphere: formElements.atmosphere.value,
        surface: formElements.surface.value,
        temperature: formElements.temperature.value
    };

    // Update graphical classes
    thePlanet.className = 'planet';
    thePlanet.classList.add(`size-${state.size}`);
    thePlanet.classList.add(`dist-${state.distance}`);
    thePlanet.classList.add(`atmos-${state.atmosphere}`);
    thePlanet.classList.add(`surface-${state.surface}`);
    thePlanet.classList.add(`temp-${state.temperature}`);

    // Update report texts
    const sizeText = formElements.size.options[formElements.size.selectedIndex].text.split(' ')[0];
    const surfaceText = formElements.surface.options[formElements.surface.selectedIndex].text;
    repType.textContent = `${surfaceText} ${sizeText}`;
    
    repTemp.textContent = formElements.temperature.options[formElements.temperature.selectedIndex].text;
    repAtmos.textContent = formElements.atmosphere.options[formElements.atmosphere.selectedIndex].text;

    // Calculate Habitability
    calculateHabitability(state);
}

// Habitability Logic
function calculateHabitability(state) {
    let isHabitable = false;
    let message = "";
    let reasons = [];
    let statusClass = "neutral";

    // Standard rule: Habitable Zone + Oxygen + Moderate + (Rocky or Ocean)
    if (state.distance === 'habitable' && 
        state.atmosphere === 'oxygen' && 
        state.temperature === 'moderate' &&
        (state.surface === 'rocky' || state.surface === 'ocean')) {
        isHabitable = true;
    }

    if (isHabitable) {
        message = "This planet may support life.";
        statusClass = "positive";
        reasons.push("Perfect distance from the star (Liquid water possible).");
        reasons.push("Oxygen-rich atmosphere supports complex life.");
        reasons.push("Moderate temperature allows stable biological processes.");
        
        if (state.surface === 'ocean') {
            reasons.push("Vast oceans provide an ideal cradle for life.");
        } else {
            reasons.push("Solid rocky surface allows for varied ecosystems.");
        }
    } else {
        statusClass = "negative";
        
        if (state.temperature === 'hot' || state.distance === 'close') {
            message = "This planet is too hot.";
            if (state.distance === 'close') reasons.push("Too close to star; surface water boils away.");
            if (state.temperature === 'hot') reasons.push("Scorching temperatures destroy complex organic molecules.");
        } else if (state.temperature === 'cold' || state.distance === 'far') {
            message = "This planet is too cold.";
            if (state.distance === 'far') reasons.push("Too far from star; any distinct water would be permanently frozen.");
            if (state.temperature === 'cold') reasons.push("Freezing temperatures halt biological activity.");
        } else if (state.atmosphere === 'none') {
            message = "This planet lacks a suitable atmosphere.";
            reasons.push("No atmosphere means zero protection from cosmic radiation and no breathability.");
        } else if (state.atmosphere === 'co2') {
            message = "Hostile greenhouse environment.";
            reasons.push("Thick CO2 atmosphere creates a runaway greenhouse effect, crushing and burning any life.");
        } else if (state.atmosphere === 'methane') {
            message = "Extraterrestrial methanogen environment.";
            statusClass = "neutral";
            reasons.push("Too toxic for Earth-like life, but might support strange, exotic microbes.");
        } else {
            message = "Unfavorable conditions for life.";
            reasons.push("The combination of planetary factors does not align well enough for habitability.");
        }
    }

    // Render results
    habMessage.textContent = message;
    habMessage.className = `status-msg ${statusClass}`;
    
    habReasons.innerHTML = '';
    reasons.forEach(r => {
        const li = document.createElement('li');
        li.textContent = r;
        habReasons.appendChild(li);
    });
}

// Randomizer
function randomizePlanet() {
    Object.values(formElements).forEach(select => {
        const options = select.options;
        const randomIndex = Math.floor(Math.random() * options.length);
        select.selectedIndex = randomIndex;
    });
    updatePlanet();
}

// Resetter
function resetPlanet() {
    formElements.size.value = 'earth';
    formElements.distance.value = 'habitable';
    formElements.atmosphere.value = 'oxygen';
    formElements.surface.value = 'rocky';
    formElements.temperature.value = 'moderate';
    updatePlanet();
}

// Save/Load to Local Storage
function savePlanet() {
    const state = {
        size: formElements.size.value,
        distance: formElements.distance.value,
        atmosphere: formElements.atmosphere.value,
        surface: formElements.surface.value,
        temperature: formElements.temperature.value
    };
    
    localStorage.setItem('savedPlanet', JSON.stringify(state));
    
    // Show toast
    saveMessage.classList.add('show');
    setTimeout(() => {
        saveMessage.classList.remove('show');
    }, 3000);
}

function loadPlanet() {
    const saved = localStorage.getItem('savedPlanet');
    if (saved) {
        try {
            const state = JSON.parse(saved);
            if (state.size) formElements.size.value = state.size;
            if (state.distance) formElements.distance.value = state.distance;
            if (state.atmosphere) formElements.atmosphere.value = state.atmosphere;
            if (state.surface) formElements.surface.value = state.surface;
            if (state.temperature) formElements.temperature.value = state.temperature;
            updatePlanet();
        } catch (e) {
            console.error('Could not parse saved planet', e);
        }
    }
}

// Start app
document.addEventListener('DOMContentLoaded', init);
