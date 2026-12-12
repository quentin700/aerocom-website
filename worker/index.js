// Worker Cloudflare : sert le site statique (dist/) et traite les formulaires.
// POST /api/contact → vérification anti-spam (Turnstile) → email via Microsoft Graph
// depuis la boîte partagée info@aerocom.be (même circuit que WPO365 sur l'ancien WordPress).
//
// Variables (wrangler.jsonc) : MS_TENANT_ID, MS_CLIENT_ID, MAIL_FROM, MAIL_TO
// Secrets (dashboard Cloudflare) : MS_CLIENT_SECRET, TURNSTILE_SECRET

const LABELS = {
  nl: { name: 'Naam', company: 'Firma', email: 'E-mail', department: 'Specifieke afdeling', message: 'Bericht', date: 'Datum', page: 'Pagina URL', ua: 'User agent', ip: 'Externe IP', form: 'Formulier' },
  fr: { name: 'Nom', company: 'Société', email: 'E-mail', department: 'Département spécifique', message: 'Message', date: 'Date', page: 'URL de la page', ua: 'User agent', ip: 'IP externe', form: 'Formulaire' },
  en: { name: 'Name', company: 'Company', email: 'E-mail', department: 'Specific department', message: 'Message', date: 'Date', page: 'Page URL', ua: 'User agent', ip: 'Remote IP', form: 'Form' },
};
const DEPARTMENTS = ['Consultant', 'Technical manager', 'Administration', 'Billing'];

// Pages de contenu en relecture (générées par scripts/drafts.mjs au build) : servies uniquement
// avec le lien de preview `?preview=<PREVIEW_KEY>` (dépose un cookie valable 30 jours), sinon 404.
import drafts from './drafts.json';
const PREVIEW_COOKIE = 'aerocom_preview';

let tokenCache = { value: null, exp: 0 };

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

async function verifyTurnstile(env, token, ip) {
  if (!env.TURNSTILE_SECRET) return true; // pas encore configuré : seul le pot de miel protège
  if (!token) return false;
  const body = new FormData();
  body.append('secret', env.TURNSTILE_SECRET);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
  const d = await r.json();
  return d.success === true;
}

async function graphToken(env) {
  if (tokenCache.value && Date.now() < tokenCache.exp) return tokenCache.value;
  const r = await fetch(`https://login.microsoftonline.com/${env.MS_TENANT_ID}/oauth2/v2.0/token`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: env.MS_CLIENT_ID,
      client_secret: env.MS_CLIENT_SECRET,
      scope: 'https://graph.microsoft.com/.default',
      grant_type: 'client_credentials',
    }),
  });
  const d = await r.json();
  if (!r.ok || !d.access_token) throw new Error(`Token Microsoft refusé (secret reçu : ${(env.MS_CLIENT_SECRET || '').length} caractères) :${d.error || r.status} ${d.error_description || ''}`);
  tokenCache = { value: d.access_token, exp: Date.now() + (d.expires_in - 120) * 1000 };
  return d.access_token;
}

async function sendMail(env, { subject, html, replyTo }) {
  const token = await graphToken(env);
  const r = await fetch(`https://graph.microsoft.com/v1.0/users/${encodeURIComponent(env.MAIL_FROM)}/sendMail`, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      message: {
        subject,
        body: { contentType: 'HTML', content: html },
        toRecipients: [{ emailAddress: { address: env.MAIL_TO } }],
        replyTo: replyTo ? [{ emailAddress: replyTo }] : [],
      },
      saveToSentItems: false,
    }),
  });
  if (r.status !== 202) throw new Error(`Envoi Microsoft Graph refusé : ${r.status} ${await r.text()}`);
}

