/* מדריך הטסט – מונה התקדמות. בלי שמירה, בלי שליחה. */
(() => {
  const boxes = [...document.querySelectorAll('input[data-check]')];
  const cnt = document.getElementById('gCount'), bar = document.getElementById('gBar'), msg = document.getElementById('gMsg'), hint = document.getElementById('gHint');
  if (!boxes.length || !cnt) return;
  const hint0 = hint ? hint.textContent : '';
  const upd = () => {
    const n = boxes.filter(b => b.checked).length, t = boxes.length;
    cnt.textContent = n;
    bar.style.width = Math.round(n / t * 100) + '%';
    msg.textContent = n === 0 ? 'עדיין לא סימנתם כלום. מתחילים מהמסמכים.'
      : n < t ? 'יפה, ממשיכים. כל פריט שלא סימנתם שווה בדיקה לפני הטסט.'
      : 'כל הפריטים סומנו. כדי להיות בטוחים, אפשר לתאם בדיקה מקצועית לפני ההגשה.';
    if (hint) hint.textContent = n === t ? 'סימנתם הכול? בדיקה מקצועית של 27 נקודות סוגרת את הפינות שלא רואים מבחוץ.' : hint0;
  };
  boxes.forEach(b => b.addEventListener('change', upd));
  upd();
})();
