const version='garage-align-ios-127-1';
const root=self.registration.scope;
const files=['index.html','icon.png','manifest.webmanifest'].map(p=>new URL(p,root).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(files))));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 u.search='';const key=u.href===root?files[0]:u.href;
 if(!files.includes(key))return;
 e.respondWith((async()=>{
  const cache=await caches.open(version);
  try{const res=await fetch(r);if(res.ok)await cache.put(key,res.clone());return res}
  catch{return await cache.match(key)||Response.error()}
 })());
});