async function handleContact(request, env) {
  let f;
  try { f = await request.formData(); } catch { return json({ ok: false, error: 'invalid' }, 400); }
  const get = (k, max = 200) => String(f.get(k) ?? '').trim().slice(0, max);

  // Pot de miel : champ invisible rempli = robot. On répond « ok » sans rien envoyer.
  if (get('website')) return json({ ok: true });

  const lang = ['nl', 'fr', 'en'].includes(get('lang')) ? get('lang') : 'nl';
  const form = get('form') === 'contact' ? 'contact' : 'short';
  const data = {
    name: get('name'),
    company: get('company'),
    email: get('email', 254),
    department: get('department'),
    message: get('message', 5000),
  };
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email);
  if (!data.name || !emailOk || !data.message) return json({ ok: false, error: 'required' }, 400);
  if (form === 'contact' && !DEPARTMENTS.includes(data.department)) return json({ ok: false, error: 'required' }, 400);

  const ip = request.headers.get('cf-connecting-ip') || '';
  if (!(await verifyTurnstile(env, get('cf-turnstile-response', 2048), ip))) return json({ ok: false, error: 'captcha' }, 400);

  const L = LABELS[lang];
  const rows = [
    [L.name, data.name],
    [L.company, data.company],
    [L.email, data.email],
    ...(form === 'contact' ? [[L.department, data.department]] : []),
    [L.message, data.message],
  ];
  const now = new Date().toLocaleString('nl-BE', { timeZone: 'Europe/Brussels' });
  const meta = [
    [L.form, form === 'contact' ? 'Contact' : 'Footer'],
    [L.date, now],
    [L.page, get('page', 500)],
    [L.ua, request.headers.get('user-agent') || ''],
    [L.ip, ip],
  ];
  const fmt = (list) => list.map(([k, v]) => `<p><strong>${esc(k)}:</strong> ${esc(v).replace(/\n/g, '<br>')}</p>`).join('');
  const html = `${fmt(rows)}<hr>${fmt(meta)}`;

  try {
    await sendMail(env, { subject: 'Nouveau message de "Aerocom"', html, replyTo: { address: data.email, name: data.name } });
  } catch (e) {
    console.error('ERREUR FORMULAIRE: ' + (e && e.message ? e.message : e));
    return json({ ok: false, error: 'send' }, 502);
  }
  return json({ ok: true });
}

function cookieValue(request, name) {
  const m = (request.headers.get('cookie') || '').match(new RegExp('(?:^|;\\s*)' + name + '=([^;]*)'));
  return m ? decodeURIComponent(m[1]) : '';
}

async function handleDraft(request, env, url) {
  const key = env.PREVIEW_KEY || '';
  const given = url.searchParams.get('preview');
  if (key && given === key) {
    // Lien de preview : on mémorise la clé dans un cookie et on retire le paramètre de l'URL.
    url.searchParams.delete('preview');
    return new Response(null, {
      status: 302,
      headers: {
        location: url.toString(),
        'set-cookie': `${PREVIEW_COOKIE}=${encodeURIComponent(key)}; Path=/; Max-Age=2592000; Secure; HttpOnly; SameSite=Lax`,
        'cache-control': 'no-store',
      },
    });
  }
  if (key && cookieValue(request, PREVIEW_COOKIE) === key) {
    const r = await env.ASSETS.fetch(request);
    const h = new Headers(r.headers);
    h.set('x-robots-tag', 'noindex, nofollow');
    h.set('cache-control', 'no-store');
    return new Response(r.body, { status: r.status, headers: h });
  }
  // Sans clé : même réponse qu'une page inexistante.
  const nf = await env.ASSETS.fetch(new Request(new URL('/__preview_404__/', url).toString(), { headers: request.headers }));
  return new Response(nf.body, { status: 404, headers: nf.headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/contact') {
      if (request.method !== 'POST') return json({ ok: false, error: 'method' }, 405);
      return handleContact(request, env);
    }
    const path = url.pathname.endsWith('/') ? url.pathname : url.pathname + '/';
    if (drafts.includes(path)) return handleDraft(request, env, url);
    return env.ASSETS.fetch(request);
  },
};
