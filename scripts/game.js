import { Particle, saveHighScore } from './utils.js';

// הגדרות רמות
const levels = {
    1: { minSpeed: 1.0, spawnRate: 2000, wordList: ["מידע", "מסך", "רשת"], color: "#00ff41" },
    2: { minSpeed: 1.5, spawnRate: 1500, wordList: ["תוכנה", "נתונים", "אבטחה", "מחלקה"], color: "#00d4ff" },
    3: { minSpeed: 2.0, spawnRate: 1000, wordList: ["רקורסיה", "הצפנה", "אלגוריתם"], color: "#ff4444" }
};

// גישה ל-DOM
const canvas = document.querySelector('#gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.querySelector('#score');
const healthEl = document.querySelector('#health');
const currentTextEl = document.querySelector('#current-text');
const timerEl = document.querySelector('#timer');
// שימוש ב-querySelectorAll לקבלת אוסף
const buttons = document.querySelectorAll('button'); 

// קריאת Query Parameters (BOM)
const urlParams = new URLSearchParams(window.location.search);
const currentLevel = parseInt(urlParams.get('level')) || 1;
const playerName = sessionStorage.getItem('currentPlayer') || 'שחקן אנונימי';

let activeViruses = [];
let particles = [];
let score = 0;
let health = 100;
let timeLeft = 60;
let gameActive = true;
let currentInput = "";
let spawnTimer;
let countdownTimer;

// הגדרת קנבס
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

/**
 * מפעיל את תהליך המשחק והטיימרים
 */
const initGame = () => {
    // הוספת Class לכל הכפתורים כהדגמה
    buttons.forEach(btn => btn.classList.add('active-btn'));
    
    // יצירת מילים
    const spawnVirus = () => {
        if (!gameActive) return;
        const config = levels[currentLevel];
        const word = config.wordList[Math.floor(Math.random() * config.wordList.length)];
        
        activeViruses.push({
            text: word,
            x: Math.random() * (canvas.width - 200) + 100,
            y: -30,
            speed: config.minSpeed + (score / 1000),
            color: config.color,
            id: Date.now() // תכונה נוספת לאובייקט
        });
        spawnTimer = setTimeout(spawnVirus, config.spawnRate);
    };

    // תזמון פונקציה: טיימר שיורד
    countdownTimer = setInterval(() => {
        if (!gameActive) return;
        timeLeft--;
        timerEl.textContent = timeLeft;
        if (timeLeft <= 0) endGame();
    }, 1000);

    spawnVirus();
    animate();
};

/**
 * פונקציה לבדיקת המילה שהוקלדה
 */
const checkWord = () => {
    // 1. בדיקת בונוס פצצה (פונקציית מערך בסיסית - includes)
    if (currentInput.includes("פצצה")) {
        activeViruses.forEach(v => createExplosion(v.x, v.y, "#ffffff"));
        activeViruses = [];
        updateScore(50);
        currentInput = "";
        currentTextEl.textContent = currentInput; // איפוס הטקסט במסך
        return;
    }

    // 2. בדיקת בונוס תיקון חיים
    if (currentInput.includes("תיקון")) {
        // הוספת 20 נקודות חיים, אך לא יותר מ-100
        health = Math.min(health + 20, 100); 
        healthEl.value = health; // עדכון בר החיים במסך
        updateScore(5); // בונוס קטן של נקודות
        currentInput = "";
        currentTextEl.textContent = currentInput; // איפוס הטקסט במסך
        return;
    }

    // 3. בדיקת וירוסים רגילים (פונקציית מערך מתקדמת - findIndex)
    const index = activeViruses.findIndex(v => v.text === currentInput);
    if (index !== -1) {
        // אם נמצאה התאמה - פיצוץ הוירוס!
        createExplosion(activeViruses[index].x, activeViruses[index].y, activeViruses[index].color);
        activeViruses.splice(index, 1);
        updateScore(10);
        currentInput = "";
        currentTextEl.textContent = currentInput; // איפוס הטקסט במסך
    }
};
/**
 * יצירת פיצוץ
 * @param {number} x 
 * @param {number} y 
 * @param {string} color 
 */
const createExplosion = (x, y, color) => {
    for (let i = 0; i < 30; i++) particles.push(new Particle(x, y, color));
};

/**
 * עדכון ניקוד בעזרת פרמטר ברירת מחדל (Default parameter)
 * @param {number} points 
 */
const updateScore = (points = 10) => {
    score += points;
    scoreEl.textContent = score;
};

/**
 * לולאת האנימציה המרכזית
 */
const animate = () => {
    if (!gameActive) return;
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // טיפול בחלקיקים - שימוש בפונקציית מערך מתקדמת (filter)
    particles.forEach(p => { p.update(); p.draw(ctx); });
    particles = particles.filter(p => p.life > 0);

    ctx.globalAlpha = 1;
    
    // שימוש ב-Spread Operator לאובייקטים/מערכים
    const virusesToDraw = [...activeViruses];
    
    virusesToDraw.forEach((v, index) => {
        v.y += v.speed;
        ctx.fillStyle = v.color;
        ctx.font = "bold 28px 'Segoe UI'";
        ctx.fillText(v.text, v.x, v.y);

        if (v.y > canvas.height - 50) {
            health -= 15;
            healthEl.value = health;
            activeViruses.splice(index, 1);
            if (health <= 0) endGame();
        }
    });

    requestAnimationFrame(animate);
};

/**
 * סיום המשחק ושמירת נתונים
 */
const endGame = () => {
    gameActive = false;
    clearTimeout(spawnTimer);
    clearInterval(countdownTimer);
    
    const gameOverScreen = document.querySelector('#game-over');
    gameOverScreen.style.display = 'block';
    
    // גישה לאחים (BOM/DOM Context)
    const finalScoreEl = gameOverScreen.querySelector('h2').firstElementChild;
    finalScoreEl.textContent = score;

    saveHighScore(playerName, score);
};

// הוספת אירועי מקלדת
// הוספת אירועי מקלדת
window.addEventListener('keydown', (e) => {
    if (!gameActive) return;
    
    // פונקציית מחרוזת (slice) למחיקת אות
    if (e.key === "Backspace") {
        currentInput = currentInput.slice(0, -1);
    } 
    // אם רוצים עדיין לאפשר Enter כדי לנקות את השורה במקרה של טעות הקלדה
    else if (e.key === "Enter" || e.key === " ") {
        currentInput = ""; 
    } 
    // הוספת האות שהוקלדה
    else if (e.key.length === 1) {
        currentInput += e.key;
    }
    
    currentTextEl.textContent = currentInput;
    
    // קריאה לבדיקת המילה בכל שינוי בהקלדה! (פיצוץ אוטומטי)
    checkWord();
});

// אירוע נוסף (scroll) כנדרש 
window.addEventListener('scroll', () => {
    if (gameActive) window.scrollTo(0, 0);
});

// כפתורי סיום וניווט - שינוי תכונות דינאמי
document.querySelector('#restart-btn').addEventListener('click', () => window.location.reload());
document.querySelector('#scores-btn').addEventListener('click', () => window.location.href = 'scores.html');
document.querySelector('#quit-btn').addEventListener('click', () => window.history.back());

initGame();