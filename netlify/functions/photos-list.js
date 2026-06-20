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
  if (event.httpMethod !== 'GET') {
    return { statusCode: 405, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ error: 'method not allowed' }) };
  }

  try {
    const store = photosStore();
    const { blobs } = await store.list({ prefix: 'photo:' });

    const records = await Promise.all(
      blobs.map((b) => store.get(b.key, { type: 'json' }).catch(() => null))
    );

    // Strip private fields (name, phone) before returning to the public page.
    const photos = records
      .filter(Boolean)
      .map((r) => ({
        id: r.id,
        image: r.image,
        caption: r.caption || '',
        votes: r.votes || 0,
        ts: r.ts
      }));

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
