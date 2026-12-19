const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'};
const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
const hosts=new Set(['https://www.mgevent.pl','https://mgevent.pl']);
async function readSmallJson(request){
  const reader=request.body?.getReader();
  if(!reader)throw Error('body');
  const decoder=new TextDecoder();
  let length=0, value='';
  for(;;){
    const {done,value:chunk}=await reader.read();
    if(done)break;
    length+=chunk.byteLength;
    if(length>10000){await reader.cancel();throw Error('size')}
    value+=decoder.decode(chunk,{stream:true});
  }
  return JSON.parse(value+decoder.decode());
}
export async function onRequest({request,env}){
  const origin=new URL(request.url).origin;
  if(!hosts.has(origin))return reply({error:'not production'},403);
  const db=env.VISITS_DB;
  if(!db)return reply({error:'unavailable'},503);
  try{
    if(request.method==='GET'){
      const [stats,items]=await db.batch([
        db.prepare("SELECT COUNT(*) AS count, AVG(rating) AS average FROM customer_reviews WHERE status='approved'"),
        db.prepare("SELECT name,rating,comment FROM customer_reviews WHERE status='approved' ORDER BY id DESC LIMIT 100")
      ]);
      const row=stats.results[0];
      return reply({count:row.count,average:row.average,reviews:items.results});
    }
    if(request.method!=='POST')return new Response(null,{status:405,headers:{...headers,Allow:'GET, POST'}});
    if(request.headers.get('Origin')!==origin || (request.headers.has('Sec-Fetch-Site')&&request.headers.get('Sec-Fetch-Site')!=='same-origin'))return reply({error:'forbidden'},403);
    if(!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json'))return reply({error:'invalid'},415);
    let data;
    try{data=await readSmallJson(request)}catch{return reply({error:'invalid'},400)}
    if(!data||typeof data.name!=='string'||typeof data.comment!=='string'||data.website||data.consent!==true)return reply({error:'invalid'},400);
    const name=data.name.trim(), comment=data.comment.trim(), rating=data.rating;
    if(!name||name.length>60||comment.length<10||comment.length>1500||!Number.isInteger(rating)||rating<1||rating>5)return reply({error:'invalid'},400);
    // Global basic submission throttle; no personal identifiers or IP stored.
    const result=await db.prepare("INSERT INTO customer_reviews(name,rating,comment,status) SELECT ?,?,?,'pending' WHERE (SELECT COUNT(*) FROM customer_reviews WHERE created_at > datetime('now','-1 minute')) < 10").bind(name,rating,comment).run();
    if(!result.meta.changes)return reply({error:'rate limited'},429);
    return reply({ok:true},201);
  }catch{return reply({error:'unavailable'},503)}
}
