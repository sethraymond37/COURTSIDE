// network first (always checks for a newer file), cached copy when offline
onfetch=e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!='GET'||(u.origin!=location.origin&&u.host!='cdn.jsdelivr.net'))return;
 e.respondWith(caches.open('courtside').then(c=>fetch(r,{cache:"no-cache"}).then(n=>{if(n.ok)c.put(r,n.clone());return n},()=>c.match(r))));
};
