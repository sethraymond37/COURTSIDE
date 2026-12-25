// network first, cached copy when offline
onfetch=e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!='GET'||(u.origin!=location.origin&&u.host!='cdn.jsdelivr.net'))return;
 e.respondWith(caches.open('courtside').then(c=>fetch(r).then(n=>{if(n.ok)c.put(r,n.clone());return n},()=>c.match(r))));
};
