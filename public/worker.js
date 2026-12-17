const version='archie-shell-17'
const assets=['figures.js','local/source.js','local/notes.js','tutor.html','index.html','app.js','course.js','labs.js','engine.js','ui.css','wave.webp','study.css','study.js','labbench.js','chapters.js','extra.js','extensions.js','quality.js','challenge.js','steps.js','tools.js','review.js',...Array.from({length:10},(_,i)=>['lecture-'+(i+1)+'.html','lab-'+(i+1)+'.html']).flat()]
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(assets)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('archie-shell-')&&k!==version).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 let url=new URL(e.request.url)
 if(e.request.method!=='GET'||url.origin!==self.location.origin)return
 let name=url.href.split('?')[0].slice(self.registration.scope.length)||'index.html'
 if(!assets.includes(name))return
 e.respondWith(fetch(e.request).then(async r=>{if(r.ok){let c=await caches.open(version);await c.put(name,r.clone())}return r}).catch(()=>caches.match(name)))
})







