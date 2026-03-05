const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const healthEl = document.getElementById('health');
const currentTextEl = document.getElementById('current-text');
const levelDisplay = document.getElementById('level-display');

// הגדרות שלבים: מהירות, קצב הופעה, רשימת מילים וניקוד למעבר
const levels = {
    1: { minSpeed: 1.0, spawnRate: 2000, wordList: ["קוד", "רשת", "מסך", "מידע", "שרת","משתנה","תנאי","מערך","אמת","שקר","ממשק","לקוח","גרסה"], scoreToPass: 100, color: "#00ff41" },
    2: { minSpeed: 1.8, spawnRate: 1500, wordList: ["אבטחה", "נתונים", "תוכנה", "מקלדת", "בינה","מחלקה","אובייקט","פונקציה","מחרוזת"], scoreToPass: 300, color: "#00d4ff" },
    3: { minSpeed: 2.5, spawnRate: 1000, wordList: ["אלגוריתם", "טכנולוגיה", "פרוטוקול", "תשתית", "הצפנה","סנכרון","רקורסיה","ארכיטקטורה"], scoreToPass: Infinity, color: "#ff4444" }
};

let currentLevel = 1;
let activeViruses = [];
let particles = [];
let score = 0;
let health = 100;
let gameActive = false;
let currentInput = "";
let levelBannerAlpha = 0; // לשליטה על השקיפות של הודעת מעבר שלב

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// מחלקת חלקיקים לאפקטים של פיצוצים וזיקוקים
class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.size = Math.random() * 4 + 2;
        this.speedX = (Math.random() - 0.5) * 12;
        this.speedY = (Math.random() - 0.5) * 12;
        this.life = 1.0;
        this.decay = Math.random() * 0.02 + 0.015;
    }
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.life -= this.decay;
    }
    draw() {
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

function createExplosion(x, y, color) {
    for (let i = 0; i < 30; i++) {
        particles.push(new Particle(x, y, color));
    }
}

function startGame() {
    document.getElementById('start-screen').style.display = 'none';
    gameActive = true;
    spawnVirus();
    animate();
}

function spawnVirus() {
    if (!gameActive) return;
    const config = levels[currentLevel];
    const word = config.wordList[Math.floor(Math.random() * config.wordList.length)];
    
    activeViruses.push({
        text: word,
        x: Math.random() * (canvas.width - 250) + 100,
        y: -30,
        speed: config.minSpeed + (score / 1000),
        color: config.color
    });
    setTimeout(spawnVirus, config.spawnRate);
}

window.addEventListener('keydown', (e) => {
    if (!gameActive) return;
    if (e.key === "Backspace") {
        currentInput = currentInput.slice(0, -1);
    } else if (e.key === "Enter" || e.key === " ") {
        checkWord();
    } else if (e.key.length === 1) {
        currentInput += e.key;
    }
    currentTextEl.innerText = currentInput;
    checkWord(); // בדיקה בזמן אמת תוך כדי הקלדה
});

function checkWord() {
    // מילות כוח
    if (currentInput === "פצצה") {
        activeViruses.forEach(v => createExplosion(v.x, v.y, "#ffffff"));
        activeViruses = [];
        score += 50;
        currentInput = "";
    } else if (currentInput === "תיקון") {
        health = Math.min(100, health + 20);
        createExplosion(canvas.width / 2, canvas.height / 2, "#00ff41");
        currentInput = "";
    }

    // בדיקת פגיעה בווירוס
    const index = activeViruses.findIndex(v => v.text === currentInput);
    if (index !== -1) {
        createExplosion(activeViruses[index].x, activeViruses[index].y, activeViruses[index].color);
        activeViruses.splice(index, 1);
        score += 10;
        currentInput = "";
        checkLevelUp();
    }
    
    updateUI();
}

function checkLevelUp() {
    const nextLevel = currentLevel + 1;
    if (levels[nextLevel] && score >= levels[currentLevel].scoreToPass) {
        currentLevel = nextLevel;
        if (levelDisplay) levelDisplay.innerText = "שלב " + currentLevel;
        showLevelBanner();
    }
}

function showLevelBanner() {
    // יצירת זיקוקים חגיגיים במרכז
    for (let i = 0; i < 5; i++) {
        setTimeout(() => {
            createExplosion(
                canvas.width / 2 + (Math.random() * 200 - 100),
                canvas.height / 2 + (Math.random() * 200 - 100),
                "#ffffff"
            );
        }, i * 150);
    }
    levelBannerAlpha = 1.0; // מפעיל את הציור של הודעת המעבר ב-animate
}

function updateUI() {
    scoreEl.innerText = score;
    healthEl.value = health;
    currentTextEl.innerText = currentInput;
}

function animate() {
    if (!gameActive) return;

    // אפקט טשטוש (Motion Blur)
    ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // ציור ועדכון חלקיקים
    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        particles[i].draw();
        if (particles[i].life <= 0) particles.splice(i, 1);
    }

    ctx.globalAlpha = 1;

    // ציור ועדכון וירוסים
    for (let i = activeViruses.length - 1; i >= 0; i--) {
        let v = activeViruses[i];
        v.y += v.speed;

        ctx.fillStyle = v.color;
        ctx.font = "bold 28px 'Segoe UI'";
        ctx.shadowBlur = 15;
        ctx.shadowColor = v.color;
        ctx.fillText(v.text, v.x, v.y);
        ctx.shadowBlur = 0;

        if (v.y > canvas.height - 50) {
            createExplosion(v.x, v.y, "#ff4444");
            health -= 15;
            activeViruses.splice(i, 1);
            updateUI();
            if (health <= 0) endGame();
        }
    }

    // ציור הודעת מעבר שלב (אם קיימת)
    if (levelBannerAlpha > 0) {
        ctx.save();
        ctx.globalAlpha = levelBannerAlpha;
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 80px 'Segoe UI'";
        ctx.textAlign = "center";
        ctx.shadowBlur = 20;
        ctx.shadowColor = "#ffffff";
        ctx.fillText("רמה " + currentLevel, canvas.width / 2, canvas.height / 2);
        ctx.restore();
        levelBannerAlpha -= 0.01; // העלמה הדרגתית
    }

    requestAnimationFrame(animate);
}

function endGame() {
    gameActive = false;
    document.getElementById('game-over').style.display = 'block';
    document.getElementById('final-score').innerText = score;
}

window.onresize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
};