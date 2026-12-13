/* © 2026 TechByNoam (Noam Edery). All rights reserved. */
/* קודם מהרשת, ואם אין חיבור – מהמטמון. כך עדכונים מגיעים מיד, והמשחק עובד גם בלי אינטרנט */
const CACHE='casefiles-v12';
const CORE=['./','index.html','core.js','engine.js','case-match.js','case-leak.js','case-escape.js','case-diamond.js','case-live.js','manifest.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE.map(x=>new Request(x,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin!==location.origin){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp));return res}).catch(()=>m)));return}
  /* קוד ודפים: תמיד בודקים מול השרת אם יש גרסה חדשה (בלי לחכות למטמון של הדפדפן) */
  const fresh=r.mode==='navigate'||/\.(js|html|json)$/.test(u.pathname)||u.pathname.endsWith('/');
  e.respondWith((fresh?fetch(u.href,{cache:'no-cache',credentials:'same-origin'}):fetch(r)).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))));
});
