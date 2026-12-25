const SHELL = "<!DOCTYPE html>\n<html lang=\"pl\"><head><meta charset=\"utf-8\"/><meta content=\"width=device-width, initial-scale=1\" name=\"viewport\"/><title>%%TITLE%%</title><meta content=\"%%DESCRIPTION%%\" name=\"description\"/><meta content=\"#101014\" name=\"theme-color\"/><link href=\"%%CANONICAL%%\" rel=\"canonical\"/><link href=\"/assets/logo.webp\" rel=\"icon\"/><link href=\"/style.css?v=46\" rel=\"stylesheet\"/><script defer=\"\" src=\"/app.js\"></script><script defer=\"True\" src=\"/cms.js?v=46\"></script><script defer src=\"/visit-counter.js?v=1\"></script></head><body data-attraction-detail><header><a class=\"brand\" href=\"/index.html\"><img alt=\"MG EVENT\" src=\"/assets/logo.webp\"/><span>MG EVENT<small>SCENA • ŚWIATŁO • DŹWIĘK</small></span></a><button aria-controls=\"nav\" aria-expanded=\"false\" id=\"menu\">☰ Menu</button><nav id=\"nav\"><a href=\"/index.html\">Start</a><a href=\"/technika.html\">Technika estradowa</a><a href=\"/dj\">DJ i imprezy</a><a aria-current=\"page\" href=\"/atrakcje\">Atrakcje eventowe</a><a href=\"/realizacje.html\">Realizacje</a><a href=\"/kontakt.html\">Kontakt</a></nav><a class=\"button desktop\" href=\"/kontakt.html\">Zapytaj o wycenę</a></header><main>%%MAIN%%</main><footer><strong>MG EVENT</strong><p>MGEVENT Maciej Góźdź · Wielkopolska i okolice</p><a href=\"tel:+48577701886\">577 701 886</a> · <a href=\"mailto:info@mgevent.pl\">info@mgevent.pl</a> · <a href=\"https://www.facebook.com/profile.php?id=61576180883328\">Facebook</a><p><a href=\"/index.html#opinie\">Opinie klientów</a> · <a href=\"/prywatnosc.html\">Prywatność</a></p><small class=\"visit-counter\" hidden>Wyświetlenia strony: <span data-visit-count></span></small></footer><aside class=\"mobilebar\" aria-label=\"Szybki kontakt\"><a href=\"tel:+48577701886\"><i aria-hidden=\"true\">☎︎</i><span>Zadzwoń</span></a><a href=\"https://m.me/61576180883328\"><i aria-hidden=\"true\">◉</i><span>Messenger</span></a><a href=\"https://www.facebook.com/profile.php?id=61576180883328\"><i class=\"fb-icon\" aria-hidden=\"true\">f</i><span>Facebook</span></a><a href=\"mailto:info@mgevent.pl\"><i aria-hidden=\"true\">✉︎</i><span>E-mail</span></a><a href=\"/kontakt.html\"><i aria-hidden=\"true\">↗</i><span>Wycena</span></a></aside><dialog id=\"viewer\"><button aria-label=\"Zamknij zdjęcie\">×</button><img alt=\"\"/></dialog></body></html>";
const SITE = 'https://www.mgevent.pl';
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slugOk = s => typeof s === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);
function asset(v) {
  if(typeof v !== 'string' || !v.trim()) return '';
  try { const u = new URL(v, SITE + '/'); return ['https:','http:'].includes(u.protocol) ? (u.origin===SITE ? u.pathname+u.search : u.href) : ''; } catch {return '';}
}
function video(v) {
  try {
    const u = new URL(v);
    const id = u.hostname==='youtu.be'?u.pathname.slice(1):['www.youtube.com','youtube.com','m.youtube.com'].includes(u.hostname)?(u.searchParams.get('v') || u.pathname.match(/^\/(?:shorts|embed)\/([\w-]{11})$/)?.[1]):'';
    return /^[\w-]{11}$/.test(id || '') ? '<iframe class="service-video" loading="lazy" title="Film z atrakcji" allowfullscreen src="https://www.youtube-nocookie.com/embed/'+id+'"></iframe>' : '';
  } catch {return '';}
}
const response = (body,status=200,head=false) => new Response(head?null:body,{status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'}});
function render(main,title,description,canonical) {
  const values = {MAIN:main,TITLE:esc(title),DESCRIPTION:esc(description),CANONICAL:esc(canonical)};
  return SHELL.replace(/%%(MAIN|TITLE|DESCRIPTION|CANONICAL)%%/g,(_,k)=>values[k]);
}
export async function onRequest({request,env,params}) {
  if(!['GET','HEAD'].includes(request.method)) return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
  const head=request.method==='HEAD', slug=params.slug;
  try {
    const r=await env.ASSETS.fetch(new URL('/content/atrakcje.json',request.url));
    if(!r.ok) throw Error('content');
    const data=await r.json();
    const cards=(data.section_1?.cards||[]).filter(c=>c.visible!==false && slugOk(c.slug));
    const c=slugOk(slug)&&cards.find(c=>c.slug===slug);
    if(!c) return response(render('<section class="wrap intro"><h1>Nie znaleziono atrakcji</h1><a class="button" href="/atrakcje">Wróć do atrakcji</a></section>','Nie znaleziono atrakcji | MG EVENT','',SITE+'/atrakcje'),404,head);
    const photos=[...new Set([c.image,...(Array.isArray(c.photos)?c.photos.map(p=>typeof p==='string'?p:p?.image):[])].map(asset).filter(Boolean))];
    const title=esc(c.title), gallery=photos.length?'<section class="wrap service-gallery"><h2>Zdjęcia</h2><div class="service-photos">'+photos.map((p,i)=>'<a data-service-photo href="'+esc(p)+'"><img loading="'+(i===0?'eager':'lazy')+'" src="'+esc(p)+'" alt="'+title+' – zdjęcie '+(i+1)+'"></a>').join('')+'</div></section>':'';
    const film=video(c.video);
    const related=cards.filter(x=>x.slug!==slug).map(x=>'<a class="outline" href="/atrakcje/'+esc(x.slug)+'">'+esc(x.title)+'</a>').join('');
    const main='<section class="intro wrap"><p class="service-breadcrumb"><a href="/atrakcje">Atrakcje eventowe</a> / '+title+'</p><p class="eyebrow">MG EVENT / WIELKOPOLSKA</p><h1>'+title+'</h1><p>'+esc(c.description)+'</p>'+(c.price?'<p>'+esc(c.price)+'</p>':'')+'<a class="button" href="/kontakt.html">Zapytaj o wycenę →</a></section>'+(c.detail?'<section class="wrap service-detail"><h2>O atrakcji</h2><p>'+esc(c.detail)+'</p></section>':'')+gallery+(film?'<section class="wrap"><h2>Film</h2>'+film+'</section>':'')+'<section class="wrap cta"><h2>Sprawdź dostępność terminu</h2><a class="button" href="/kontakt.html">Zapytaj o wycenę →</a></section>'+(related?'<section class="wrap"><h2>Inne atrakcje</h2><div class="actions">'+related+'</div></section>':'');
    return response(render(main,c.seo_title||c.title+' | MG EVENT',c.seo_description||c.description||c.title,SITE+'/atrakcje/'+slug),200,head);
  } catch {
    return response(render('<section class="wrap intro"><h1>Nie udało się wczytać atrakcji</h1><a class="button" href="/atrakcje">Wróć do atrakcji</a></section>','MG EVENT','',SITE+'/atrakcje'),503,head);
  }
}
