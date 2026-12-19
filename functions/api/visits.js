const headers = {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'};
const reply = (data,status=200) => new Response(JSON.stringify(data),{status,headers});

export async function onRequest({request,env}) {
  if (request.method !== 'POST') return new Response(null,{status:405,headers:{...headers,Allow:'POST'}});
  const origin = new URL(request.url).origin;
  if (!['https://www.mgevent.pl','https://mgevent.pl'].includes(origin)) return reply({error:'not production'},403);
  if (request.headers.get('Origin') !== origin) return reply({error:'forbidden'},403);
  const site = request.headers.get('Sec-Fetch-Site');
  if (site && site !== 'same-origin') return reply({error:'forbidden'},403);
  if (!env.VISITS_DB) return reply({error:'unavailable'},503);
  try {
    // Atomic increment: one shared total across all pages and visitors.
    // No browser ID, IP address, cookies, or personal data are stored here.
    const result = await env.VISITS_DB.prepare(
      'INSERT INTO page_views (id, total) VALUES (1, 1) ON CONFLICT(id) DO UPDATE SET total = total + 1 RETURNING total'
    ).first();
    if (!Number.isSafeInteger(result?.total)) return reply({error:'unavailable'},503);
    return reply({count:result.total});
  } catch {
    return reply({error:'unavailable'},503);
  }
}
