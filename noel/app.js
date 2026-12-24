const $=id=>document.getElementById(id);
const SECONDS_PER_PHOTO=5;   // 自动翻相册时，每张照片大约停留几秒
const COVER_MS=5000;         // 音乐响起后，在圣诞树这一屏停留多久再翻开相册
const RESUME_MS=6000;        // 手机上碰过屏幕后，多久没动作就继续自动翻
const GIFT_DELAY_MS=3500;    // 读到信的结尾后，过多久弹出礼物
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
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
 document.body.classList.toggle('local-audio',Music.mode==='audio');
 $('motion').textContent=t(running?'pauseAlbum':'playAlbum');
 const on=Music.playing();$('sound').classList.toggle('playing',on);$('soundLabel').textContent=Music.mode==='audio'?t('song'):t(on?'soundOff':'soundOn');
 $('sound').setAttribute('aria-label',`${t(on?'soundOff':'soundOn')} ${Music.mode==='audio'?t('song'):''}`.trim());
 $('video').firstChild?.setAttribute('title',t('video'));
}
$('language').onchange=e=>{lang=e.target.value;try{localStorage.setItem('noel-language',lang)}catch{}localize()};

// 照片墙和相册都来自 photos.json。照片只在快要看到时才下载，省流量
const narrow=matchMedia('(max-width:600px)'),phone=matchMedia('(max-width:759px)');
const nearby=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){nearby.unobserve(e.target);setSrc(e.target,e.target.photo)}}),{rootMargin:'1800px 0px'});
function wall(){
 const cols=narrow.matches?3:5,rows=6,total=cols*rows;$('photoWall').replaceChildren();
 for(let c=0;c<cols;c++){
  const col=document.createElement('div');col.className='photo-column';
  for(let r=0;r<rows;r++){
   const k=r*cols+c,p=photos[photos.length>=total?Math.floor(k*photos.length/total):k%photos.length];
   const im=new Image();setSrc(im,p);im.alt='';im.decoding='async';if(p.focus)im.style.objectPosition=p.focus.map(v=>v*100+'%').join(' ');col.append(im);
  }
  $('photoWall').append(col);
 }
}
(window.NOEL?Promise.resolve(NOEL.photos):fetch('photos.json').then(r=>{if(!r.ok)throw Error('photos.json '+r.status);return r.json()})).then(data=>{
 photos=data;
 wall();narrow.addEventListener('change',wall);
 data.forEach((p,i)=>{
  const f=document.createElement('figure');f.className='album-photo';f.dataset.index=i;f.style.setProperty('--ratio',p.width/p.height);
  const b=document.createElement('button'),im=new Image();im.photo=p;im.alt='';im.width=p.width;im.height=p.height;im.style.aspectRatio=`${p.width} / ${p.height}`;im.decoding='async';nearby.observe(im);
  b.append(im);b.onclick=()=>showPhoto(i);f.append(b,document.createElement('figcaption'));$('albumPhotos').append(f);
 });
 localize();
}).catch(console.error);

