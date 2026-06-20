import { getStore } from '@netlify/blobs';

// Manual fallback in case Netlify's automatic Blobs context isn't injected
// (a known issue on some sites). If NETLIFY_BLOBS_SITE_ID / NETLIFY_BLOBS_TOKEN
// are set, use them explicitly; otherwise rely on Netlify's auto-detection.
function photosStore() {
  const opts = { name: 'macario-photos', consistency: 'strong' };
  if (process.env.NETLIFY_BLOBS_SITE_ID && process.env.NETLIFY_BLOBS_TOKEN) {
    opts.siteID = process.env.NETLIFY_BLOBS_SITE_ID;
    opts.token = process.env.NETLIFY_BLOBS_TOKEN;
  }
  return getStore(opts);
}

const MAX_IMAGE_CHARS = 4 * 1024 * 1024; // ~4MB safety cap on the base64 image string

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ error: 'method not allowed' }) };
  }

  let body;
  try {
    body = JSON.parse(event.body || '{}');
  } catch (e) {
    return { statusCode: 400, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ error: 'JSON inválido' }) };
  }

  const { image, caption, name, phone } = body;

  if (!image || typeof image !== 'string' || !image.startsWith('data:image/')) {
    return { statusCode: 400, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ error: 'falta la foto' }) };
  }
  if (image.length > MAX_IMAGE_CHARS) {
    return { statusCode: 400, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ error: 'la foto es demasiado grande' }) };
  }
  if (!name || !String(name).trim()) {
    return { statusCode: 400, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ error: 'falta el nombre' }) };
  }
  if (!phone || !String(phone).trim()) {
    return { statusCode: 400, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ error: 'falta el teléfono' }) };
  }

  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const record = {
    id,
    image,
    caption: String(caption || '').slice(0, 120),
    name: String(name).trim().slice(0, 60),
    phone: String(phone).trim().slice(0, 20),
    votes: 0,
    ts: Date.now()
  };

  try {
    const store = photosStore();
    await store.setJSON('photo:' + id, record);

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ok: true, id })
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: err.message || 'error interno' })
    };
  }
};
