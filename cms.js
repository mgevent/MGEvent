(()=>{const q=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>[...r.querySelectorAll(s)],load=async n=>{const r=await fetch('/content/'+n+'.json',{cache:'no-cache'});if(!r.ok)throw Error(n);return r.json()},get=(o,p)=>p.split('.').reduce((a,k)=>a?.[k],o),node=(t,txt,cls)=>{const e=document.createElement(t);if(txt)e.textContent=txt;if(cls)e.className=cls;return e},url=v=>{try{const u=new URL(v,location.origin+'/');return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}};
/* V4.5 – optional photo galleries for offer cards and additional sections. */
function categoryPhotos(card) {
  const values = [card.image, ...(Array.isArray(card.photos) ? card.photos.map(p => typeof p === 'string' ? p : p?.image) : [])];
  return [...new Set(values.filter(v => typeof v === 'string' && v.trim()).map(url).filter(Boolean))];
}
let categoryViewer, activePhotos = [], activeIndex = 0, activeTitle = '';
function showCategoryPhoto(photos, index, title) {
  if (!photos.length) return;
  if (!categoryViewer) {
    categoryViewer = node('dialog', '', 'category-viewer');
    categoryViewer.setAttribute('aria-label', 'Galeria zdjęć');
    const close = node('button', '×', 'category-close');
    close.type = 'button'; close.setAttribute('aria-label', 'Zamknij galerię');
    const picture = node('img'); picture.alt = '';
    const controls = node('div', '', 'category-view-controls');
    const previous = node('button', '‹', 'category-prev');
    previous.type = 'button'; previous.setAttribute('aria-label', 'Poprzednie zdjęcie');
    const count = node('span', '', 'category-count'); count.setAttribute('aria-live', 'polite');
    const next = node('button', '›', 'category-next');
    next.type = 'button'; next.setAttribute('aria-label', 'Następne zdjęcie');
    controls.append(previous, count, next);
    categoryViewer.append(close, picture, controls);
    document.body.append(categoryViewer);
    close.onclick = () => categoryViewer.close();
    previous.onclick = () => moveCategoryPhoto(-1);
    next.onclick = () => moveCategoryPhoto(1);
    categoryViewer.addEventListener('keydown', ev => {
      if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
        ev.preventDefault(); moveCategoryPhoto(ev.key === 'ArrowLeft' ? -1 : 1);
      }
    });
    categoryViewer.addEventListener('click', ev => { if (ev.target === categoryViewer) categoryViewer.close(); });
    categoryViewer.addEventListener('close', () => { picture.removeAttribute('src'); activePhotos = []; });
  }
  activePhotos = photos;
  activeTitle = title || 'Zdjęcie';
  activeIndex = index;
  updateCategoryPhoto();
  categoryViewer.showModal();
}
function updateCategoryPhoto() {
  const picture = q('img', categoryViewer);
  picture.src = activePhotos[activeIndex]; picture.alt = activeTitle + ' – zdjęcie ' + (activeIndex + 1);
  q('.category-count', categoryViewer).textContent = (activeIndex + 1) + ' / ' + activePhotos.length;
  q('.category-view-controls', categoryViewer).hidden = activePhotos.length < 2;
}
function moveCategoryPhoto(delta) {
  if (!activePhotos.length) return;
  activeIndex = (activeIndex + delta + activePhotos.length) % activePhotos.length;
  updateCategoryPhoto();
}
function photoLink(photos, index, title, thumbnail = false) {
  const link = node('a', '', thumbnail ? 'category-thumb' : 'photo');
  link.href = photos[index];
  const image = node('img');
  image.src = link.href; image.alt = (title || 'Zdjęcie') + ' – zdjęcie ' + (index + 1);
  image.loading = 'lazy';
  link.append(image);
  link.onclick = ev => {
    if (typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
    ev.preventDefault(); showCategoryPhoto(photos, index, title);
  };
  return link;
}
function appendCategoryGallery(container, photos, title) {
  if (photos.length < 2) return;
  const toggle = node('button', 'Zobacz zdjęcia (' + photos.length + ')', 'outline category-toggle');
  toggle.type = 'button'; toggle.setAttribute('aria-expanded', 'false');
  const grid = node('div', '', 'category-thumbs'); grid.hidden = true;
  grid.id = 'category-photos-' + (++categoryGalleryId);
  toggle.setAttribute('aria-controls', grid.id);
  photos.forEach((_, i) => grid.append(photoLink(photos, i, title, true)));
  toggle.onclick = () => {
    grid.hidden = !grid.hidden;
    toggle.textContent = grid.hidden ? 'Zobacz zdjęcia (' + photos.length + ')' : 'Zwiń zdjęcia';
    toggle.setAttribute('aria-expanded', String(!grid.hidden));
  };
  container.append(toggle, grid);
}
let categoryGalleryId = 0;
const categoryStyle = node('style');
categoryStyle.textContent = `
.category-toggle{margin-top:16px;max-width:100%}
.category-thumbs[hidden],.category-view-controls[hidden]{display:none}
.category-thumbs:not([hidden]){display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin-top:12px}
.category-thumb{display:block;min-width:0;border:1px solid #444;border-radius:4px;overflow:hidden}
.category-thumb img,.cms-extra .category-thumb img{display:block;width:100%;height:auto;max-height:none;aspect-ratio:1;object-fit:cover}
.cms-extra .category-cover img{display:block;max-width:100%;max-height:500px;object-fit:contain}
.category-viewer{padding:10px;width:min(95vw,1100px);max-width:95vw;max-height:94vh;overflow:auto}
.category-viewer>img{display:block;width:auto;height:auto;max-width:100%;max-height:70vh;object-fit:contain;margin:0 auto}
.category-viewer .category-close{margin:0 0 7px auto;min-width:44px;min-height:44px;line-height:1}
.category-view-controls:not([hidden]){display:flex;align-items:center;justify-content:center;gap:22px;padding-top:8px}
.category-view-controls button{border:1px solid #555;border-radius:5px;margin:0;min-width:44px;min-height:44px;line-height:1}
.category-count{font-size:14px;color:#ddd;font-variant-numeric:tabular-nums}
@media(max-width:700px){.category-thumbs:not([hidden]){grid-template-columns:repeat(3,minmax(0,1fr))}.category-viewer>img{max-height:65vh}}
`;
document.head.append(categoryStyle);

async function page(){const d=await load(document.body.dataset.page);document.title=d.seo_title;const m=q('meta[name=description]');if(m)m.content=d.seo_description;all('[data-edit]').forEach(e=>{const v=get(d,e.dataset.edit);if(typeof v==='string')e.textContent=v});all('[data-bg]').forEach(e=>{const v=url(get(d,e.dataset.bg));if(v)e.style.setProperty('--hero',`url(${JSON.stringify(v)})`)});all('[data-cards]').forEach(e=>{const list=get(d,e.dataset.cards);if(!Array.isArray(list))return;e.replaceChildren();list.filter(c=>c.visible!==false).forEach(c=>{const a=node('article','','tile'),b=node('div');const photos=categoryPhotos(c);if(photos.length)a.append(photoLink(photos,0,c.title));b.append(node('h3',c.title),node('p',c.description));if(c.price)b.append(node('p',c.price));if(document.body.dataset.page==='atrakcje' && validSlug(c.slug)){const link=node('a','Zobacz atrakcję →','more attraction-more');link.href='/atrakcje/'+c.slug;b.append(link)}else appendCategoryGallery(b,photos,c.title);a.append(b);e.append(a)})});for(const c of d.extras||[]){const s=node('section','','wrap cms-extra');s.append(node('h2',c.title),node('p',c.description));const photos=categoryPhotos(c);if(photos.length){const cover=photoLink(photos,0,c.title);cover.classList.add('category-cover');s.append(cover);appendCategoryGallery(s,photos,c.title)}if(c.video){try{const u=new URL(c.video),id=u.hostname==='youtu.be'?u.pathname.slice(1):['www.youtube.com','youtube.com'].includes(u.hostname)?u.searchParams.get('v'):'';if(/^[\w-]{11}$/.test(id||'')){const i=node('iframe');i.src='https://www.youtube-nocookie.com/embed/'+id;i.title=c.title;i.loading='lazy';i.allowFullscreen=true;s.append(i)}}catch{}}q('main').append(s)}}
const validSlug=s=>typeof s==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);
const normalPath=p=>p.replace(/\.html$/,'').replace(/\/index$/,'/').replace(/\/$/,'')||'/';
async function renderNav(d){
  const nav=q('#nav');if(!nav||!Array.isArray(d.menu))return;
  const attractionData=await load('atrakcje').catch(()=>null);
  const links=(attractionData?.section_1?.cards||[]).filter(c=>c.visible!==false&&validSlug(c.slug));
  const path=normalPath(location.pathname);
  const matches=(a,p)=>{const u=new URL(a.href);return u.origin===location.origin&&normalPath(u.pathname)===p};
  nav.replaceChildren();
  d.menu.filter(x=>x.visible!==false&&url(x.url)).forEach(x=>{
    const a=node('a',x.label);a.href=url(x.url);
    if(matches(a,path))a.setAttribute('aria-current','page');
    if(!matches(a,'/atrakcje')||!links.length){nav.append(a);return}
    const group=node('div','','nav-group'), row=node('div','','nav-group-row');
    const button=node('button','⌄','nav-dropdown-toggle');button.type='button';
    button.setAttribute('aria-label','Rozwiń atrakcje eventowe');button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls','attraction-menu');
    const sub=node('div','','nav-submenu');sub.id='attraction-menu';sub.hidden=true;
    const setOpen=open=>{sub.hidden=!open;button.setAttribute('aria-expanded',String(open));button.setAttribute('aria-label',(open?'Zwiń':'Rozwiń')+' atrakcje eventowe')};
    links.forEach(c=>{const link=node('a',c.title);link.href='/atrakcje/'+c.slug;if(matches(link,path))link.setAttribute('aria-current','page');sub.append(link)});
    if(path.startsWith('/atrakcje/'))a.classList.add('nav-section-current');
    row.append(a,button);group.append(row,sub);nav.append(group);
    button.onclick=()=>setOpen(sub.hidden);
    group.addEventListener('keydown',e=>{if(e.key==='Escape'&&!sub.hidden){e.stopPropagation();setOpen(false);button.focus()}});
    document.addEventListener('click',e=>{if(!group.contains(e.target))setOpen(false)});
  });
}
async function settings(){const d=await load('settings');if(/^#[0-9a-f]{6}$/i.test(d.accent))document.documentElement.style.setProperty('--accent',d.accent);if(url(d.logo))q('.brand img').src=url(d.logo);await renderNav(d);all('a[href^="tel:"]').forEach(a=>{a.href='tel:'+d.phone.replace(/[^+\d]/g,'');if(!a.closest('.mobilebar'))a.textContent=d.phone});all('a[href^="mailto:"]').forEach(a=>{a.href='mailto:'+d.email;if(!a.closest('.mobilebar'))a.textContent=d.email});all('a[href*="facebook.com"]').forEach(a=>{if(url(d.facebook))a.href=url(d.facebook)});all('a[href*="m.me/"]').forEach(a=>{if(url(d.messenger))a.href=url(d.messenger)});const p=q('footer p');if(p)p.textContent=d.company+' · '+d.area;const map=q('iframe.map');if(map)map.src='https://maps.google.com/maps?q='+encodeURIComponent(d.map_query)+'&output=embed';const link=q('a[href*="google.com/maps/search"]');if(link)link.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(d.map_query);const form=q('#quote');if(form&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email))form.action='https://formsubmit.co/'+encodeURIComponent(d.email).replace('%40','@')}
if(document.body.dataset.page)page().catch(console.error);
const detailPhotos=all('[data-service-photo]');
const urls=detailPhotos.map(a=>a.href);
detailPhotos.forEach((a,i)=>{a.onclick=ev=>{if(typeof HTMLDialogElement==='undefined'||!HTMLDialogElement.prototype.showModal||ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey)return;ev.preventDefault();showCategoryPhoto(urls,i,q('h1')?.textContent)}});
settings().catch(console.error)})();
