export async function onRequestGet({env,request}) {
 const origin='https://mgevent.pages.dev';
 const url=new URL(request.url);
 const state=(request.headers.get('Cookie')||'').match(/(?:^|;\s*)__Host-mgstate=([^;]+)/)?.[1];
 const code=url.searchParams.get('code');
 const headers={'Cache-Control':'no-store','Set-Cookie':'__Host-mgstate=; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=0','Referrer-Policy':'no-referrer'};
 const fail=()=>new Response('Logowanie nie powiodlo sie. Zamknij okno i sprobuj ponownie.',{status:400,headers});
 if(url.origin!==origin || !state || state!==url.searchParams.get('state') || !code || !env.GITHUB_CLIENT_SECRET || !env.GITHUB_CLIENT_ID) return fail();
 try {
 const r=await fetch('https://github.com/login/oauth/access_token',{method:'POST',headers:{Accept:'application/json','Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:env.GITHUB_CLIENT_ID,client_secret:env.GITHUB_CLIENT_SECRET,code,redirect_uri:origin+'/api/callback'})});
 const data=await r.json();
 if(!r.ok || !data.access_token) return fail();
 const user=await fetch('https://api.github.com/user',{headers:{Authorization:'Bearer '+data.access_token,'User-Agent':'MG-EVENT-CMS',Accept:'application/vnd.github+json'}});
 if(!user.ok || (await user.json()).login?.toLowerCase()!=='mgevent') return fail();
 const message='authorization:github:success:'+JSON.stringify({token:data.access_token,provider:'github'});
 const safe=JSON.stringify(message).replace(/</g,'\\u003c');
 const nonce=crypto.randomUUID();
 return new Response(`<!doctype html><meta charset="utf-8"><p>Logowanie MG EVENT...</p><script nonce="${nonce}">const origin=${JSON.stringify(origin)}; if(window.opener){window.addEventListener('message',function(e){if(e.origin===origin && e.source===window.opener){window.opener.postMessage(${safe},origin);}},false);window.opener.postMessage('authorizing:github',origin);}</script>`,{headers:{...headers,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':`default-src 'none'; script-src 'nonce-${nonce}'; frame-ancestors 'none'`}});
 } catch {return fail();}
}
