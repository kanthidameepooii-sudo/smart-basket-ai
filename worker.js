export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGIN || '').split(',').map(s => s.trim()).filter(Boolean);
    const corsOrigin = allowed.includes(origin) ? origin : '';
    const headers = { 'Access-Control-Allow-Origin': corsOrigin, 'Access-Control-Allow-Methods': 'POST, GET, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Vary': 'Origin' };
    if (request.method === 'OPTIONS') return new Response(null, { headers });
    if (!corsOrigin) return new Response('Origin not allowed', { status: 403 });
    const url = new URL(request.url);
    if (request.headers.get('Authorization') !== 'Bearer ' + env.UPLOAD_TOKEN) return new Response('Unauthorized', { status: 401, headers });
    if (request.method === 'POST' && url.pathname === '/upload') {
      const form = await request.formData(); const file = form.get('image'); const label = String(form.get('label') || '').trim();
      if (!(file instanceof File) || !file.type.startsWith('image/') || !label) return new Response('Invalid image or label', { status: 400, headers });
      if (file.size > 8 * 1024 * 1024) return new Response('Image too large (max 8 MB)', { status: 413, headers });
      const safe = label.replace(/[^\\p{L}\\p{N}_-]+/gu, '_').slice(0, 80);
      const key = safe + '/' + Date.now() + '-' + crypto.randomUUID() + '.jpg';
      await env.DATASET_BUCKET.put(key, file.stream(), { httpMetadata: { contentType: file.type }, customMetadata: { label: safe } });
      return Response.json({ ok: true, key }, { headers });
    }
    if (request.method === 'GET' && url.pathname === '/list') {
      const listed = await env.DATASET_BUCKET.list({ prefix: url.searchParams.get('label') || '', limit: 1000 });
      return Response.json({ objects: listed.objects.map(o => ({ key: o.key, size: o.size, uploaded: o.uploaded })) }, { headers });
    }
    return new Response('Not found', { status: 404, headers });
  }
}