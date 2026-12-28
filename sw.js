const C='dividend-v300-'+self.registration.scope;
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html','./manifest.webmanifest','./manifest.webmanifest?v=300','./icon-192.png','./icon-512.png','./icon-192.png?v=300','./icon-512.png?v=300'].map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('dividend-v')&&k.endsWith('-'+self.registration.scope)&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))
  e.respondWith(fetch(e.request).catch(()=>caches.open(C).then(c=>c.match(e.request)).then(r=>r||(e.request.mode==='navigate'?caches.open(C).then(c=>c.match('./index.html')):Response.error()))));
});
self.addEventListener('push',e=>{
 let data;
 try{data=e.data?.json()?.data}catch(_){return}
 const screen=data?.kind==='dw-screen',zen=data?.kind==='dw-zen',changes=data?.kind==='dw-changes',health=data?.kind==='dw-health';
 if(data?.kind==='dw-test'){
  e.waitUntil(self.registration.showNotification('Dividend Watch ・ テスト通知',{body:'この端末でプッシュ通知を受信できました。',tag:'dw-test',data:{test:true},icon:'./icon-192.png'}));return
 }
 if(data?.kind&&data.kind!=='dw-close'&&!health&&!changes&&!zen&&!screen)return;
 const label=({quote:'終値',finance:'財務',forecast:'配当予想',dividend:'配当履歴'})[data?.source]||'データ';
 const body=screen?'新たに条件を満たした銘柄があります。タップして確認':zen?'配当方針の登録内容に変化があります。タップして履歴を確認':changes?'配当予想・財務に変化があります。タップして確認':health?label+(data.event==='recovery'?'の取得が復旧しました。':'の取得に問題があります。')+'タップして取得状況を確認':'終値が目安に到達しました。タップして一覧を確認';
 e.waitUntil(self.registration.showNotification('Dividend Watch',{
  body:data?.kind==='dw-close'&&data.body?'目安に到達　'+data.body:body,tag:screen?'dw-screen':zen?'dw-zen':changes?'dw-changes':health?'dw-health-'+data.source:'dw-close',data:{health,changes,zen,screen},icon:'./icon-192.png'
 }));
});
self.addEventListener('notificationclick',e=>{
 e.notification.close();
 e.waitUntil((async()=>{
  const root=self.registration.scope,screen=e.notification.data?.screen,zen=e.notification.data?.zen,changes=e.notification.data?.changes,health=e.notification.data?.health;
  const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  const existing=windows.find(c=>c.url.startsWith(root));
  if(e.notification.data?.test){if(existing){existing.postMessage('dw-test');return existing.focus()}return self.clients.openWindow(new URL('#test-push',root).href)}
  if(existing){existing.postMessage(screen?'dw-screen':zen?'dw-zen':changes?'dw-changes':health?'dw-health':'dw-hits');return existing.focus()}
  return self.clients.openWindow(new URL(screen?'#screen':zen?'#zen':changes?'#changes':health?'#health':'#hits',root).href);
 })());
});
