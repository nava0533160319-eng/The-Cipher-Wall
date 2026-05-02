/**
 * @file utils.js - מחלקות ופונקציות עזר לשמירת נתונים ואפקטים
 */

/**
 * מחלקה המייצגת חלקיק בפיצוץ (בונוס Classes)
 * @class Particle
 */
export class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.size = Math.random() * 4 + 2;
        this.speedX = (Math.random() - 0.5) * 10;
        this.speedY = (Math.random() - 0.5) * 10;
        this.life = 1.0;
        this.decay = Math.random() * 0.02 + 0.015;
    }

    /** עדכון מצב החלקיק */
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.life -= this.decay;
    }

    /** ציור החלקיק על הקנבס */
    draw(ctx) {
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

/**
 * שומר את הניקוד הגבוה ב-LocalStorage
 * @param {string} name - שם השחקן 
 * @param {number} score - הניקוד
 */
export const saveHighScore = (name, score) => {
    let scores = JSON.parse(localStorage.getItem('highScores')) || [];
    const date = new Date().toLocaleDateString().replace(/\./g, '/'); // פונקציית מחרוזת
    
    scores.push({ name, score, date });
    scores.sort((a, b) => b.score - a.score); // מיון מותאם אישית
    
    localStorage.setItem('highScores', JSON.stringify(scores.slice(0, 10)));
};