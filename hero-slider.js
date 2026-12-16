(async()=>{
  const hero=document.querySelector('.hero');
  if(!hero)return;
  let cfg;
  try {
    const res=await fetch('/content/hero-slider.json',{cache:'no-cache'});
    if(!res.ok)return;
    cfg=await res.json();
  } catch{return}
  if(!cfg.enabled||!Array.isArray(cfg.slides))return;
  const urls=[...new Set(cfg.slides.flatMap(s=>{
    if(typeof s?.image!=='string'||!s.image.trim())return [];
    try{const u=new URL(s.image,location.origin+'/');return u.origin===location.origin&&['http:','https:'].includes(u.protocol)?[u.href]:[]}catch{return []}
  }))];
  if(!urls.length)return;
  const interval=Math.min(30,Math.max(3,Number(cfg.seconds)||5))*1000;
  const preload=src=>new Promise((resolve,reject)=>{
    const im=new Image();let timer=setTimeout(()=>reject(Error('timeout')),10000);
    im.onload=()=>{clearTimeout(timer);resolve(src)};
    im.onerror=()=>{clearTimeout(timer);reject(Error('image'))};
    im.src=src;
  });
  const failed=new Set();
  let active=0, index=-1, busy=false, timer, userPaused=matchMedia('(prefers-reduced-motion: reduce)').matches;
  for(let i=0;i<urls.length;i++){try{await preload(urls[i]);index=i;break}catch{failed.add(i)}}
  if(index<0)return;
  const layers=[0,1].map(()=>{const e=document.createElement('div');e.className='mg-slide-layer';e.setAttribute('aria-hidden','true');hero.prepend(e);return e;});
  const bg=(el,src)=>{el.style.backgroundImage='url('+JSON.stringify(src)+')'};
  bg(layers[0],urls[index]);layers[0].classList.add('is-visible');hero.classList.add('mg-slideshow');
  if(urls.length-failed.size<2)return;
  const controls=document.createElement('div');controls.className='mg-slide-controls';
  const button=(label)=>{const b=document.createElement('button');b.type='button';b.textContent=label;return b};
  const pause=button(userPaused?'Wznów':'Pauza'),next=button('Następne ›');
  const count=document.createElement('span');count.className='mg-slide-count';
  const update=()=>{count.textContent=(index+1)+' / '+urls.length;pause.textContent=userPaused?'Wznów':'Pauza';pause.setAttribute('aria-label',userPaused?'Wznów pokaz zdjęć':'Wstrzymaj pokaz zdjęć')};
  update();controls.append(count,pause,next);hero.append(controls);
  const schedule=()=>{clearTimeout(timer);if(!userPaused&&!document.hidden&&urls.length-failed.size>1)timer=setTimeout(advance,interval)};
  async function advance(){
    if(busy)return;
    busy=true;clearTimeout(timer);
    let nextIndex=index;
    for(let i=1;i<urls.length;i++){
      const n=(index+i)%urls.length;if(failed.has(n))continue;
      try{await preload(urls[n]);nextIndex=n;break}catch{failed.add(n)}
    }
    if(nextIndex!==index){
      const target=1-active;bg(layers[target],urls[nextIndex]);
      layers[target].style.zIndex='1';layers[active].style.zIndex='0';
      layers[target].classList.add('is-visible');
      const previous=active;active=target;index=nextIndex;update();
      await new Promise(r=>setTimeout(r,matchMedia('(prefers-reduced-motion: reduce)').matches?0:1180));
      layers[previous].classList.remove('is-visible');
    }
    busy=false;schedule();
  }
  pause.addEventListener('click',()=>{userPaused=!userPaused;update();schedule()});
  next.addEventListener('click',advance);
  document.addEventListener('visibilitychange',schedule);
  schedule();
})().catch(()=>{});
