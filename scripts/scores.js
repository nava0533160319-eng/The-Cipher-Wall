/**
 * @file scores.js - טעינה והצגה דינאמית של טבלת השיאים מה-LocalStorage
 * @author [nava]
 */
document.addEventListener('DOMContentLoaded', () => {
    const tbody = document.querySelector('#scores-body');
    const scores = JSON.parse(localStorage.getItem('highScores')) || [];

    // שימוש בפונקציית מערך מתקדמת (map) ו-forEach ליצירת טבלה
    if (scores.length === 0) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.setAttribute('colspan', '3'); // שינוי מאפיין (Attribute)
        td.textContent = "אין שיאים עדיין.";
        td.style.textAlign = "center";
        tr.appendChild(td);
        tbody.appendChild(tr);
    } else {
        scores.forEach(scoreData => {
            const tr = document.createElement('tr');
            
            const tdName = document.createElement('td');
            tdName.textContent = scoreData.name;
            
            const tdScore = document.createElement('td');
            tdScore.textContent = scoreData.score;
            
            const tdDate = document.createElement('td');
            tdDate.textContent = scoreData.date;
            
            tr.appendChild(tdName);
            tr.appendChild(tdScore);
            tr.appendChild(tdDate);
            
            tbody.appendChild(tr);
        });
    }

    // חזרה אחורה (BOM - History)
    document.querySelector('#back-btn').addEventListener('click', () => {
        window.history.back();
    });
});