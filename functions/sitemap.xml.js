const root='https://www.mgevent.pl';
export async function onRequest({request,env}) {
  if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405});
  try {
    const res=await env.ASSETS.fetch(new URL('/content/atrakcje.json',request.url));
    if(!res.ok)throw Error('content');
    const data=await res.json();
    const urls=['/','/technika','/dj','/atrakcje','/realizacje','/kontakt','/prywatnosc',...(data.section_1?.cards||[]).filter(c=>c.visible!==false&&typeof c.slug==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(c.slug)).map(c=>'/atrakcje/'+c.slug)];
    return new Response(request.method==='HEAD'?null:'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[...new Set(urls)].map(p=>'<url><loc>'+root+p+'</loc></url>').join('')+'</urlset>',{headers:{'Content-Type':'application/xml; charset=utf-8','Cache-Control':'no-cache'}});
  }catch{return new Response('Sitemap temporarily unavailable',{status:503});}
}
