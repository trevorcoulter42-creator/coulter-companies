// Receives the form at sabalstudios.com/start/ and emails it. The message itself is never stored or logged.
// Route: sabalstudios.com/api/contact   Needs: EMAIL (send_email binding), LIMIT (rate limiter, 5 a minute per visitor)
const SITE = 'https://sabalstudios.com';
const TO = 'trevor@sabalstudios.com', FROM = 'forms@sabalstudios.com';
const line = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, ' ').trim().slice(0, n);

export default {
  async fetch(req, env) {
    const json = (req.headers.get('accept') || '').includes('application/json');
    const done = (ok, status) => json
      ? Response.json({ ok }, { status, headers: { 'cache-control': 'no-store' } })
      : new Response(null, { status: 303, headers: { location: `${SITE}/start/#${ok ? 'sent' : 'failed'}` } });

    if (new URL(req.url).pathname !== '/api/contact') return new Response('Not found', { status: 404 });
    if (req.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: { allow: 'POST' } });
    if (req.headers.get('origin') !== SITE) return done(false, 403);
    if (!(Number(req.headers.get('content-length')) <= 40000)) return done(false, 413);

    const ip = req.headers.get('cf-connecting-ip') || 'unknown';
    if (env.LIMIT && !(await env.LIMIT.limit({ key: ip })).success) return done(false, 429);

    let d;
    try { d = await req.formData(); } catch { return done(false, 400); }
    if (d.get('website')) return done(true, 200); // only bots fill the hidden box

    const name = line(d.get('name'), 100), email = line(d.get('email'), 200);
    const message = String(d.get('message') ?? '').replace(/\r\n?/g, '\n').trim().slice(0, 5000);
    const from = line(d.get('from'), 30).toLowerCase().replace(/[^a-z0-9-]/g, '') || 'direct';
    if (!name || !message || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email)) return done(false, 400);

    try {
      await env.EMAIL.send({
        to: TO,
        from: { email: FROM, name: 'Sabal Studios site' },
        replyTo: { email, name },
        subject: `New project from ${name} [${from}]`,
        text: `${message}\n\n${name}\n${email}\n\nCame from: ${from}`,
      });
    } catch (e) {
      console.error('send failed', e?.code || 'unknown'); // the code only, never the message
      return done(false, 502);
    }
    return done(true, 200);
  },
};
