/* 圏外でも開けるようにする係。中身を直したら VER の数字を上げる */
const VER="v2",APP="shouri-app-"+VER,TILE="shouri-tiles",TILE_MAX=1500;
const FILES=["./","index.html","manifest.webmanifest","lib/leaflet.js","lib/leaflet.css","icons/icon-192.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(APP).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.indexOf("shouri-app-")===0&&k!==APP).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
let n=0;
async function tile(e){
 const c=await caches.open(TILE),hit=await c.match(e.request.url);
 if(hit)return hit;
 let r;
 try{r=await fetch(e.request.url,{mode:"cors",credentials:"omit"})}catch(x){return fetch(e.request)}
 if(r.ok){
  const copy=r.clone();
  e.waitUntil((async()=>{try{await c.put(e.request.url,copy);
   if(++n%50===0){const ks=await c.keys();for(const k of ks.slice(0,Math.max(0,ks.length-TILE_MAX)))await c.delete(k)}}catch(x){}})());
 }
 return r;
}
self.addEventListener("fetch",e=>{
 if(e.request.method!=="GET")return;
 const u=new URL(e.request.url);
 if(u.hostname==="cyberjapandata.gsi.go.jp"){e.respondWith(tile(e));return}
 if(u.origin!==location.origin)return;
 e.respondWith(caches.open(APP).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)));
});
