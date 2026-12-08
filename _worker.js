export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/schedule") return env.ASSETS.fetch(request);
    const headers = {"Content-Type": "application/json", "Cache-Control": "no-store"};
    if (request.method !== "GET") return new Response(null, {status: 405, headers: {...headers, Allow: "GET"}});
    try {
      const upstream = new URL("https://sportsguru.st/api/schedule");
      upstream.searchParams.set("_sync", String(Math.floor(Date.now() / 15000)));
      const response = await fetch(upstream, {
        headers: {Accept: "application/json"}, signal: AbortSignal.timeout(12000)
      });
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (!Array.isArray(data?.events) && !Array.isArray(data?.groups)) throw new Error();
      return Response.json(data, {headers});
    } catch {
      return Response.json({error: "Schedule temporarily unavailable"}, {status: 502, headers});
    }
  }
};
