// Edge cache helper (Cloudflare Cache API, free). Shared between all users, so
// 30 kids looking at AAPL cost one upstream API call, not 30.

export async function cached(request, ctx, ttlSeconds, producer) {
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const url = new URL(request.url);
  url.searchParams.sort();
  const key = new Request(url.toString(), { method: 'GET' });

  if (cache) {
    const hit = await cache.match(key);
    if (hit) {
      const body = await hit.json();
      return { data: body, cacheHit: true };
    }
  }

  const data = await producer();

  if (cache) {
    const res = new Response(JSON.stringify(data), {
      headers: { 'Content-Type': 'application/json', 'Cache-Control': `public, max-age=${ttlSeconds}` }
    });
    const put = cache.put(key, res);
    if (ctx && ctx.waitUntil) ctx.waitUntil(put);
    else await put;
  }

  return { data, cacheHit: false };
}
