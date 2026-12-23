const $=id=>document.getElementById(id);
const SECONDS_PER_PHOTO=5;   // 自动翻相册时，每张照片大约停留几秒
const GIFT_DELAY_MS=3500;    // 读到信的结尾后，过多久弹出礼物
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const audio=$('audio');
let lang=(navigator.languages||[navigator.language||'zh']).map(l=>l.slice(0,2).toLowerCase()).find(l=>TEXT[l])||'zh';try{const s=localStorage.getItem('noel-language');if(TEXT[s])lang=s}catch{}
let started=false,running=false,position=0,intro=null,photos=[],index=0,finale=false,giftTimer=0,giftSeen=false,giftOpened=false;
const t=key=>TEXT[lang][key];
const captionOf=p=>p.caption?(typeof p.caption==='string'?p.caption:p.caption[lang]||p.caption.zh||''):'';

// 加密版的照片要先解密，得到 blob 地址后再显示
function setSrc(im,p){if(!p.load){im.src=p.src;return}im.wanted=p;p.load().then(u=>{if(im.wanted===p)im.src=u}).catch(console.error)}

function localize(){
 document.documentElement.lang=lang==='zh'?'zh-CN':lang;document.title=t('title');$('language').value=lang;
 document.querySelectorAll('[data-i18n]').forEach(e=>{e.textContent=t(e.dataset.i18n)});
 $('letterBody').replaceChildren(...t('letter').map(s=>{const p=document.createElement('p');p.textContent=s;return p}));
 document.querySelectorAll('.album-photo').forEach(f=>{const p=photos[+f.dataset.index],c=captionOf(p);f.querySelector('button').setAttribute('aria-label',c||`${t('photo')} ${+f.dataset.index+1}`);const k=f.querySelector('figcaption');k.textContent=c;k.hidden=!c});
 document.querySelectorAll('.close').forEach(e=>e.setAttribute('aria-label',t('close')));
 $('tree').setAttribute('aria-label',t('tree'));$('box').setAttribute('aria-label',t('box'));
 if(giftOpened)$('giftTitle').textContent=$('giftAgain').textContent=t('giftOpened');
 controls();
}
function controls(){
 $('motion').textContent=t(running?'pauseAlbum':'playAlbum');
 $('sound').classList.toggle('playing',!audio.paused);$('sound').setAttribute('aria-label',`${t(audio.paused?'soundOn':'soundOff')} ${t('song')}`);
}
$('language').onchange=e=>{lang=e.target.value;try{localStorage.setItem('noel-language',lang)}catch{}localize()};

// 照片墙、相册、树上的彩球都来自 photos.json
(window.NOEL?Promise.resolve(NOEL.photos):fetch('photos.json').then(r=>{if(!r.ok)throw Error('photos.json '+r.status);return r.json()})).then(data=>{
 photos=data;
 for(let c=0;c<5;c++){
  const col=document.createElement('div');col.className='photo-column';
  const group=data.filter((_,i)=>i%5===c);while(group.length&&group.length<6)group.push(...group.slice(0,6-group.length));
  group.forEach(p=>{const im=new Image();setSrc(im,p);im.alt='';im.decoding='async';if(p.focus)im.style.objectPosition=p.focus.map(v=>v*100+'%').join(' ');col.append(im)});
  $('photoWall').append(col);
 }
 data.forEach((p,i)=>{
  const f=document.createElement('figure');f.className='album-photo';f.dataset.index=i;f.style.setProperty('--ratio',p.width/p.height);
  const b=document.createElement('button'),im=new Image();setSrc(im,p);im.alt='';im.width=p.width;im.height=p.height;im.loading=i<3?'eager':'lazy';im.decoding='async';
  b.append(im);b.onclick=()=>showPhoto(i);f.append(b,document.createElement('figcaption'));$('albumPhotos').append(f);
 });
 for(let k=0;k<Tree.slots;k++){const i=photoOfSlot(k),im=new Image();setSrc(im,data[i]);im.face=data[i].face;Tree.setImage(k,im)}
 localize();
}).catch(console.error);
// 彩球优先用标了 face 的照片（face: [x, y, 半径]，相对照片宽高的比例）
const photoOfSlot=k=>{const faces=photos.map((p,i)=>p.face?i:-1).filter(i=>i>=0),pool=faces.length>=Tree.slots?faces:photos.map((_,i)=>i);return pool.length>=Tree.slots?pool[Math.floor(k*pool.length/Tree.slots)]:pool[k%pool.length]};

