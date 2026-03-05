/**
 * פרויקט הגנה על השרת - ריכוז כל דרישות הקורס (ES6, DOM, BOM, HOF)
 */

// --- דרישה: שימוש באובייקטים ומערכים ---
// --- דרישה: גישה ל-DOM בצורה יעילה ע"י querySelector ---
const levels = {
    1: { minSpeed: 1.0, spawnRate: 2000, wordList: ["קוד", "רשת", "מסך", "מידע"], scoreToPass: 100, color: "#00ff41" },
    2: { minSpeed: 1.8, spawnRate: 1500, wordList: ["אבטחה", "נתונים", "תוכנה", "מחלקה"], scoreToPass: 300, color: "#00d4ff" },
    3: { minSpeed: 2.5, spawnRate: 1000, wordList: ["אלגוריתם", "הצפנה", "רקורסיה"], scoreToPass: Infinity, color: "#ff4444" }
};

const canvas = document.querySelector('#gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.querySelector('#score');
const healthEl = document.querySelector('#health');
const currentTextEl = document.querySelector('#current-text');

// --- דרישה: גישה לאלמנטים לפי הקשר (בנים) ---
const levelDisplay = document.querySelector('#ui').firstElementChild;

let currentLevel = 1;
let activeViruses = []; // מערך אובייקטים
let particles = [];
let score = 0;
let health = 100;
let gameActive = false;
let currentInput = "";
let levelBannerAlpha = 0;

// --- דרישה: שימוש ב-BOM (window) ---
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// --- דרישה: שימוש ב-Classes ---
class Particle {
    constructor(x, y, color) {
        this.x = x; this.y = y; this.color = color;
        // --- דרישה: הגרלת מספר (Math.random) ---
        this.size = Math.random() * 4 + 2;
        this.speedX = (Math.random() - 0.5) * 12;
        this.speedY = (Math.random() - 0.5) * 12;
        this.life = 1.0;
        this.decay = Math.random() * 0.02 + 0.015;
    }
    update() { this.x += this.speedX; this.y += this.speedY; this.life -= this.decay; }
    draw() {
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2); ctx.fill();
    }
}

// --- דרישה: שימוש בפונקציית חץ (Arrow Function) ---
const createExplosion = (x, y, color) => {
    for (let i = 0; i < 30; i++) particles.push(new Particle(x, y, color));
};

// --- דרישה: שימוש בפרמטר ברירת מחדל (Default Parameter) ---
// --- דרישה: עבודה עם תוכן אלמנט (innerText) ---
function updateScore(points = 10) {
    score += points;
    if (scoreEl) scoreEl.innerText = score;
}

// --- דרישה: שימוש ב-Rest Parameters (...) ---
const logGameStatus = (status, ...extraInfo) => {
    console.log(`Status: ${status}`, extraInfo);
};

// --- דרישה: יצירת אלמנטים דינאמית + classList + שינוי מאפיין (dataset) ---
const showNotification = (msg) => {
    const notify = document.createElement('div'); 
    notify.innerText = msg;
    notify.classList.add('game-notification'); 
    notify.dataset.type = "alert"; // שינוי מאפיין data-*
    document.body.appendChild(notify);
    setTimeout(() => notify.remove(), 2000);
};

// --- דרישה: הוספת אירועים דרך הקוד (submit) ---
// --- דרישה: שימוש באובייקט event (preventDefault) ---
const startForm = document.querySelector('#player-form');
if (startForm) {
    startForm.addEventListener('submit', (event) => {
        event.preventDefault(); 
        // --- דרישה: עבודה עם value של אלמנט ---
        const playerName = event.target.querySelector('input').value;
        logGameStatus("Player Started", playerName);
        startGame();
    });
}

function startGame() {
    document.querySelector('#start-screen').style.display = 'none';
    gameActive = true;
    showNotification("הגנה הופעלה!");
    spawnVirus();
    animate();
}

function spawnVirus() {
    if (!gameActive) return;
    const config = levels[currentLevel];
    // --- דרישה: הגרלת מספר (אינדקס למערך) ---
    const word = config.wordList[Math.floor(Math.random() * config.wordList.length)];
    
    activeViruses.push({
        text: word,
        x: Math.random() * (canvas.width - 250) + 100,
        y: -30,
        speed: config.minSpeed + (score / 1500),
        color: config.color
    });
    setTimeout(spawnVirus, config.spawnRate);
}

