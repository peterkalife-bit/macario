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

  const { id } = body;
  if (!id || typeof id !== 'string') {
    return { statusCode: 400, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ error: 'falta el id de la foto' }) };
  }

  try {
    const store = photosStore();
    const key = 'photo:' + id;
    const record = await store.get(key, { type: 'json' });

    if (!record) {
      return { statusCode: 404, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ error: 'foto no encontrada' }) };
    }

    record.votes = (record.votes || 0) + 1;
    await store.setJSON(key, record);

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ok: true, votes: record.votes })
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: err.message || 'error interno' })
    };
  }
};