function pause(){running=false;intro=null;controls()}
function run(){
 const top=$('album').offsetTop;running=true;position=scrollY;
 if(scrollY<top-8)intro={from:scrollY,to:top,at:performance.now(),ms:reduced?0:1800};
 controls();
}
$('start').onclick=()=>{
 if(started)return;started=true;document.body.classList.add('started');$('start').hidden=true;$('album').hidden=false;$('player').hidden=false;
 audio.volume=.8;audio.play().catch(()=>{}).finally(controls);
 if(reduced)$('album').scrollIntoView();else run();
 controls();
};
audio.onplay=audio.onpause=controls;
$('sound').onclick=()=>{audio.paused?audio.play().catch(()=>{}):audio.pause()};
$('motion').onclick=()=>{if(running)pause();else{if(finale)scrollTo(0,$('album').offsetTop);run()}};
addEventListener('wheel',()=>{if(running)pause()},{passive:true});
addEventListener('touchstart',e=>{if(running&&!e.target.closest('button,select,dialog'))pause()},{passive:true});
addEventListener('keydown',e=>{if(running&&['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key)&&!e.target.closest('button,select'))pause()});

// 翻到结尾：树回到中央并全部点亮，信出现，然后弹出礼物
function progress(){
 if(!started)return;
 const a=$('albumPhotos').getBoundingClientRect(),e=$('ending').getBoundingClientRect(),end=e.top<innerHeight*.72;
 Tree.setLevel(end?1:Math.max(.001,Math.min(.99,(innerHeight*.6-a.top)/a.height)));
 if(end!==finale){finale=end;document.body.classList.toggle('finale',end);if(end)$('endingTree').append($('treeStage'));else $('cover').insertBefore($('treeStage'),$('start'))}
 const read=document.querySelector('.signature').getBoundingClientRect().top<innerHeight-70;
 if(read&&!giftSeen&&!giftTimer)giftTimer=setTimeout(()=>{giftTimer=0;if(!giftSeen&&!$('photoView').open)showGift()},GIFT_DELAY_MS);
 if(!read&&giftTimer){clearTimeout(giftTimer);giftTimer=0}
}
addEventListener('scroll',progress,{passive:true});addEventListener('resize',progress);

function showPhoto(i){
 pause();index=(i+photos.length)%photos.length;const p=photos[index],c=captionOf(p);
 setSrc($('largePhoto'),p);$('largePhoto').alt=c||`${t('photo')} ${index+1}`;$('largeCaption').textContent=c;$('largeCaption').hidden=!c;
 if(!$('photoView').open)$('photoView').showModal();
}
$('previousPhoto').onclick=()=>showPhoto(index-1);$('nextPhoto').onclick=()=>showPhoto(index+1);
$('photoView').addEventListener('keydown',e=>{if(e.key==='ArrowLeft')showPhoto(index-1);if(e.key==='ArrowRight')showPhoto(index+1)});
$('photoView').addEventListener('close',progress);
document.querySelectorAll('[data-close]').forEach(b=>{b.onclick=()=>b.closest('dialog').close()});
$('photoView').addEventListener('click',e=>{if(e.target===$('photoView'))$('photoView').close()});

function showGift(){giftSeen=true;pause();$('giftAgain').hidden=false;if(!$('giftView').open)$('giftView').showModal();(giftOpened?$('closeGift'):$('openGift')).focus({preventScroll:true})}
function openGift(){
 if(giftOpened)return;giftOpened=true;
 $('openGift').disabled=true;$('giftView').classList.add('shaking');
 setTimeout(()=>{$('giftView').classList.replace('shaking','opened');$('box').disabled=true;$('giftTitle').textContent=$('giftAgain').textContent=t('giftOpened');burst=reduced?0:90},reduced?0:900);
 setTimeout(()=>{$('openGift').hidden=true;$('closeGift').hidden=false;$('closeGift').focus({preventScroll:true})},reduced?0:2300);
}
$('giftAgain').onclick=showGift;$('openGift').onclick=$('box').onclick=openGift;

const canvas=$('tree'),ctx=canvas.getContext('2d');
canvas.addEventListener('click',e=>{const r=canvas.getBoundingClientRect(),k=Tree.hit((e.clientX-r.left)*Tree.W/r.width,(e.clientY-r.top)*Tree.H/r.height);if(k>=0&&photos.length)showPhoto(photoOfSlot(k))});
canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();canvas.style.cursor=Tree.hit((e.clientX-r.left)*Tree.W/r.width,(e.clientY-r.top)*Tree.H/r.height)>=0?'pointer':''});

const snow=$('snow'),sc=snow.getContext('2d');let flakes=[],burst=0;
function fit(){const d=Math.min(devicePixelRatio||1,2);snow.width=innerWidth*d;snow.height=innerHeight*d;sc.setTransform(d,0,0,d,0,0);const n=reduced?0:Math.min(90,Math.round(innerWidth*innerHeight/11000));flakes=Array.from({length:n},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:1+Math.random()*2.4,s:14+Math.random()*26,p:Math.random()*6}))}
let fitWidth=0;addEventListener('resize',()=>{if(innerWidth!==fitWidth||Math.abs(innerHeight-snow.clientHeight)>140){fitWidth=innerWidth;fit()}});fitWidth=innerWidth;fit();

