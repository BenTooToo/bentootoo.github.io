// 照片、信和所有文字都是加密的（AES-256-GCM）。密钥在链接 # 后面，浏览器不会把它发给服务器。
(async()=>{
 const gate=document.getElementById('gate');
 const fail=()=>{gate.classList.add('failed')};
 addEventListener('hashchange',()=>location.reload());
 try{
  const raw=Uint8Array.from(atob(location.hash.slice(1).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
  if(raw.length!==32)return fail();
  const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
  const open=async name=>{const r=await fetch('data/'+name);if(!r.ok)throw Error(name+' '+r.status);const b=await r.arrayBuffer();return crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},key,b.slice(12))};
  const m=JSON.parse(new TextDecoder().decode(await open('index.bin')));
  open(m.font).then(b=>new FontFace('Noel Text',b).load()).then(f=>document.fonts.add(f)).catch(console.error);
  m.photos.forEach(p=>{let url;p.load=()=>url||=open(p.file).then(b=>URL.createObjectURL(new Blob([b],{type:'image/jpeg'})))});
  window.TEXT=m.text;window.NOEL=m;
  for(const src of ['tree.js','music.js','app.js'])await new Promise((ok,no)=>{const s=document.createElement('script');s.src=src+'?v=d6d207';s.onload=ok;s.onerror=no;document.body.append(s)});
  gate.remove();
 }catch(e){console.error(e);fail()}
})();
