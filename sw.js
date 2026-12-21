const CACHE='leksacademy-v62';
const CORE=['./','index.html','manifest.webmanifest','notifs.json','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png'];
const KEEP=[CACHE,'leks-state'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>!KEEP.includes(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(CACHE).then(x=>x.put('index.html',c));return res}).catch(()=>caches.match('index.html')));return}
  if(/\.apk$/.test(u.pathname)||/version\.json$/.test(u.pathname))return;
  if(u.origin===location.origin||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.match(r).then(hit=>{const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c))}return res}).catch(()=>hit);return hit||net}));
  }
});
/* notifications quotidiennes en arrière-plan (navigateurs compatibles : Chrome, Edge, application installée) */
const pad=n=>String(n).padStart(2,'0');
const dstr=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const hsh=(s,h,m)=>{for(const c of s)h=(h*m+c.charCodeAt(0))%99991;return h};
async function daily(){
  const sc=await caches.open('leks-state');
  const st=await sc.match('state.json').then(r=>r?r.json():{}).catch(()=>({}));
  const d=await fetch('notifs.json').then(r=>r.json()).catch(()=>caches.match('notifs.json').then(r=>r&&r.json()));
  if(!d)return;
  const now=new Date(),td=dstr(now);
  if(st.sent===td)return;
  let title,body;
  const n=st.seen?Math.round((new Date(td+'T12:00')-new Date(st.seen+'T12:00'))/864e5):0;
  if(st.seen&&n>=1&&now.getHours()>=17){const k=n<=1?'j1':n<=3?'j3':n<=7?'j7':'j30',L=d.rap[k],x=L[(now.getDate()+n)%L.length];title=x[0];body=x[1]}
  else if(now.getDate()%2===0){const c=d.cit[hsh(td,29,41)%d.cit.length];title='Citation du jour ⚖️';body='« '+c[0]+' » — '+c[1]}
  else{const w=d.lex[hsh(td,13,37)%d.lex.length];title='Mot du jour : '+w[0]+' 📖';body=w[1]}
  await self.registration.showNotification(title,{body,icon:'icons/icon-192.png',badge:'icons/icon-192.png',tag:'leks-daily',data:{url:'./'}});
  st.sent=td;await sc.put('state.json',new Response(JSON.stringify(st),{headers:{'Content-Type':'application/json'}}));
}
self.addEventListener('periodicsync',e=>{if(e.tag==='leks-daily')e.waitUntil(daily())});
self.addEventListener('notificationclick',e=>{e.notification.close();const home=self.registration.scope;
  const go=new URL((e.notification.data&&e.notification.data.url)||'./',home).href,h=new URL(go).hash;
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l.find(x=>x.url.startsWith(home)&&'focus' in x);if(c){if(h)c.postMessage({go:h});return c.focus()}return clients.openWindow(go)}))});
/* notifications envoyées par le serveur leks-push (barre d'état, application fermée) */
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={body:e.data&&e.data.text()}}
  e.waitUntil(self.registration.showNotification(d.title||"Leks'Academy",{body:d.body||'',icon:'icons/icon-192.png',badge:'icons/icon-192.png',tag:d.tag||'leks-push',renotify:true,data:{url:typeof d.url==='string'&&d.url.startsWith('./')?d.url:'./'}}))});
self.addEventListener('pushsubscriptionchange',e=>{let st={};e.waitUntil(caches.open('leks-state').then(c=>c.match('state.json')).then(r=>r?r.json():{}).then(x=>{st=x||{}}).catch(()=>{}).then(()=>fetch('https://leks-push.netlify.app/api/key').then(r=>r.json()).then(j=>{const s=atob((j.key+'='.repeat((4-j.key.length%4)%4)).replace(/-/g,'+').replace(/_/g,'/'));return self.registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(s,c=>c.charCodeAt(0))})}).then(s=>fetch('https://leks-push.netlify.app/api/sub',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sub:s.toJSON(),tz:st.tz||0,last:st.last||''})})).catch(()=>{})))});
