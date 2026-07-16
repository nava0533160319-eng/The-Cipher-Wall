/**
 * @file main.js - ניהול דף הכניסה, אימות נתוני המשתמש והעברת רמות
 * @author [nava]
 */

/**
 * מאתחל את מאזיני האירועים בטעינת ה-DOM
 */
document.addEventListener('DOMContentLoaded', () => { //מוסיף אירוע  שמונעת מהדף להתרענן
    const startForm = document.querySelector('#player-form'); //תופס את האלמנט של הטופס ומכניס למשתנה
    const inputName = document.querySelector('#player-name'); //תופס את האלמנט של שדה הקלט של השם ומכניס למשתנה

    if (startForm) {
        /**
         * מטפל באירוע שליחת הטופס, מבצע אימות ומעביר למשחק
         * @param {Event} event - אובייקט האירוע
         */
        startForm.addEventListener('submit', (event) => { // מוסיף מאזין לאירוע שליחת הטופס
            event.preventDefault(); // מניעת רענון הדף

            const playerName = inputName.value.trim(); // קבלת שם השחקן מהקלט והסרת רווחים מיותרים
            const selectedLevel = document.querySelector('#level-select').value;// קבלת הרמה שנבחרה מהתפריט הנפתח

            // אימות בעזרת RegExp (אותיות, מספרים ורווחים בלבד)
            const nameRegex = /^[א-תa-zA-Z0-9\s]+$/; //

            // בדיקת תקינות השם - לפחות 2 תווים וכולל רק תווים חוקיים
            // אם השם לא תקין, מציג הודעת שגיאה ומונע מעבר לדף המשחק
            if (!nameRegex.test(playerName) || playerName.length < 2) { 
                showError("נא להזין שם תקין (לפחות 2 תווים)");
                return;
            }

            // שמירת שם השחקן לשימוש בדף הבא (BOM). נוכל לשלוף אותו בשם המשתנה 'currentPlayer' . 
            // sessionStorage הוא אובייקט שמאפשר לאחסן נתונים זמניים בדפדפן, הנתונים נשמרים רק עד לסגירת הלשונית או הדפדפן.
            sessionStorage.setItem('currentPlayer', playerName);

            // מעבר לדף המשחק - הנתיב המעודכן לתוך תיקיית pages
            // העברת הרמה שנבחרה כפרמטר ב-URL כדי שנוכל להשתמש בה בדף המשחק
            window.location.href = `pages/play.html?level=${selectedLevel}`; 
        });
    }
});