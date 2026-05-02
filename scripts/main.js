/**
 * @file main.js - ניהול דף הכניסה, אימות נתוני המשתמש והעברת רמות
 * @author [השם שלך]
 */

/**
 * מאתחל את מאזיני האירועים בטעינת ה-DOM
 */
document.addEventListener('DOMContentLoaded', () => {
    const startForm = document.querySelector('#player-form');
    const inputName = document.querySelector('#player-name');

    if (startForm) {
        /**
         * מטפל באירוע שליחת הטופס, מבצע אימות ומעביר למשחק
         * @param {Event} event - אובייקט האירוע
         */
        startForm.addEventListener('submit', (event) => {
            event.preventDefault(); // מניעת רענון הדף

            const playerName = inputName.value.trim();
            const selectedLevel = document.querySelector('#level-select').value;

            // אימות בעזרת RegExp (אותיות, מספרים ורווחים בלבד)
            const nameRegex = /^[א-תa-zA-Z0-9\s]+$/;

            if (!nameRegex.test(playerName) || playerName.length < 2) {
                showError("נא להזין שם תקין (לפחות 2 תווים)");
                return;
            }

            // שמירת שם השחקן לשימוש בדף הבא (BOM)
            sessionStorage.setItem('currentPlayer', playerName);

            // מעבר לדף המשחק - הנתיב המעודכן לתוך תיקיית pages
            window.location.href = `pages/game.html?level=${selectedLevel}`;
        });
    }
});

/**
 * מציג הודעת שגיאה דינאמית על המסך
 * @param {string} message - תוכן ההודעה
 */
const showError = (message) => {
    const errorDiv = document.createElement('div');
    errorDiv.textContent = message;
    errorDiv.style.color = "#ff4444";
    errorDiv.style.marginTop = "10px";
    document.querySelector('#player-form').appendChild(errorDiv);
    setTimeout(() => errorDiv.remove(), 2500);
};