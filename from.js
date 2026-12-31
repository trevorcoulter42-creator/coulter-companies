/* remembers which link brought someone here (?from=google), for this visit only */
(() => {
  // the form only answers on the plain address, so www visitors move over first
  if (location.hostname === 'www.sabalstudios.com') return location.replace(location.href.replace('//www.', '//'));
  const q = new URLSearchParams(location.search), clean = s => (s || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 30);
  let from = clean(q.get('from') || q.get('utm_source'));
  try { if (from) sessionStorage.setItem('from', from); else from = clean(sessionStorage.getItem('from')); } catch {}
  if (!from) return;
  const f = document.querySelector('input[name=from]'); if (f) f.value = from;
  // storage can be blocked, so the link to the form carries it too
  document.querySelectorAll('a[href="/start/"]').forEach(a => a.href = '/start/?from=' + from);
})();