let before=performance.now(),treeAt=0;
function frame(now){
 const dt=Math.min((now-before)/1000,.1);before=now;
 if(running&&!document.hidden){
  if(intro){const p=intro.ms?Math.min(1,(now-intro.at)/intro.ms):1;scrollTo(0,intro.from+(intro.to-intro.from)*(1-(1-p)**3));position=scrollY;if(p===1)intro=null}
  else{
   const sign=document.querySelector('.signature').getBoundingClientRect(),end=Math.min(document.documentElement.scrollHeight-innerHeight,scrollY+Math.max(0,sign.bottom-innerHeight+110));
   position+=dt*$('albumPhotos').offsetHeight/(photos.length*SECONDS_PER_PHOTO);scrollTo(0,Math.min(end,position));if(position>=end)pause();
  }
 }
 if(now-treeAt>33){treeAt=now;Tree.draw(ctx,reduced?0:now/1000)}
 if(flakes.length){
  sc.clearRect(0,0,innerWidth,innerHeight);sc.fillStyle='#fff8f0';
  for(const f of flakes){f.y+=f.s*dt;f.p+=dt;if(f.y>innerHeight+5){f.y=-5;f.x=Math.random()*innerWidth}sc.globalAlpha=.3+f.r*.17;sc.beginPath();sc.arc(f.x+Math.sin(f.p*.7)*12,f.y,f.r,0,7);sc.fill()}
  sc.globalAlpha=1;
 }
 if(burst){const n=burst;burst=0;confetti(n)}
 requestAnimationFrame(frame);
}
function confetti(n){const s=$('giftScene');for(let i=0;i<n;i++){const e=document.createElement('i');e.className='bit';const a=Math.PI*(1.12+Math.random()*.76),d=120+Math.random()*230;e.style.cssText=`--x:${Math.cos(a)*d}px;--y:${Math.sin(a)*d}px;--r:${Math.random()*900-450}deg;background:${['#ffd46e','#d6484f','#fff1e0','#3f9472','#f0a7a0'][i%5]};animation-delay:${Math.random()*.12}s`;s.append(e);setTimeout(()=>e.remove(),2300)}}
localize();requestAnimationFrame(frame);
