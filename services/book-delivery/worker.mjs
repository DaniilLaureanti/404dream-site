const CATALOG = {
  price_1UquEJHxccbq8f4ms3ZK3F9y: {
    title: 'How to Hack Your Brain',
    paymentLink: 'plink_1UquEbHxccbq8f4meaDjzn1T',
    filename: '404dream-brain-en',
    language: 'en',
    files: { pdf: 'brain-en-full.pdf', epub: 'brain-en-full.epub' },
  },
  price_1UqtxPHxccbq8f4moLKBMmAV: {
    title: 'I Made You Up. Now Who Do I Live With?',
    paymentLink: 'plink_1UqtxxHxccbq8f4m1EH3sSGo',
    filename: '404dream-relationships-en',
    language: 'en',
    files: { pdf: 'relationships-en-full.pdf', epub: 'relationships-en-full.epub' },
  },
  price_1UoURQHxccbq8f4mqD93wzD7: {
    title: 'Рождён. А дальше что?',
    paymentLink: 'plink_1UoUSKHxccbq8f4mnDIjhB6Z',
    filename: '404dream-born',
    files: { pdf: 'born-full.pdf', epub: 'born-full.epub' },
  },
  price_1UoSK9Hxccbq8f4m6eoYiyeq: {
    title: 'Я тебя придумал. А жить с кем?',
    paymentLink: 'plink_1UoSKsHxccbq8f4mP4kmbweF',
    filename: '404dream-relationships',
    files: { pdf: 'relationships-full.pdf', epub: 'relationships-full.epub' },
  },
  price_1UoUKOHxccbq8f4mW9qOQfYr: {
    title: 'Мозг. Инструкция по взлому',
    paymentLink: 'plink_1UoUKcHxccbq8f4mVJZPuyNB',
    filename: '404dream-brain',
    files: { pdf: 'brain-full.pdf', epub: 'brain-full.epub' },
  },
};
const HEADERS = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'" };
const html = (s, status = 200, lang = 'ru') => new Response(`<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>404DREAM — книга</title><style>body{font:18px/1.6 system-ui;max-width:38rem;margin:10vh auto;padding:0 1.3rem;background:#111;color:#eee}a{display:inline-block;color:white;background:#583343;padding:.7rem 1rem;margin:.5rem;border-radius:.5rem}</style><main>${s}</main></html>`, { status, headers: { ...HEADERS, 'Content-Type': 'text/html; charset=utf-8' } });
const safe = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function stripe(path, env) {
  const res = await fetch('https://api.stripe.com/v1/' + path, { headers: { Authorization: `Bearer ${env.STRIPE_KEY}` } });
  if (!res.ok) throw new Error('Stripe unavailable');
  return res.json();
}
async function paidOrder(id, env) {
  if (!/^cs_(live|test)_[a-zA-Z0-9]+$/.test(id)) return null;
  const session = await stripe(`checkout/sessions/${encodeURIComponent(id)}?expand[]=line_items`, env);
  if (session.mode !== 'payment' || session.payment_status !== 'paid' || session.livemode !== (env.LIVEMODE === 'true')) return null;
  if (session.line_items?.has_more || session.line_items?.data?.length !== 1) return null;
  const item = session.line_items.data[0];
  if (!Object.hasOwn(CATALOG, item.price?.id) || item.quantity !== 1 || session.payment_link !== CATALOG[item.price.id].paymentLink) return null;
  return { book: CATALOG[item.price.id], email: session.customer_details?.email };
}
async function verifySignature(body, header, secret) {
  const pairs = (header || '').split(',').map(p => p.split('='));
  const ts = pairs.find(p => p[0] === 't')?.[1];
  if (!/^\d+$/.test(ts || '') || Math.abs(Date.now()/1000 - Number(ts)) > 300) return false;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  const bytes = new TextEncoder().encode(ts + '.' + body);
  for (const [, v] of pairs.filter(p => p[0] === 'v1')) {
    if (!/^[a-f0-9]{64}$/i.test(v || '')) continue;
    const sig = Uint8Array.from(v.match(/../g), h => parseInt(h, 16));
    if (await crypto.subtle.verify('HMAC', key, sig, bytes)) return true;
  }
  return false;
}
async function handleWebhook(req, env) {
  const body = await req.text();
  if (body.length > 200000 || !(await verifySignature(body, req.headers.get('Stripe-Signature'), env.STRIPE_WEBHOOK_SECRET))) return new Response('Invalid signature', { status: 400 });
  let event;
  try { event = JSON.parse(body); } catch { return new Response('Invalid event', { status: 400 }); }
  if (!['checkout.session.completed','checkout.session.async_payment_succeeded'].includes(event.type)) return new Response('ok');
  const id = event.data?.object?.id;
  const order = await paidOrder(id, env);
  if (!order) return new Response('not paid');
  if (!order.email) return new Response('Customer email missing', { status: 503 });
  const link = `${env.PUBLIC_ORIGIN}/read?session_id=${encodeURIComponent(id)}`;
  const email = await fetch('https://api.resend.com/emails', { method:'POST', headers:{ 'Authorization':`Bearer ${env.RESEND_KEY}`, 'Content-Type':'application/json', 'Idempotency-Key':`book-delivery/${id}` }, body:JSON.stringify({from:env.EMAIL_FROM, to:[order.email], subject:order.book.language === 'en' ? 'Your 404DREAM ebook' : 'Ваша книга 404DREAM', text:order.book.language === 'en' ? `Thank you for your purchase! Download “${order.book.title}” in PDF and EPUB here: ${link}\n\nPlease save this email.` : `Спасибо за покупку! Скачать книгу «${order.book.title}» в форматах PDF и EPUB можно здесь: ${link}\n\nСохраните это письмо.`}) });
  if (!email.ok) return new Response('Delivery failed', { status: 503 });
  return new Response('ok');
}
export default { async fetch(req, env) {
  try {
    const u = new URL(req.url);
    if (u.pathname === '/webhook' && req.method === 'POST') return await handleWebhook(req, env);
    if (!['/read','/download'].includes(u.pathname) || req.method !== 'GET') return new Response('Not found', {status:404});
    const id = u.searchParams.get('session_id') || '';
    const order = await paidOrder(id, env);
    if (!order) return html('<h1>Оплата ещё не подтверждена</h1><p>Если платёж обрабатывается, откройте эту страницу позже.</p>',403);
    if (u.pathname === '/read') {
      const base = `/download?session_id=${encodeURIComponent(id)}&format=`;
      return order.book.language === 'en'
        ? html(`<h1>${safe(order.book.title)}</h1><p>Thank you for your purchase! Save the link to this page.</p><a href="${safe(base)}pdf">Download PDF</a><a href="${safe(base)}epub">Download EPUB</a>`, 200, 'en')
        : html(`<h1>${safe(order.book.title)}</h1><p>Спасибо за покупку! Сохраните ссылку на эту страницу.</p><a href="${safe(base)}pdf">Скачать PDF</a><a href="${safe(base)}epub">Скачать EPUB</a>`);
    }
    const format = u.searchParams.get('format');
    if (!Object.hasOwn(order.book.files, format)) return new Response('Not found',{status:404});
    const object = await env.BOOKS.get(order.book.files[format]);
    if (!object) return new Response('File unavailable',{status:503});
    return new Response(object.body, { headers: { ...HEADERS, 'Content-Type': format === 'pdf' ? 'application/pdf' : 'application/epub+zip', 'Content-Disposition':`attachment; filename="${order.book.filename}.${format}"` } });
  } catch { return new Response('Temporary error', {status:503,headers:HEADERS}); }
} };