function pause(){if(started)document.body.classList.add('started');running=false;intro=null;controls()}
function run(wait=0){
 running=true;position=scrollY;
 if(scrollY<$('album').offsetTop-8)intro={at:performance.now()+wait,ms:reduced?0:1800};
 controls();
}
const waiting=()=>intro&&performance.now()<intro.at; // 音乐已响，还停在封面上
function begin(auto){
 if(started)return;started=true;document.body.classList.add('begun');$('album').hidden=false;$('player').hidden=false;
 Music.start();
 const stay=auto||phone.matches; // 手机上先看一会儿圣诞树；再点一下就直接翻开
 if(!stay)document.body.classList.add('started');
 if(!reduced)run(stay?COVER_MS:0);else if(!stay)$('album').scrollIntoView();
 controls();
}
// 先试着自动播放；浏览器不许的话，第一次点屏幕任意位置就开始（选语言除外）
document.addEventListener('click',e=>{
 if(e.target.closest('header'))return;
 if(!started){e.preventDefault();e.stopPropagation();begin(false);return}
 if(waiting()&&!e.target.closest('.player')){intro.at=performance.now();return}
 if(Music.blocked&&!e.target.closest('.player')){if(e.target.closest('.album-photo')){e.preventDefault();e.stopPropagation()}Music.unblock()}
},true);
addEventListener('keydown',e=>{if(!started&&(e.key==='Enter'||e.key===' ')&&!e.target.closest('button,select')){e.preventDefault();e.stopImmediatePropagation();begin(false)}});
async function tryAuto(){
 if(document.hidden)return document.addEventListener('visibilitychange',tryAuto,{once:true});
 if(await Music.allowed()&&!document.hidden)begin(true);
 document.body.classList.remove('trying');
}
Music.onchange=()=>{controls();progress()};
$('sound').onclick=()=>Music.toggle();
$('motion').onclick=()=>{if(running)pause();else{if(finale)scrollTo(0,$('album').offsetTop);run()}};
addEventListener('wheel',()=>{if(running)pause()},{passive:true});
addEventListener('touchmove',e=>{if(running&&!e.target.closest('dialog'))pause()},{passive:true});
// 手机上没有“继续”按钮：停手一会儿就接着翻。翻到过结尾就不再自动翻
let idle=0,ended=false;
function resumeLater(){clearTimeout(idle);if(!started||reduced||ended||running||!phone.matches)return;idle=setTimeout(()=>{if(running||ended||!document.body.classList.contains('with-video'))return;if(document.hidden||document.querySelector('dialog[open]'))resumeLater();else run()},RESUME_MS)}
for(const n of ['touchstart','touchmove','touchend','scroll'])addEventListener(n,()=>{if(!running)resumeLater()},{passive:true});
addEventListener('touchstart',e=>{if(running&&!intro&&!e.target.closest('button,select,dialog'))pause()},{passive:true});
addEventListener('keydown',e=>{if(running&&['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key)&&!e.target.closest('button,select'))pause()});

// 手机上播放器占住底部一条，内容要停在它上方
const dockSpace=()=>{const r=$('player').getBoundingClientRect();return phone.matches?innerHeight-r.top:70};

// 翻到结尾：树回到中央并全部点亮，信出现，然后弹出礼物
function progress(){
 if(!started)return;
 if(scrollY>innerHeight*.4)document.body.classList.add('started');
 const a=$('albumPhotos').getBoundingClientRect(),e=$('ending').getBoundingClientRect(),end=e.top<innerHeight*.72;
 if(end)ended=true;
 Tree.setLevel(end||!document.body.classList.contains('started')||phone.matches&&scrollY<innerHeight?1:Math.max(.001,Math.min(.99,(innerHeight*.6-a.top)/a.height)));
 if(end!==finale){finale=end;document.body.classList.toggle('finale',end);if(end)$('endingTree').append($('treeStage'));else $('cover').prepend($('treeStage'))}
 const read=document.querySelector('.signature').getBoundingClientRect().top<innerHeight-dockSpace();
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
$('photoView').addEventListener('close',()=>{progress();resumeLater()});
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

const snow=$('snow'),sc=snow.getContext('2d');let flakes=[],burst=0;
// 柔和的雪点，近处的大而虚
const softDot=document.createElement('canvas');softDot.width=softDot.height=64;{const c=softDot.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#f2fff9');g.addColorStop(.25,'#d5f5e8b0');g.addColorStop(1,'#a8e6d000');c.fillStyle=g;c.fillRect(0,0,64,64)}
// 封面上偶尔划过一颗流星
let meteorAt=performance.now()+3500;
function meteor(now){
 const p=(now-meteorAt)/1100;if(p<0)return;if(p>1||scrollY>innerHeight*.5){meteorAt=now+7000+Math.random()*6000;return}
 const x=innerWidth*(.58+.34*p),y=innerHeight*(.1+.1*p),l=90*Math.sin(p*Math.PI),g=sc.createLinearGradient(x,y,x-l,y-l*.4);g.addColorStop(0,'#f4fff9');g.addColorStop(1,'#8fe0c500');
 sc.globalAlpha=Math.sin(p*Math.PI)*.8;sc.strokeStyle=g;sc.lineWidth=1.6;sc.lineCap='round';sc.beginPath();sc.moveTo(x,y);sc.lineTo(x-l,y-l*.4);sc.stroke();
}
function fit(){const d=Math.min(devicePixelRatio||1,narrow.matches?1.25:2);snow.width=innerWidth*d;snow.height=innerHeight*d;sc.setTransform(d,0,0,d,0,0);const n=reduced?0:Math.min(90,Math.round(innerWidth*innerHeight/11000));flakes=Array.from({length:n},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:Math.random()<.16?5+Math.random()*6:1.2+Math.random()*2,s:7+Math.random()*15,p:Math.random()*6}))}
let fitWidth=0;addEventListener('resize',()=>{if(innerWidth!==fitWidth||Math.abs(innerHeight-snow.clientHeight)>140){fitWidth=innerWidth;fit()}});fitWidth=innerWidth;fit();

let before=performance.now(),treeAt=0,treeCost=0;
function frame(now){
 const dt=Math.min((now-before)/1000,.1);before=now;
 if(running&&!document.hidden){
  if(intro){if(now>=intro.at){
   if(intro.to===undefined){document.body.classList.add('started');intro.from=scrollY;intro.to=$('album').offsetTop}
   const p=intro.ms?Math.min(1,(now-intro.at)/intro.ms):1;scrollTo(0,intro.from+(intro.to-intro.from)*(1-(1-p)**3));position=scrollY;if(p===1)intro=null}}
  else{
   const sign=document.querySelector('.signature').getBoundingClientRect(),end=Math.min(document.documentElement.scrollHeight-innerHeight,scrollY+Math.max(0,sign.bottom-innerHeight+dockSpace()+40));
   position+=dt*$('albumPhotos').offsetHeight/(photos.length*SECONDS_PER_PHOTO);scrollTo(0,Math.min(end,position));if(position>=end)pause();
  }
 }
 // 手机慢时少画几次树，把时间留给滚动
 const unseen=phone.matches&&!finale&&scrollY>innerHeight; // 树不在屏幕上就不画
 if(!unseen&&now-treeAt>Math.max(canvas.clientHeight<300?100:narrow.matches?45:33,Math.min(160,treeCost*5))){treeAt=now;const at=performance.now();Tree.draw(ctx,reduced?0:now/1000);treeCost+=(performance.now()-at-treeCost)*.1}
 if(flakes.length){
  sc.clearRect(0,0,innerWidth,innerHeight);
  for(const f of flakes){f.y+=f.s*dt;f.p+=dt;if(f.y>innerHeight+5){f.y=-5;f.x=Math.random()*innerWidth}const d=f.r*4;sc.globalAlpha=f.r>4?.16:.62;sc.drawImage(softDot,f.x+Math.sin(f.p*.7)*12-d/2,f.y-d/2,d,d)}
  meteor(now);
  sc.globalAlpha=1;
 }
 if(burst){const n=burst;burst=0;confetti(n)}
 requestAnimationFrame(frame);
}
function confetti(n){const s=$('giftScene');for(let i=0;i<n;i++){const e=document.createElement('i');e.className='bit';const a=Math.PI*(1.12+Math.random()*.76),d=120+Math.random()*230;e.style.cssText=`--x:${Math.cos(a)*d}px;--y:${Math.sin(a)*d}px;--r:${Math.random()*900-450}deg;background:${['#ffd46e','#d6484f','#fff1e0','#3f9472','#f0a7a0'][i%5]};animation-delay:${Math.random()*.12}s`;s.append(e);setTimeout(()=>e.remove(),2300)}}
history.scrollRestoration='manual'; // 刷新后也从圣诞树开始
localize();requestAnimationFrame(frame);tryAuto();
