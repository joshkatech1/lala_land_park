// --- 1. 4 LIGHTS CONFIGURATION ---
const TOTAL_LEDS = 4;
const customLabels = [
    "Light 1",
    "Light 2",
    "Ground Floor",
    "Carpark Light"
];

// --- 2. RENDER 4-LIGHT INTERFACE GRID IMMEDIATELY ---
const grid = document.getElementById('led-grid');
let ledStates = Array(TOTAL_LEDS).fill(false);
let chaserActive = false;
let speed2x = false;

for (let i = 0; i < TOTAL_LEDS; i++) {
    const btn = document.createElement('button');
    btn.className = 'btn-led';
    btn.id = 'led-' + i;
    btn.textContent = customLabels[i] + ': OFF';
    btn.onclick = function() { toggleLed(i); };
    grid.appendChild(btn);
}

// --- 3. BACKGROUND SLIDESHOW LOGIC ---
const slides = document.querySelectorAll('.slide');
let currentSlide = 0;

function nextSlide() {
    slides[currentSlide].classList.remove('active');
    currentSlide = (currentSlide + 1) % slides.length;
    slides[currentSlide].classList.add('active');
}
setInterval(nextSlide, 5000);

// --- 4. YOUR FIREBASE CONFIG (SPLIT STRINGS PREVENT URL TRUNCATION) ---
const proj = "lala-land-park";
const firebaseConfig = {
    apiKey: "AIzaSyABLWBHpjFFt3W-HIzimu8VDdNVLvMIVLA",
    authDomain: proj + "." + "firebaseapp" + "." + "com",
    databaseURL: "https://" + proj + "-default-rtdb" + "." + "firebaseio" + "." + "com",
    projectId: proj,
    storageBucket: proj + "." + "firebasestorage" + "." + "app",
    messagingSenderId: "299839816384",
    appId: "1:299839816384:web:d8b12be9b928cb35446325"
};

let db = null;
const statusDiv = document.getElementById('status');

// --- 5. LOAD FIREBASE SCRIPTS SAFELY ---
function loadScript(src, callback) {
    const script = document.createElement('script');
    script.src = src;
    script.onload = callback;
    script.onerror = function() {
        statusDiv.textContent = "Failed to load Firebase SDK (Check Internet)";
        statusDiv.style.color = "red";
    };
    document.head.appendChild(script);
}

const p1 = "https://";
const p2 = "www";
const p3 = "gstatic";
const p4 = "com";
const p5 = "firebasejs";
const p6 = "10.14.1";
const baseHost = p1 + p2 + "." + p3 + "." + p4 + "/" + p5 + "/" + p6 + "/";

loadScript(baseHost + "firebase-app-compat.js", function() {
    loadScript(baseHost + "firebase-database-compat.js", function() {
        startFirebase();
    });
});

// --- 6. INITIALIZE & SYNC LIVE STATE ---
function startFirebase() {
    firebase.initializeApp(firebaseConfig);
    db = firebase.database();

    db.ref('.info/connected').on('value', (snap) => {
        if (snap.val() === true) {
            statusDiv.textContent = "Connected Globally via Secure Private Cloud";
            statusDiv.style.color = "#4CAF50";
        } else {
            statusDiv.textContent = "Connecting to Cloud...";
            statusDiv.style.color = "#ff9800";
        }
    });

    db.ref('lalalandpark/state').on('value', (snapshot) => {
        const data = snapshot.val();
        if (!data) return;

        if (Array.isArray(data.leds)) {
            ledStates = data.leds;
            updateLedButtonsUI();
        }
        if (typeof data.chaser === 'boolean') {
            chaserActive = data.chaser;
            updateChaserButtonUI();
        }
        if (typeof data.speed2x === 'boolean') {
            speed2x = data.speed2x;
            updateSpeedButtonUI();
        }
    });
}

// --- 7. SEND COMMAND & UPDATE DATABASE STATE ---
function sendToCloud(command) {
    if (!db) {
        statusDiv.textContent = "Still connecting to cloud, please wait...";
        return;
    }

    statusDiv.textContent = "Sending: " + command;
    statusDiv.style.color = "#ff9800";

    db.ref('lalalandpark/command').set({
        cmd: command,
        ts: Date.now()
    })
    .then(() => {
        statusDiv.textContent = "Connected Globally via Secure Private Cloud";
        statusDiv.style.color = "#4CAF50";
    })
    .catch((err) => {
        statusDiv.textContent = "Cloud Delivery Error";
        statusDiv.style.color = "red";
        console.error(err);
    });

    db.ref('lalalandpark/state').update({
        leds: ledStates,
        chaser: chaserActive,
        speed2x: speed2x
    });
}

// --- 8. UI UPDATE HELPERS ---
function updateLedButtonsUI() {
    for (let i = 0; i < TOTAL_LEDS; i++) {
        const btn = document.getElementById('led-' + i);
        if (ledStates[i]) {
            btn.classList.add('active');
            btn.textContent = customLabels[i] + ': ON';
        } else {
            btn.classList.remove('active');
            btn.textContent = customLabels[i] + ': OFF';
        }
    }
}

function updateChaserButtonUI() {
    const btn = document.getElementById('btn-chaser');
    if (chaserActive) {
        btn.classList.add('active');
        btn.textContent = 'Dynamic Chaser: ON';
    } else {
        btn.classList.remove('active');
        btn.textContent = 'Dynamic Chaser: OFF';
    }
}

function updateSpeedButtonUI() {
    const btn = document.getElementById('btn-speed');
    if (speed2x) {
        btn.classList.add('active');
        btn.textContent = 'Speed: 2x';
    } else {
        btn.classList.remove('active');
        btn.textContent = 'Speed: 1x';
    }
}

// --- 9. ACTION HANDLERS ---
function toggleLed(index) {
    if (chaserActive) {
        chaserActive = false;
        updateChaserButtonUI();
    }

    ledStates[index] = !ledStates[index];
    updateLedButtonsUI();

    const stateText = ledStates[index] ? 'ON' : 'OFF';
    sendToCloud('LED_' + index + '_' + stateText);
}

function sendMaster(command) {
    chaserActive = false;
    updateChaserButtonUI();

    const isOn = (command === 'ALL_ON');
    ledStates = Array(TOTAL_LEDS).fill(isOn);
    updateLedButtonsUI();

    sendToCloud(command);
}

function toggleChaser() {
    chaserActive = !chaserActive;
    updateChaserButtonUI();

    if (chaserActive) {
        sendToCloud('CHASER_ON');
    } else {
        ledStates = Array(TOTAL_LEDS).fill(false);
        updateLedButtonsUI();
        sendToCloud('CHASER_OFF');
    }
}

function toggleSpeed() {
    speed2x = !speed2x;
    updateSpeedButtonUI();
    sendToCloud(speed2x ? 'SPEED_2X' : 'SPEED_1X');
}
