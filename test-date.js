/* מתי הטסט שלי? – כלי עזר בצד הלקוח בלבד. לא שולח ולא שומר מידע. */
(() => {
  const form = document.getElementById('tcForm');
  if (!form) return;
  const out = document.getElementById('tcOut');
  const dateIn = document.getElementById('tcDate');
  const monthSel = document.getElementById('tcMonth');
  const yearSel = document.getElementById('tcYear');
  const expBox = document.getElementById('tcExpiryBox');
  const regBox = document.getElementById('tcRegBox');
  const WA = 'https://wa.me/972559272777?text=';
  const MONTHS = ['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'];
  const DAY = 86400000;

  const nowY = new Date().getFullYear();
  for (let y = nowY + 1; y >= 1980; y--) {
    const o = document.createElement('option'); o.value = String(y); o.textContent = String(y); yearSel.appendChild(o);
  }

  const mode = () => (form.querySelector('input[name="mode"]:checked') || {}).value || 'expiry';
  const syncMode = () => { const m = mode(); expBox.hidden = m !== 'expiry'; regBox.hidden = m !== 'reg'; };
  form.querySelectorAll('input[name="mode"]').forEach(r => r.addEventListener('change', () => { syncMode(); reset(); }));
  syncMode();

  const day0 = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const pad = n => String(n).padStart(2, '0');
  const fmt = d => pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear();
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

  function reset() { out.innerHTML = '<p>התוצאה תופיע כאן אחרי שתזינו תאריך ותלחצו "בדיקה".</p>'; }
  form.addEventListener('reset', () => setTimeout(() => { syncMode(); reset(); }, 0));

  function icsDate(d) { return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); }
  function downloadIcs(reminder, expiry, title) {
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//autopass//carweb.online//HE', 'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT', 'UID:' + Date.now() + '@carweb.online', 'DTSTAMP:' + stamp,
      'DTSTART;VALUE=DATE:' + icsDate(reminder), 'DTEND;VALUE=DATE:' + icsDate(addDays(reminder, 1)),
      'SUMMARY:' + title, 'DESCRIPTION:תזכורת לתאם בדיקה והכנה לטסט. מועד תום התוקף: ' + fmt(expiry) + '. תיאום בוואטסאפ 055-927-2777 או בטלפון 04-376-7400.',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + title, 'TRIGGER:-PT9H', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'];
    const blob = new Blob([lines.join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'test-reminder.ics';
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  function waLink(label, text) {
    return '<a class="btn btn--wa" target="_blank" rel="noopener" href="' + WA + encodeURIComponent(text) + '">' + label + '</a>';
  }

  function render(expiry, estimate) {
    const today = day0(new Date());
    const days = Math.round((expiry - today) / DAY);
    let cls, status, advice, reminder;
    if (days < 0) {
      cls = 'late'; status = 'תוקף הרישיון עבר';
      advice = 'לפי התאריך שהוזן, תוקף הרישיון כבר עבר. כדאי לתאם בדיקה וטסט בהקדם.';
      reminder = null;
    } else if (days <= 30) {
      cls = 'soon'; status = 'הטסט קרוב';
      advice = days <= 14 ? 'כדאי לתאם עכשיו בדיקה והכנה לטסט.' : 'זה הזמן לתאם בדיקה והכנה לטסט, כדי שיישאר זמן לתקן אם מתגלה ליקוי.';
      reminder = addDays(today, 1);
    } else {
      cls = 'ok'; status = 'יש עוד זמן';
      advice = 'כדאי לתאם בדיקה והכנה לטסט כשבועיים עד חודש לפני המועד.';
      reminder = addDays(expiry, -30);
    }
    const from = addDays(expiry, -30), to = addDays(expiry, -14);
    const big = days < 0 ? Math.abs(days) : days;
    const bigLabel = days < 0 ? (big === 1 ? 'יום מאז תום התוקף' : 'ימים מאז תום התוקף') : days === 0 ? 'היום תום התוקף' : days === 1 ? 'יום נשאר' : 'ימים נשארו';
    let h = '';
    if (estimate) h += '<p><b class="d">אומדן בלבד:</b> לפי חודש העלייה לכביש, חודש הטסט הבא הוא בערך <b class="d">' + MONTHS[expiry.getMonth()] + ' ' + expiry.getFullYear() + '</b>. החישוב לפי סוף החודש. המועד המחייב הוא התאריך ברישיון הרכב.</p>';
    h += '<div class="calc__big">' + (days === 0 ? '' : big + ' ') + '</div><p style="margin-top:4px">' + bigLabel + '</p>';
    h += '<span class="calc__status calc__status--' + cls + '">' + status + '</span>';
    h += '<p>' + (estimate ? 'מועד משוער: ' : 'תום תוקף הרישיון: ') + '<b class="d">' + fmt(expiry) + '</b></p>';
    if (days > 30) h += '<p>מומלץ לתאם בין <b class="d">' + fmt(from) + '</b> ל־<b class="d">' + fmt(to) + '</b>.</p>';
    h += '<p>' + advice + '</p>';
    h += '<div class="calc__btns">';
    if (reminder) h += '<button type="button" class="btn btn--ghost" id="tcIcs">הורדת תזכורת ליומן</button>';
    const waText = 'שלום, הגעתי מהאתר (מתי הטסט שלי?) ואשמח לתאם טסט בשעה. ' + (estimate ? 'מועד משוער לטסט: ' : 'תוקף רישיון הרכב עד: ') + fmt(expiry) + '.';
    h += waLink('תיאום טסט בשעה בוואטסאפ', waText);
    h += '<a class="btn btn--tel" href="tel:043767400" style="background:#fff;color:#0b1016">04-376-7400 · 24/7</a>';
    h += '</div>';
    out.innerHTML = h;
    const b = document.getElementById('tcIcs');
    if (b) b.addEventListener('click', () => downloadIcs(reminder, expiry, 'תזכורת: לתאם בדיקה והכנה לטסט לרכב'));
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (mode() === 'expiry') {
      const v = dateIn.value;
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || '');
      if (!m) { out.innerHTML = '<p class="calc__err">בחרו את תאריך תום התוקף שמופיע ברישיון הרכב.</p>'; dateIn.focus(); return; }
      render(new Date(+m[1], +m[2] - 1, +m[3]), false);
    } else {
      const mo = +monthSel.value, yr = +yearSel.value;
      if (!mo || !yr) { out.innerHTML = '<p class="calc__err">בחרו חודש ושנה של העלייה לכביש.</p>'; return; }
      const today = day0(new Date());
      // סוף חודש העלייה לכביש בשנה הנוכחית; אם כבר עבר – בשנה הבאה
      let end = new Date(today.getFullYear(), mo, 0);
      if (end < today) end = new Date(today.getFullYear() + 1, mo, 0);
      render(end, true);
    }
  });
})();