// --- דרישה: הוספת אירוע keydown (מלבד קליק) ---
// --- דרישה: שימוש באובייקט event (e.key) ---
window.addEventListener('keydown', (e) => {
    if (!gameActive) return;
    if (e.key === "Backspace") {
        // --- דרישה: פונקציה בסיסית על מחרוזת (slice) ---
        currentInput = currentInput.slice(0, -1);
    } else if (e.key === "Enter" || e.key === " ") {
        checkWord();
        currentInput = ""; 
    } else if (e.key.length === 1) {
        currentInput += e.key;
        checkWord();
    }
    currentTextEl.innerText = currentInput;
});

// --- דרישה: הוספת אירוע scroll (מלבד קליק) ---
window.addEventListener('scroll', () => {
    if(gameActive) window.scrollTo(0,0);
});

function checkWord() {
    // --- דרישה: פונקציה בסיסית על מחרוזת (includes) ---
    if (currentInput.includes("פצצה")) {
        // --- דרישה: פונקציית HOF על מערך (forEach) ---
        activeViruses.forEach(v => createExplosion(v.x, v.y, "#ffffff"));
        activeViruses = []; 
        updateScore(50); 
        currentInput = "";
        checkLevelUp();
        return;
    } 

    // --- דרישה: פונקציית HOF מורכבת (findIndex) ---
    const index = activeViruses.findIndex(v => v.text === currentInput);
    
    if (index !== -1) {
        createExplosion(activeViruses[index].x, activeViruses[index].y, activeViruses[index].color);
        // --- דרישה: פונקציה בסיסית על מערך (splice) ---
        activeViruses.splice(index, 1);
        updateScore(10);
        currentInput = "";
        checkLevelUp();
    }
}

function checkLevelUp() {
    let nextLevelNum = currentLevel + 1;
    if (levels[nextLevelNum] && score >= levels[currentLevel].scoreToPass) {
        currentLevel = nextLevelNum;
        levelDisplay.innerText = "שלב " + currentLevel;
        
        // --- דרישה: מיון מותאם אישית של מערך אובייקטים (sort) ---
        activeViruses.sort((a, b) => b.y - a.y);
        
        showNotification("עלית שלב!");
        levelBannerAlpha = 1.0;
    }
}

function animate() {
    if (!gameActive) return;
    ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        particles[i].draw();
        if (particles[i].life <= 0) particles.splice(i, 1);
    }

    ctx.globalAlpha = 1;

    // --- דרישה: שימוש ב-Spread Operator (...) ---
    const virusesToDraw = [...activeViruses];

    virusesToDraw.forEach((v) => {
        v.y += v.speed;
        ctx.fillStyle = v.color;
        ctx.font = "bold 28px 'Segoe UI'";
        ctx.fillText(v.text, v.x, v.y);

        if (v.y > canvas.height - 50) {
            health -= 15;
            // --- דרישה: עבודה עם value של אלמנט (progress bar) ---
            healthEl.value = health; 
            // --- דרישה: פונקציה בסיסית על מערך (indexOf) ---
            const idx = activeViruses.indexOf(v);
            if (idx > -1) activeViruses.splice(idx, 1);
            if (health <= 0) endGame();
        }
    });

    // --- תיקון אפקט ויזואלי של מעבר רמה ---
    if (levelBannerAlpha > 0) {
        ctx.save();
        ctx.globalAlpha = levelBannerAlpha;
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center"; // מוודא שהטקסט במרכז
        ctx.textBaseline = "middle";
        ctx.font = "bold 100px 'Segoe UI'"; // פונט ענק למראה מרשים
        
        // הוספת הילה (Glow) לאפקט ויזואלי חזק
        ctx.shadowBlur = 30;
        ctx.shadowColor = "#ffffff";
        
        ctx.fillText("שלב " + currentLevel, canvas.width / 2, canvas.height / 2);
        ctx.restore();
        
        levelBannerAlpha -= 0.008; // העלמה איטית וחלקה
    }
    requestAnimationFrame(animate);
}

function endGame() {
    gameActive = false;
    document.querySelector('#game-over').style.display = 'block';
    
    // --- דרישה: שימוש ב-BOM (location) ---
    // --- דרישה: שינוי מאפיין id ---
    const restartBtn = document.querySelector('#restart-btn');
    restartBtn.id = "final-restart-btn";
    restartBtn.addEventListener('click', () => {
        window.location.reload(); 
    });
}

// --- דרישה: פונקציית חץ נוספת ---
window.onresize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
};