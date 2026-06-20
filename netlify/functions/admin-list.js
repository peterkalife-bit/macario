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

  const { passcode } = body;
  const expected = process.env.ADMIN_PASSCODE;

  if (!expected) {
    // The site owner hasn't set the ADMIN_PASSCODE environment variable yet.
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'no se configuró ADMIN_PASSCODE en Netlify (Site settings > Environment variables)' })
    };
  }

  if (passcode !== expected) {
    return { statusCode: 401, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ error: 'clave incorrecta' }) };
  }

  try {
    const store = photosStore();
    const { blobs } = await store.list({ prefix: 'photo:' });

    const records = await Promise.all(
      blobs.map((b) => store.get(b.key, { type: 'json' }).catch(() => null))
    );

    const photos = records
      .filter(Boolean)
      .sort((a, b) => (b.votes || 0) - (a.votes || 0) || a.ts - b.ts);

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ photos })
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: err.message || 'error interno' })
    };
  }
};
