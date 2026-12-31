/* HorseFit service worker v18: atualizar limpo, sem HTML velho misturado.
   Navegação sempre da rede (sem cache HTTP); cache só de ícones/manifest
   e reserva offline. Supabase/login/APIs nunca são interceptados. */
const CACHE="horsefit-v18";
const SHELL=["./manifest.webmanifest","./favicon.ico",
 "./icons/icon-48.png","./icons/icon-72.png","./icons/icon-96.png",
 "./icons/icon-128.png","./icons/icon-144.png","./icons/icon-152.png",
 "./icons/icon-192.png","./icons/icon-384.png","./icons/icon-512.png",
 "./icons/icon-maskable-192.png","./icons/icon-maskable-512.png",
 "./icons/apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(
 caches.open(CACHE).then(c=>Promise.allSettled(SHELL.map(u=>c.add(u))))
 .then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(
 caches.keys()
  .then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
  .then(()=>self.clients.claim()))});
self.addEventListener("message",e=>{
 if(e.data==="SKIP_WAITING")self.skipWaiting()});
self.addEventListener("fetch",e=>{
 const req=e.request;
 if(req.method!=="GET")return;
 const url=new URL(req.url);
 if(url.hostname.endsWith("supabase.co")||url.pathname.includes("/auth/"))return;
 if(url.origin!==self.location.origin)return;
 if(/\.mp4$/i.test(url.pathname))return;
 if(req.mode==="navigate"||/\.html?$/i.test(url.pathname)){
  /* HTML: rede primeiro, sem reaproveitar cache velho; reserva só offline */
  e.respondWith(fetch(req,{cache:"no-store"}).then(r=>{
   if(r.ok){const copy=r.clone();
    caches.open(CACHE).then(c=>c.put("./index.html",copy))}
   return r}).catch(()=>caches.match("./index.html")));
  return}
 /* ícones/manifest/imagens: cache da versão atual, rede atualiza atrás */
 e.respondWith(caches.match(req).then(hit=>{
  const net=fetch(req).then(r=>{
   if(r.ok){const copy=r.clone();
    caches.open(CACHE).then(c=>c.put(req,copy))}
   return r}).catch(()=>hit);
  return hit||net}))});
