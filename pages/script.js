const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const healthEl = document.getElementById('health');
const currentTextEl = document.getElementById('current-text');

const words = ["מחשב", "סייבר", "קוד", "אבטחה", "שרת", "נתונים", "רשת", "הגנה", "תוכנה", "מקלדת", "מסך", "בינה", "מידע", "פריצה", "אלגוריתם", "זכרון", "טכנולוגיה", "חיבור", "מהירות", "מערכת", "שפה", "לוגיקה"];

let activeViruses = [];
let particles = [];
let score = 0;
let health = 100;
let gameActive = false;
let currentInput = "";

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// מחלקת חלקיקים לפיצוץ
class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.size = Math.random() * 4 + 2;
        this.speedX = (Math.random() - 0.5) * 10;
        this.speedY = (Math.random() - 0.5) * 10;
        this.life = 1.0; // שקיפות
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
    for (let i = 0; i < 25; i++) {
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
    const word = words[Math.floor(Math.random() * words.length)];
    activeViruses.push({
        text: word,
        x: Math.random() * (canvas.width - 200) + 100,
        y: -30,
        speed: 1.2 + (score / 300)
    });
    setTimeout(spawnVirus, Math.max(500, 1800 - score * 4));
}

window.addEventListener('keydown', (e) => {
    if (!gameActive) return;
    if (e.key === "Backspace") {
        currentInput = currentInput.slice(0, -1);
    } else if (e.key === "Enter" || e.key === " ") {
        checkWord(true);
    } else if (e.key.length === 1) {
        currentInput += e.key;
    }
    currentTextEl.innerText = currentInput;
    checkWord(false);
});

function checkWord(isForced) {
    if (currentInput === "פצצה") {
        activeViruses.forEach(v => createExplosion(v.x, v.y, "#fff"));
        activeViruses = [];
        score += 50;
        currentInput = "";
    } else if (currentInput === "תיקון") {
        health = Math.min(100, health + 20);
        createExplosion(canvas.width / 2, canvas.height / 2, "#00ff41");
        currentInput = "";
    }

    const index = activeViruses.findIndex(v => v.text === currentInput);
    if (index !== -1) {
        createExplosion(activeViruses[index].x, activeViruses[index].y, "#00ff41");
        activeViruses.splice(index, 1);
        score += 10;
        currentInput = "";
    }
    scoreEl.innerText = score;
    healthEl.value = health;
    currentTextEl.innerText = currentInput;
}

function animate() {
    if (!gameActive) return;

    ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // עדכון וציור חלקיקים (זיקוקים)
    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        particles[i].draw();
        if (particles[i].life <= 0) particles.splice(i, 1);
    }
    ctx.globalAlpha = 1;

    // ציור וירוסים
    for (let i = activeViruses.length - 1; i >= 0; i--) {
        let v = activeViruses[i];
        v.y += v.speed;

        ctx.fillStyle = "#00ff41";
        ctx.font = "bold 26px 'Segoe UI'";
        ctx.shadowBlur = 10;
        ctx.shadowColor = "#00ff41";
        ctx.fillText(v.text, v.x, v.y);
        ctx.shadowBlur = 0;

        if (v.y > canvas.height - 50) {
            createExplosion(v.x, v.y, "#ff4444");
            health -= 10;
            activeViruses.splice(i, 1);
            if (health <= 0) endGame();
        }
    }
    requestAnimationFrame(animate);
}

function endGame() {
    gameActive = false;
    document.getElementById('game-over').style.display = 'block';
    document.getElementById('final-score').innerText = score;
}

window.onresize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
