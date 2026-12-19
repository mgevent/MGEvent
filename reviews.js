(() => {
  'use strict';
  const summary=document.getElementById('review-summary'), list=document.getElementById('review-list');
  const box=document.getElementById('review-add'), form=document.getElementById('review-form'), status=document.getElementById('review-status');
  if(!summary || !list || !form) return;
  const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
  const starText=rating=>'★'.repeat(rating)+'☆'.repeat(5-rating);
  async function load(){
    try{
      const res=await fetch('/api/reviews',{cache:'no-store',credentials:'omit'});
      if(!res.ok) throw Error();
      const data=await res.json();
      if(!Number.isSafeInteger(data.count)||data.count<0||!Array.isArray(data.reviews))throw Error();
      summary.replaceChildren();
      if(data.count===0)summary.textContent='Na razie nie ma opublikowanych opinii. Podziel się swoim doświadczeniem jako pierwszy.';
      else{
        const average=Number(data.average);
        if(!Number.isFinite(average)||average<1||average>5)throw Error();
        const stars=make('span',starText(Math.round(average)),'review-stars');stars.setAttribute('aria-hidden','true');
        summary.append(stars,make('strong',average.toLocaleString('pl-PL',{minimumFractionDigits:1,maximumFractionDigits:1})+'/5'),make('span','Liczba opinii na stronie: '+data.count));
      }
      list.replaceChildren();
      for(const r of data.reviews){
        if(!Number.isInteger(r.rating)||r.rating<1||r.rating>5)continue;
        const card=make('article','','review-card'), stars=make('div',starText(r.rating),'review-stars');
        stars.setAttribute('aria-label','Ocena '+r.rating+' na 5');
        card.append(stars,make('h3',r.name),make('p',r.comment),make('small','Opinia dodana na mgevent.pl'));
        list.append(card);
      }
      box.hidden=false;
    }catch{summary.textContent='Opinie są chwilowo niedostępne.';box.hidden=true}
  }
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(!form.reportValidity())return;
    const button=form.querySelector('button[type=submit]');
    if(button.disabled)return;
    const fd=new FormData(form);
    const data={name:fd.get('name'),rating:Number(fd.get('rating')),comment:fd.get('comment'),website:fd.get('website'),consent:fd.get('consent')==='on'};
    button.disabled=true; status.textContent='Wysyłanie opinii…';
    try{
      const res=await fetch('/api/reviews',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},credentials:'omit',body:JSON.stringify(data)});
      if(res.status===429){status.textContent='Zbyt wiele zgłoszeń. Spróbuj za kilka minut.';return}
      if(!res.ok)throw Error();
      form.reset();status.textContent='Dziękujemy! Twoja opinia czeka na sprawdzenie przed publikacją.';
    }catch{status.textContent='Nie udało się potwierdzić wysłania opinii. Spróbuj później.'}
    finally{button.disabled=false}
  });
  load();
})();
