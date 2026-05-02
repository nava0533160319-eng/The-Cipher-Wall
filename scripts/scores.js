/**
 * @file scores.js - טעינה והצגה דינאמית של טבלת השיאים מה-LocalStorage
 * @author [nava]
 */
document.addEventListener('DOMContentLoaded', () => { // מוסיף אירוע שמבטיח שהקוד ירוץ רק לאחר טעינת ה-DOM, זה חשוב כדי לוודא שכל האלמנטים שאנחנו רוצים לגשת אליהם קיימים לפני שאנחנו מנסים להשתמש בהם
    const tbody = document.querySelector('#scores-body'); // תופס את האלמנט של גוף הטבלה שבו נציג את השיאים ומכניס אותו למשתנה, זה המקום שבו ניצור שורות חדשות עבור כל שיא שנמצא ב-LocalStorage

    // טוען את רשימת השיאים מה-LocalStorage, אם אין נתונים, הוא מאתחל מערך ריק
    const scores = JSON.parse(localStorage.getItem('highScores')) || [];

    // שימוש בפונקציית מערך מתקדמת (map) ו-forEach ליצירת טבלה
    if (scores.length === 0) {// אם אין שיאים, מציג שורה עם הודעה מתאימה
        const tr = document.createElement('tr');// יצירת שורה חדשה בטבלה
        const td = document.createElement('td');// יצירת תא חדש בשורה
        td.setAttribute('colspan', '3'); // שינוי מאפיין (Attribute)// הגדרת colspan ל-3 כדי שהתא יתפרס על כל שלושת העמודות של הטבלה, זה יאפשר להציג את ההודעה במרכז הטבלה בצורה ברורה
        td.textContent = "אין שיאים עדיין.";    // קביעת הטקסט של התא להודעה שמציינת שאין שיאים, זה יידע את המשתמש שאין נתונים להצגה במקום להשאיר את הטבלה ריקה
        td.style.textAlign = "center";// יישור הטקסט למרכז התא כדי שההודעה תיראה מסודרת ומרכזית בתוך הטבלה
        tr.appendChild(td);// הוספת התא לשורה
        tbody.appendChild(tr);// הוספת השורה לגוף הטבלה
    } else {
        scores.forEach(scoreData => { // לולאה שעוברת על כל אובייקט שיא במערך השיאים, עבור כל שיא היא יוצרת שורה חדשה בטבלה וממלאת את התאים עם שם השחקן, הניקוד והתאריך
            const tr = document.createElement('tr');// יצירת שורה חדשה בטבלה עבור כל שיא
            
            const tdName = document.createElement('td');// יצירת תא חדש לשם השחקן
            tdName.textContent = scoreData.name;/// קביעת הטקסט של התא לשם השחקן מהאובייקט שיא
            
            const tdScore = document.createElement('td');
            tdScore.textContent = scoreData.score;
            
            const tdDate = document.createElement('td');
            tdDate.textContent = scoreData.date;
            
            tr.appendChild(tdName);// הוספת תא השם לשורה
            tr.appendChild(tdScore);
            tr.appendChild(tdDate);
            
            tbody.appendChild(tr);// הוספת השורה לגוף הטבלה
        });
    }

    // חזרה אחורה (BOM - History)
    document.querySelector('#back-btn').addEventListener('click', () => {// מוסיף מאזין לאירוע לחיצה על כפתור החזרה, כאשר המשתמש לוחץ על הכפתור, הדפדפן יחזור לדף הקודם בהיסטוריה שלו, זה מאפשר למשתמש לחזור בקלות לדף הקודם (כניסה או משחק) מבלי צורך להגדיר נתיב ספציפי
        window.history.back();// פונקציה שמחזירה את הדפדפן לדף הקודם בהיסטוריה, זה שימושי במיוחד אם המשתמש הגיע לדף הניקוד מדף המשחק או דף הכניסה ורוצה לחזור לשם בקלות
    });
});