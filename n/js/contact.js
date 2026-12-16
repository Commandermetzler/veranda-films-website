/* Kontakt: Dankeschön nach FormSubmit (?sent=1), Vorauswahl (?need=film), Uhrzeit auf Bali */
(() => {
  const q = new URLSearchParams(location.search), f = document.getElementById('write');
  if (q.get('sent') === '1') { f.querySelector('[data-felder]').hidden = true; const o = f.querySelector('[data-ok]'); o.hidden = false; o.focus(); }
  if (q.get('need') === 'film') f.querySelector('[value="Film"]').checked = true;
  // E-Mail ODER Telefon reicht
  const m = f.elements.email, t = f.elements.phone, h = f.querySelector('[data-hint]');
  const pr = () => { const ok = m.value.trim() || t.value.trim(); m.setCustomValidity(ok ? '' : 'Please leave an email or a phone number, so we can answer you.'); if (ok) h.classList.remove('warn'); t.setCustomValidity(t.validity.patternMismatch ? 'Please enter at least 8 digits.' : ''); };
  [m, t].forEach(e => e.addEventListener('input', pr)); pr(); m.addEventListener('invalid', () => h.classList.add('warn'));
  if (q.get('need') === 'more') f.querySelector('[value="Something else"]').checked = true;
  const u = document.querySelector('[data-uhr]');
  u.querySelector('b').textContent = new Intl.DateTimeFormat('en-AU', { timeZone: 'Asia/Makassar', hour: 'numeric', minute: '2-digit' }).format(new Date()); u.hidden = false;
})();
