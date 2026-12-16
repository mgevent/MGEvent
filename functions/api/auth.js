export async function onRequestGet({env,request}) {
 const origin='https://mgevent.pages.dev';
 if(new URL(request.url).origin!==origin || !env.GITHUB_CLIENT_ID) return new Response('OAuth configuration error',{status:400});
 const state=crypto.randomUUID()+crypto.randomUUID();
 const url=new URL('https://github.com/login/oauth/authorize');
 url.search=new URLSearchParams({client_id:env.GITHUB_CLIENT_ID,redirect_uri:origin+'/api/callback',scope:'public_repo',state}).toString();
 return new Response(null,{status:302,headers:{Location:url.href,'Set-Cookie':`__Host-mgstate=${state}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=600`,'Cache-Control':'no-store'}});
}
