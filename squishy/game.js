'use strict';
const $=i=>document.getElementById(i),TAU=Math.PI*2,{sin,cos,abs,min,max,hypot,atan2,random,exp,PI}=Math;
const clamp=(v,a,b)=>max(a,min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 角色：r 半径, m 重量, v 最大弹射速度, drag 阻力, g 反弹 ---------- */
const W=900,H=1560,Y0=150,Y1=1410,GX0=270,GX1=630,N=32;
const TYPES={
  big:{r:86,m:2.6,v:1380,drag:.86,g:.86},
  small:{r:43,m:.55,v:1800,drag:.95,g:.94},
  fast:{r:54,m:.9,v:2350,drag:.8,g:.94},
  bouncy:{r:58,m:1,v:1750,drag:.8,g:1.3},
  plain:{r:60,m:1.1,v:1700,drag:.86,g:.9}};
const CAST={
  bear:{t:0,k:'big',n:'Mochi Bear',d:'Big and heavy',c:['#f2a261']},
  chick:{t:0,k:'small',n:'Bean Chick',d:'Tiny and sneaky',c:['#ffd23f']},
  bunny:{t:0,k:'fast',n:'Zippy Bunny',d:'Super fast',c:['#ff9dbd']},
  cat:{t:0,k:'bouncy',n:'Pudding Cat',d:'Extra bouncy',c:['#ff7d66']},
  deer:{t:0,k:'plain',n:'Caramel Deer',d:'Good at everything',c:['#c4865a']},
  whale:{t:1,k:'big',n:'Dumpling Whale',d:'Big and heavy',c:['#5fa4ee']},
  berry:{t:1,k:'small',n:'Blueberry',d:'Tiny and sneaky',c:['#7f74e6']},
  peng:{t:1,k:'fast',n:'Skater Penguin',d:'Super fast',c:['#3f62b8']},
  frog:{t:1,k:'bouncy',n:'Jelly Frog',d:'Extra bouncy',c:['#6fd06b']},
  snow:{t:1,k:'plain',n:'Snowball',d:'Good at everything',c:['#d6ecfa']}};
const TEAM=[{n:'Strawberry',c:'#dc6a50',d:'#b4452f'},{n:'Mint',c:'#3f8f8a',d:'#24635f'}];

const mk=(id,x,y,s=1)=>{const p=TYPES[CAST[id].k];return{id,t:CAST[id].t,x,y,vx:0,vy:0,r0:p.r*s,r:p.r*s,rv:0,m0:p.m,m:p.m,v:p.v,drag:p.drag,g:p.g,big:0,in:0,c:[],d:Array(N).fill(0),dv:Array(N).fill(0),ouch:0,blink:random()*4}};
const bump=(x,y,r=50)=>({fix:1,x,y,vx:0,vy:0,r,r0:r,m:1e9,g:2,c:[],d:Array(N).fill(0),dv:Array(N).fill(0),a:0});
/* ---------- 地图：都绕场地中心旋转 180° 对称，两队条件一样 ----------
   slip 阻力倍数（越小越滑）, P 薄荷糖弹簧 [x,y,r], snow 会减速的雪堆 [x,y,rx,ry],
   lane 加速带 [x0,y0,x1,y1,方向] */
const MAPS=[
  {id:'meadow',n:'Snowy Meadow',d:'The classic. Two bouncy mints in the middle.',slip:1,P:[[185,780],[715,780]],snow:[],lane:[]},
  {id:'lake',n:'Frozen Lake',d:'Slippery ice! You slide much farther. Snow piles slow you down.',slip:.5,P:[[450,780]],snow:[[215,610,135,95],[685,950,135,95]],lane:[]},
  {id:'toys',n:'Toy Workshop',d:'Arrow lanes speed you up. Careful, one runs against you!',slip:1,P:[[450,780],[62,212,72],[838,1348,72]],snow:[],lane:[[60,400,210,1160,-1],[690,400,840,1160,1]]}];
const HOLD=7,SNOWDRAG=3.4,LANEACC=1200,LANEMAX=1500;
function newBoard(map=0){
  const lay=[[['plain'],265,1130],[['big'],450,1110],[['bouncy'],635,1130],[['small'],285,1300],[['fast'],610,1300]],B=[];
  for(const t of[0,1])for(const[[k],x,y]of lay){const id=Object.keys(CAST).find(i=>CAST[i].t===t&&CAST[i].k===k);B.push(t?mk(id,W-x,H-y):mk(id,x,y))}
  return{map,B,P:MAPS[map].P.map(p=>bump(...p)),item:null,ar:{x0:0,y0:Y0,x1:W,y1:Y1,goal:1},grav:0,touch:{}};
}

/* ---------- 物理：圆形软体，用弹簧互相挤压 ---------- */
const OM=23;
// 冲劲：刚弹出去的那只更“沉”，撞到谁都推得动，自己还能接着往前冲；推队友时两只会黏着一起走
const CHARGE=2.5,TEAMG=.22,mass=b=>b.ch?b.m*CHARGE:b.m;
function press(a,b,nx,ny,p,g){ // n 从 b 指向 a
  const rm=min(a.r,b?b.r:a.r),ma=mass(a),mb=b?mass(b):0,mu=!b||b.fix?ma:ma*mb/(ma+mb);
  if(b&&!b.fix&&a.t===b.t&&(a.ch||b.ch))g=TEAMG;
  const vn=(a.vx-(b?b.vx:0))*nx+(a.vy-(b?b.vy:0))*ny;
  let F=mu*OM*OM*p*(1+6*(p/rm)**2);if(vn>0)F*=g;
  a.fx+=F*nx;a.fy+=F*ny;
  if(b&&!b.fix){b.fx-=F*nx;b.fy-=F*ny}
  const lim=.62*rm;
  if(p>lim){const o=p-lim;if(!b||b.fix){a.x+=nx*o;a.y+=ny*o}else{const w=mb/(ma+mb);a.x+=nx*o*w;a.y+=ny*o*w;b.x-=nx*o*(1-w);b.y-=ny*o*(1-w)}}
  const s=b?.5:1;
  a.c.push([atan2(-ny,-nx),a.r-p*s]);if(b)b.c.push([atan2(ny,nx),b.r-p*s]);
  return vn;
}
function step(S,dt,ev){
  const L=S.B,A=S.ar,now={};
  const hit=(k,a,b,v)=>{now[k]=1;if(!S.touch[k]&&ev)ev('hit',a,b,-v)};
  for(const b of L){b.fx=b.fy=0;b.c.length=0}
  for(const q of S.P){q.c.length=0}
  for(let i=0;i<L.length;i++){const a=L[i];if(a.in)continue;
    for(let j=i+1;j<L.length+S.P.length;j++){
      const b=j<L.length?L[j]:S.P[j-L.length];if(b.in)continue;
      const dx=a.x-b.x,dy=a.y-b.y,R=a.r+b.r;if(abs(dx)>R||abs(dy)>R)continue;
      const D=hypot(dx,dy)||.01;if(D<R)hit(i+'_'+j,a,b,press(a,b,dx/D,dy/D,R-D,max(a.g,b.g)));
    }
    if(a.x-a.r<A.x0)hit(i+'l',a,0,press(a,0,1,0,a.r-a.x+A.x0,a.g));
    if(a.x+a.r>A.x1)hit(i+'r',a,0,press(a,0,-1,0,a.x+a.r-A.x1,a.g));
    for(const s of[0,1]){ // 上下墙；对面的礼物盒只对自己队打开
      const y=s?A.y1:A.y0,n=s?-1:1,dist=(a.y-y)*n;if(dist>=a.r)continue;
      if(A.goal&&a.t===s&&a.x>GX0&&a.x<GX1){
        for(const gx of[GX0,GX1]){const dx=a.x-gx,dy=a.y-y,D=hypot(dx,dy)||.01;if(D<a.r)hit(i+'g'+gx,a,0,press(a,0,dx/D,dy/D,(a.r-D)*.8,a.g))}
        if(dist<a.r*.15&&!a.in){a.in=++S.cnt[a.t];a.vx=a.vy=0;a.sx=a.x;a.sy=a.y;a.st=0;ev&&ev('goal',a)}
      }else hit(i+'w'+s,a,0,press(a,0,0,n,a.r-dist,a.g));
      if(a.in)break;
    }
    const I=S.item;
    if(I&&!a.in&&hypot(a.x-I.x,a.y-I.y)<a.r+I.r*.6){S.item=null;a.big=1;ev&&ev('eat',a,I)}
  }
  S.touch=now;const M0=MAPS[S.map||0];
  for(const b of L){if(b.in)continue;
    const T=b.big?clamp(b.r0*1.7,118,138):b.r0;
    b.rv+=((T-b.r)*160-b.rv*14)*dt;b.r+=b.rv*dt;b.m=b.m0*(b.r/b.r0)**2;
    const M=mass(b);b.vx+=b.fx/M*dt;b.vy+=(b.fy/M+S.grav)*dt;
    // 到了自己的盒子口，轻轻吸进去
    if(A.goal&&b.x>GX0&&b.x<GX1){const n=b.t?1:-1,gap=((b.t?A.y1:A.y0)-b.y)*n;if(gap<b.r+70)b.vy+=n*1500*dt}
    const v=hypot(b.vx,b.vy);if(b.ch&&v<140)b.ch=0;
    if(S.grav){const k=exp(-.5*dt);b.vx*=k;b.vy*=k}
    else if(v>0){
      // 每只每回合最多被推 0.6 秒，不会没完没了
      for(const l of M0.lane)if(v>40&&(b.ride||0)<.6&&b.x>l[0]&&b.x<l[2]&&b.y>l[1]&&b.y<l[3]&&b.vy*l[4]<LANEMAX){b.vy+=l[4]*LANEACC*dt;b.ride=(b.ride||0)+dt}
      let dr=b.drag*M0.slip;if(b.hold)dr=HOLD; // 即时模式里被手指按住的会慢慢停下
      for(const q of M0.snow)if(((b.x-q[0])/q[2])**2+((b.y-q[1])/q[3])**2<1)dr=SNOWDRAG;
      const k=max(0,v*exp(-dr*dt)-95*(M0.slip+1)/2*dt)/v;b.vx*=k;b.vy*=k}
    b.x+=b.vx*dt;b.y+=b.vy*dt;
  }
}
const cloneS=S=>({...S,B:S.B.map(b=>({...b,c:[]})),P:S.P.map(b=>({...b,c:[]})),item:S.item&&{...S.item},cnt:[...S.cnt],touch:{}});
const launch=(b,a,p)=>{const v=b.v*(.12+.88*p);b.vx=cos(a)*v;b.vy=sin(a)*v;b.ch=1;b.ride=b.hold=0};

/* ---------- 电脑对手：在脑子里先试打几十种 ---------- */
const value=(S,t)=>{let s=0;for(const b of S.B){const gy=b.t?Y1:Y0,v=b.in?1500:-hypot((b.x-450)*1.1,b.y-gy)+(b.big?70:0);s+=b.t===t?v:-.5*v}return s};
function plans(S,t){
  const L=[],gy=t?Y1:Y0;
  S.B.forEach((b,i)=>{if(b.t!==t||b.in)return;
    const go=(x,y,ps)=>{for(const p of ps)L.push({i,a:atan2(y-b.y,x-b.x),p})};
    go(450,gy,MAPS[S.map].slip<1?[.3,.55,.8,1]:[.55,.8,1]);go(370,gy,[1]);go(530,gy,[1]);go(-450,gy,[1]);go(1350,gy,[1]);
    if(S.item)go(S.item.x,S.item.y,[.7,1]);
    for(const o of S.B)if(!o.in&&o!==b&&o.t===t&&(o.y-b.y)*(t?1:-1)>60)go(o.x,o.y,[1]);
  });return L;
}
function trial(S,pl,t){const C=cloneS(S);launch(C.B[pl.i],pl.a,pl.p);for(let n=0;n<240;n++)step(C,1/110);return value(C,t)}

/* ---------- 声音：全部现场合成 ---------- */
let AC,master,muted=false;
try{muted=localStorage.sqMute==='1'}catch{}
function wake(){try{
  if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=muted?0:.8;const lim=AC.createDynamicsCompressor();lim.threshold.value=-10;lim.ratio.value=6;master.connect(lim).connect(AC.destination);
    bus=AC.createGain();bus.gain.value=MUSIC;bus.connect(master);noise=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const n=noise.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=random()*2-1;playSong(song);loadSounds()}
  if(AC.state!=='running'&&!document.hidden)AC.resume()}catch{}}
function tone(f0,f1,dur,vol,type='sine',when=0){if(!AC||AC.state!=='running')return;const t=AC.currentTime+when,o=AC.createOscillator(),g=AC.createGain();
  o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(master);o.start(t);o.stop(t+dur+.02)}
const chime=(L,g=.09)=>L.forEach((n,i)=>{const f=523*2**(n/12);tone(f,f,.4,.16,'triangle',i*g);tone(f*2,f*2,.25,.05,'sine',i*g)});
/* 背景音乐：现成的录音，只下载正在放的那一首 */
const SONGS=[{f:'funshine',n:'Funshine',by:'Kevin MacLeod',a:7.6,b:127.6},{f:'funkeriffic',n:'Funkeriffic',by:'Kevin MacLeod',a:37.6,b:106.17},{f:'merry',n:'We Wish You a Merry Christmas',by:'FreePD'}];
let song=0,songSrc=null,bus=null,songReq=0;try{song=(+localStorage.sqSong||0)%SONGS.length}catch{}
const load=async f=>AC.decodeAudioData(await(await fetch('audio/'+f)).arrayBuffer());
async function playSong(i){
  song=i;try{localStorage.sqSong=i}catch{}if(!AC)return;const id=++songReq,q=SONGS[i];if(songSrc){try{songSrc.stop()}catch{}songSrc=null}
  try{const buf=await load(q.f+'.mp3');if(id!==songReq)return;const o=AC.createBufferSource();o.buffer=buf;o.loop=true;if(q.b){o.loopStart=q.a;o.loopEnd=min(q.b,buf.duration)}o.connect(bus);o.start();songSrc=o}catch(e){console.warn('music',e)}
}
/* 撞击声：真实录音打底，加一层果冻的“啵嘤” */
const SMP={};let noise=null,lastHit=0;
async function loadSounds(){for(const n of['soft0','soft1','soft2','wood0','wood1','wood2','punch0','punch1','plank','bell'])load(n+'.wav').then(b=>SMP[n]=b).catch(()=>{})}
function smp(n,vol,rate=1){const b=SMP[n];if(!b||AC.state!=='running')return;const o=AC.createBufferSource(),g=AC.createGain();o.buffer=b;o.playbackRate.value=rate;g.gain.value=vol;o.connect(g).connect(master);o.start()}
function squelch(q,r){if(!noise)return;const t=AC.currentTime,o=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),k=clamp(60/r,.6,1.6);o.buffer=noise;f.type='bandpass';f.Q.value=4;f.frequency.setValueAtTime(1500*k,t);f.frequency.exponentialRampToValueAtTime(260*k,t+.13);g.gain.setValueAtTime(.55*q,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(f).connect(g).connect(master);o.start(t,random()*.5,.18)}
function rubber(q,r,up=1){const t=AC.currentTime,o=AC.createOscillator(),l=AC.createOscillator(),lg=AC.createGain(),g=AC.createGain(),f=clamp(14500/r,95,420)*up,d=.2+.22*q;
  o.frequency.setValueAtTime(f*1.7,t);o.frequency.exponentialRampToValueAtTime(f*.75,t+.07);o.frequency.exponentialRampToValueAtTime(f*1.1,t+d);l.frequency.setValueAtTime(26,t);l.frequency.linearRampToValueAtTime(11,t+d);lg.gain.setValueAtTime(f*.3*q,t);lg.gain.linearRampToValueAtTime(0,t+d);l.connect(lg).connect(o.frequency);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.05+.24*q,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(master);o.start(t);l.start(t);o.stop(t+d+.02);l.stop(t+d+.02)}
function boing(r,v,kind='body'){
  if(!AC||AC.state!=='running')return;const t=AC.currentTime,q=clamp(v/1500,.06,1);if(t-lastHit<.03&&q<.5)return;lastHit=t;
  const k=random()*3|0,rate=clamp(66/r,.62,1.5)*(.94+random()*.12);
  if(kind==='wall'){smp('wood'+k,.75*q,rate);if(q>.5)smp('plank',.45*q,rate)}else smp('soft'+k,.35+.9*q,rate);
  squelch(q,r);rubber(q,r,kind==='candy'?1.7:1);if(kind==='candy')smp('bell',.3*q,1.9);
  if(q>.55){smp('punch'+(k&1),.8*q,rate*.9);tone(130,42,.22,.4*q);if(bus){bus.gain.cancelScheduledValues(t);bus.gain.setValueAtTime(MUSIC*.45,t);bus.gain.linearRampToValueAtTime(MUSIC,t+.35)}}
}
const MUSIC=.42,PENTA=[0,2,4,7,9,12,14,16,19,21,24];
document.addEventListener('visibilitychange',()=>{if(AC)document.hidden?AC.suspend():wake()});
for(const e of['pointerup','click','touchend'])addEventListener(e,wake,true);

/* ---------- 画面：three.js 画模型，上面一层 2D 画布画瞄准线、碎屑和雪花 ---------- */
const cv=$('cv'),g=cv.getContext('2d'),glc=$('gl');
let GL=null;try{GL=new THREE.WebGLRenderer({canvas:glc,antialias:true,alpha:true,stencil:true,powerPreference:'high-performance'})}catch{}
if(!GL)$('nogl').hidden=false;
let VW=0,VH=0,DPR=1,glDPR=0,sc=1,rot=0,scene='title',S=null,T=0,shake=0,freeze=0,slow=0,parts=[],flakes=[];
const world=new THREE.Scene(),cam=new THREE.PerspectiveCamera(26,1,4,140),FOV=26*PI/180,V3=new THREE.Vector3(),ray=new THREE.Raycaster();
const gTitle=new THREE.Group();let gPlay=null,playKey='';
const CH={},CANDY=[],RING=[];let STAR=null;
/* 游戏坐标 → 三维坐标 */
const w3=(x,y,h=0)=>scene==='title'?[(x-S.ar.x1/2)/100,(S.ar.y1-y)/100,0]:rot?[(H/2-y)/100,h/100,(x-W/2)/100]:[(x-W/2)/100,h/100,(y-H/2)/100];
const toS=(x,y,h=0)=>{V3.set(...w3(x,y,h)).project(cam);return[(V3.x+1)/2*VW,(1-V3.y)/2*VH]};
const toL=(X,Y)=>{ray.setFromCamera({x:X/VW*2-1,y:1-Y/VH*2},cam);const o=ray.ray.origin,d=ray.ray.direction;
  if(scene==='title'){const k=-o.z/d.z;return[(o.x+d.x*k)*100+S.ar.x1/2,S.ar.y1-(o.y+d.y*k)*100]}
  const k=-o.y/d.y,x=(o.x+d.x*k)*100,z=(o.z+d.z*k)*100;return rot?[z+W/2,H/2-x]:[x+W/2,z+H/2]};

/* 每隔几秒看一眼帧率，手机吃力就降一点清晰度 */
let slowN=0,frameN=0,maxDPR=2;
function pace(dt){if(document.hidden||dt>.4)return;frameN++;if(dt>.026)slowN++;if(frameN>=120){if(slowN>70&&maxDPR>1){maxDPR=max(1,maxDPR-.35);sizeGL()}frameN=slowN=0}}
function sizeGL(){if(!GL)return;GL.setPixelRatio(min(maxDPR,devicePixelRatio||1));GL.setSize(VW,VH,false)}

function buildAll(){
  for(const id in CAST){CH[id]=softMesh(makeCreature(FORMS[id]));world.add(CH[id].g)}
  for(const col of['#d9644e','#5b9cb8']){const cg=makeCandy(col);CANDY.push(Array.from({length:3},()=>{const c=softMesh(cg);world.add(c.g);return c}))}
  STAR=softMesh(makeStar());world.add(STAR.g);
  const rg=new THREE.RingGeometry(1.1,1.22,48);rg.rotateX(-PI/2);
  for(let i=0;i<20;i++){const m=new THREE.Mesh(rg,new THREE.MeshBasicMaterial({color:'#fff',transparent:true,depthWrite:false}));m.renderOrder=2;m.position.y=.01;RING.push(m);world.add(m)}
  // 首页：雪地、松林、小屋
  const f=new Build();f.disc(0,-20,90,24,'#e3e9dc');f.disc(-9,-13,16,6,'#d3ddc9',.1,3);f.disc(12,-16,18,6,'#d3ddc9',.1,4,1);f.disc(0,-4,40,5.5,'#eef1e6',.05,4);f.disc(0,.5,60,3.2,'#f6f7ee');f.disc(-5,-5.5,6,1.1,'#dfe7d6',.14,3,2);f.disc(6,-2.6,5,.6,'#e3eadb',.14,3);
  gTitle.add(ground(f));
  const h=new Build();for(const[x,z,rx,ry,c]of[[-26,-62,34,11,'#b9cdbd'],[24,-66,40,13,'#c2d3c6'],[2,-58,26,7,'#aec5b0']])h.ell([x,-1,z],[rx,ry,10],c,[0,0,0],40,16);
  for(const[x,y,z,s]of[[-10,18,-50,1.6],[13,22,-52,2],[-2,27,-54,1.3],[24,15,-50,1.4],[-26,24,-52,1.8]]){h.at(x,y,z,0,0,0,s);h.ell([0,0,0],[1.7,.75,.6],'#f7f8f1');h.ell([-1.3,-.2,0],[1.2,.5,.5],'#f7f8f1');h.ell([1.4,-.2,.1],[1.3,.48,.5],'#f1f4ec');h.ell([.5,.35,.1],[1,.7,.5],'#fdfdf7')}h.at();
  gTitle.add(solid(h,false));
  const far=new Build();for(let i=0;i<34;i++){const x=(i-16.5)*2.1+sin(i*5.1)*.7,z=-22-((i*7)%5)*2;pine(far,x,z,2.1+sin(i*3.7)*.45,1,i)}
  gTitle.add(solid(far,false));const t=new Build();
  for(const[x,z,s]of[[-5.2,-7,1.9],[-7.4,-10,2.4],[5.4,-8.5,1.8],[-11,-9,2.6],[13.5,-9,2.7],[-15.5,-12,2.9],[17.5,-12,2.8]])pine(t,x,z,s,1,x);
  house(t,2.1,-12.5,1.25,-.22);crates(t,-2.4,-9.8,.9,.3);fence(t,-22,-6.6,-3.2,-6.2);fence(t,4.2,-6.2,22,-6.6);present(t,-.9,-8.6,.8,CORAL,'#b9503c',.3);present(t,-.1,-9.2,1,TEAL,'#2f716d',-.2);
  gTitle.add(solid(t));world.add(gTitle);
}
/* 对战场地：每张地图竖屏和横屏各摆一次 */
const THEME={
  meadow:{base:'#dfe6d6',spots:['#eff2e8','#cbd7bf'],rim:'#a9bb93',floor:['#b6c69f','#adbf97'],line:'#eef0dc',mark:'#dfe6cb'},
  lake:{base:'#e6edec',spots:['#f6f8f4','#d3e0e0'],rim:'#8fb4c6',floor:['#b9d6df','#b2d1dc'],line:'#e9f4f5',mark:'#dcecf0'},
  toys:{base:'#c99d6c',rim:'#a84f3e',floor:['#ead6ac','#e4cea2'],line:'#cf6a53',mark:'#d98a6c'}};
let LANES=[];
function buildPlay(){
  const id=MAPS[S.map].id,key=id+rot;if(playKey===key)return;playKey=key;if(gPlay){world.remove(gPlay);gPlay.traverse(o=>o.geometry&&o.geometry.dispose())}
  gPlay=new THREE.Group();LANES=[];const hx=rot?6.3:4.5,hz=rot?4.5:6.3,f=new Build(),b=new Build(),K=THEME[id],toys=id==='toys',lake=id==='lake',P=(x,y)=>{const q=w3(x,y);return[q[0],q[2]]};
  const rnd=(i,k=1)=>{const v=sin(i*127.1+k*311.7)*43758.5;return v-Math.floor(v)},stroke=(x0,z0,x1,z1,w,c)=>{const L=hypot(x1-x0,z1-z0),u=(z1-z0)/L*w,v=-(x1-x0)/L*w;f.grid(1,4,(t,_,k,j)=>k?[[x0+u,0,z0+v],[x1+u,0,z1+v],[x1-u,0,z1-v],[x0-u,0,z0-v]][j]:[(x0+x1)/2,0,(z0+z1)/2],c,true)};
  f.disc(0,0,70,70,K.base);
  if(toys){ // 木地板
    for(let i=0;i<44;i++){const z=(i-22)*1.1;f.quad(-34,z,34,z+1.05,['#d6ac7b','#d1a574','#dab384'][i*5%3]);for(let j=0;j<7;j++){const x=(j-3.5)*7+rnd(i,3)*6;f.quad(x,z,x+.05,z+1.05,'#b98c5d')}}
  }else for(let i=0;i<46;i++){const x=(rnd(i)-.5)*46,z=(rnd(i,2)-.5)*44;f.disc(x,z,1.6+rnd(i,3)*2.6,.8+rnd(i,4)*1.5,K.spots[i%3?0:1],.13,3+i%2,i)}
  // 场地
  const slab=(rim,c)=>f.grid(1,40,(a,_,i,j)=>{const q=(j/10|0)*PI/2+(j%10)/9*PI/2,sx=[1,1,-1,-1][j/10|0],sz=[1,-1,-1,1][j/10|0];return i?[sx*(hx+rim-.7)+sin(q)*.7,0,sz*(hz+rim-.7)+cos(q)*.7]:[0,0,0]},c,true);
  if(toys)slab(.62,'#8f4032');slab(.5,K.rim);
  const n=14;for(let i=0;i<n;i++){const y0=Y0+i*90,[x0,z0]=P(0,y0),[x1,z1]=P(W,y0+90);f.quad(min(x0,x1),min(z0,z1),max(x0,x1),max(z0,z1),K.floor[(i+1)%2])}
  if(lake){ // 冰面反光和冰刀划痕
    for(let i=0;i<9;i++){const x=(rnd(i,5)-.5)*hx*1.5,z=(rnd(i,6)-.5)*hz*1.6,L=.5+rnd(i,7)*.8;stroke(x-L,z+L*.8,x+L,z-L*.8,.07+.13*rnd(i,8),'#cbe3ea')}
    for(let i=0;i<7;i++){const x=(rnd(i,15)-.5)*hx*1.4,z=(rnd(i,16)-.5)*hz*1.5,R=.7+rnd(i,17),a0=rnd(i,18)*TAU;for(let k=0;k<9;k++){const a=a0+k*.17,c=a+.17;stroke(x+sin(a)*R,z+cos(a)*R,x+sin(c)*R,z+cos(c)*R,.016,'#e4f2f5')}}
    for(let i=0;i<5;i++){let x=(i%2?1:-1)*hx*.98,z=(rnd(i,25)-.5)*hz*1.7;for(let k=0;k<4;k++){const X=x-(i%2?1:-1)*(.25+.3*rnd(i*9+k,2)),Z=z+(rnd(i*9+k,3)-.5)*.6;stroke(x,z,X,Z,.022*(1-k*.18),'#8fb7c9');x=X;z=Z}}
  }
  if(toys){for(let i=0;i<4;i++){const e=.22,[x0,z0]=P(0,Y0),[x1,z1]=P(W,Y1),X0=min(x0,x1)+e,X1=max(x0,x1)-e,Z0=min(z0,z1)+e,Z1=max(z0,z1)-e;[[X0,Z0,X1,Z0],[X0,Z1,X1,Z1],[X0,Z0,X0,Z1],[X1,Z0,X1,Z1]].slice(i,i+1).forEach(q=>stroke(...q,.045,'#d98a6c'))}}
  const line=(x,y,a,c)=>{const[u0,v0]=P(x,y),[u1,v1]=P(a,c);f.quad(min(u0,u1),min(v0,v1),max(u0,u1),max(v0,v1),K.line)};line(0,776,300,784);line(600,776,900,784);
  f.disc(0,0,1.5,1.5,K.line,0,1,0,60);f.disc(0,0,1.42,1.42,K.floor[0],0,1,0,60);
  for(let i=0;i<6;i++){const a=i*PI/3,X=sin(a),Z=cos(a);stroke(0,0,X,Z,.045,K.mark);for(const s of[-1,1])stroke(X*.55,Z*.55,X*.55+sin(a+s*.8)*.32,Z*.55+cos(a+s*.8)*.32,.04,K.mark)}
  if(id==='meadow'){for(let i=0;i<26;i++){const x=(rnd(i,7)-.5)*hx*1.9,z=(rnd(i,8)-.5)*hz*1.9;for(const k of[-1,0,1])f.disc(x+k*.09,z+abs(k)*.04,.035,.12,'#9bb085')}
    for(let i=0;i<14;i++){const s=i%2?1:-1,x=s*(hx*.93),z=(rnd(i,9)-.5)*hz*1.8;for(let k=0;k<5;k++)f.disc(x+sin(k*1.257)*.075,z+cos(k*1.257)*.075,.05,.05,i%3?'#fbf6e6':'#f0c9b4');f.disc(x,z,.04,.04,'#edbb62')}}
  // 盒子底
  for(const t of[0,1]){const[x0,z0]=P(GX0,t?Y1:0+8),[x1,z1]=P(GX1,t?H-8:Y0);f.quad(min(x0,x1),min(z0,z1),max(x0,x1),max(z0,z1),t?'#2f716d':'#b9503c')}
  gPlay.add(ground(f));
  for(const l of MAPS[S.map].lane){const y0=l[4]<0?l[3]:l[1],y1=l[4]<0?l[1]:l[3],L=laneMesh([w3(l[0],y0),w3(l[2],y0),w3(l[2],y1),w3(l[0],y1)],abs(y1-y0)/95);LANES.push(L);gPlay.add(L.m)}
  for(const q of MAPS[S.map].snow){const c=P(q[0],q[1]);drift(b,c[0],c[1],(rot?q[3]:q[2])/100,(rot?q[2]:q[3])/100,q[0])}
  const F=(x0,y0,x1,y1)=>{const a=P(x0,y0),c=P(x1,y1);(toys?blockWall:fence)(b,a[0],a[1],c[0],c[1],x0+y0|0)},m=24,gx=36;
  F(-m,Y0-m,-m,Y1+m);F(W+m,Y0-m,W+m,Y1+m);for(const y of[Y0-m,Y1+m]){F(-m,y,GX0-gx,y);F(GX1+gx,y,W+m,y)}
  const A=P(450,Y0),B=P(450,Y1);goalBox(b,A[0],A[1],rot?-PI/2:0,CORAL,'#e58a70');goalBox(b,B[0],B[1],rot?PI/2:PI,TEAL,'#5fa8a1');
  // 四周的布景；镜头前面只放矮的
  if(toys){
    if(rot){xmasTree(b,-8.6,-6.6,1.7);train(b,3.4,-6.4,.8,0);toyBlocks(b,-4.4,-6.3,.7,.2);toyBlocks(b,7.6,-6.4,.8,-.3,1);cane(b,-10.8,-3.6,.9,.2);cane(b,10.6,-3.4,.9,2.8,TEAL);xmasTree(b,11.8,-7,1.5);present(b,-7.1,-5.9,.8,TEAL,'#2f716d',.3);present(b,-10.2,-5.6,.9,CORAL,'#b9503c',-.2);present(b,9.4,-6,.7,GOLD,'#dca54e',.4);present(b,-9.6,5.6,.8,CORAL,'#b9503c',.3);toyBlocks(b,9.9,5.4,.6,-.3,2);present(b,-13,.5,1,GOLD,'#dca54e',.2);toyBlocks(b,13,1,.9,-.2,3);present(b,-14,-6,1.1,TEAL,'#2f716d')}
    else{xmasTree(b,-4.1,-9.6,1.15);train(b,4.3,-8.6,.55,0);cane(b,-6.1,-4,.8,.3);cane(b,6.1,-3.6,.8,2.8,TEAL);present(b,-2.9,-8.7,.55,TEAL,'#2f716d',.3);present(b,-5.2,-8.4,.6,CORAL,'#b9503c',-.2);toyBlocks(b,-6.4,.6,.55,.4);toyBlocks(b,6.4,1.6,.55,-.4,2);present(b,-3,8,.6,GOLD,'#dca54e',.3);present(b,3.2,8.1,.66,CORAL,'#b9503c',-.3);xmasTree(b,7.6,-9.8,1.3);present(b,-7.2,-7,.8,GOLD,'#dca54e');toyBlocks(b,2.4,-10.6,.6,.1,3)}
  }else{
    const trees=rot?[[-9.4,-6.4,1.5],[-7.2,-7.4,1.7],[-4.9,-6.9,1.3],[7.6,-7,1.6],[9.8,-6,1.7],[11.8,-3.6,1.6],[-11.6,-3.4,1.7],[-10.6,3.4,1.2],[11,3.6,1.25],[-13.6,.4,1.7],[13.8,.8,1.8],[-12.8,-7.4,1.9],[13.2,-8,2],[5.2,-8,1.5],[-16,-4,2],[16.4,-4,2],[-15.5,4,1.4],[15.6,4.4,1.4]]:[[-5.9,-8.4,1.2],[-7.6,-5.8,1.4],[6,-8.6,1.3],[7.4,-6,1.3],[-7.2,-1.4,1.2],[7.1,-1,1.1],[-7,3.6,1],[7.2,4.2,1],[-3.7,-9.6,1.3],[9.8,-3,1.6],[-10,-3.4,1.6],[-9.6,2,1.4],[9.6,2.4,1.4],[-9.8,-9,1.8],[9.8,-9.4,1.8]];
    trees.forEach(([x,z,s],i)=>{if(!lake||i%3!==1)pine(b,x,z,s,1,x*3+z)});
    if(lake){if(rot){igloo(b,-3.2,-7,.8,.25);lamp(b,2.6,-6,.9);lamp(b,-7.4,-5.9,.9);lamp(b,-9,5.6,.6);present(b,9.6,6,.75,TEAL,'#2f716d',-.3);drift(b,4.6,-6.2,1,.5);drift(b,-10,-1,.9,.8,2);drift(b,10.4,.6,1,.8,1)}
      else{igloo(b,4.1,-9.9,.62,-.25);lamp(b,-3.1,-8.4,.7);lamp(b,-6.2,.9,.7);lamp(b,6.2,1.6,.7);drift(b,-6.3,-3.6,.7,.6,1);drift(b,6.4,-3.4,.7,.6,2);present(b,-3,8,.6,TEAL,'#2f716d',.3);drift(b,3.6,8.1,.9,.4)}}
    else if(rot){crates(b,-2.9,-6.5,.9,.3);present(b,3.3,-6.2,.75,CORAL,'#b9503c',.4);present(b,-9.3,6,.8,TEAL,'#2f716d',.3);present(b,9.6,6,.75,GOLD,'#dca54e',-.3)}
    else{house(b,3.9,-10.6,.72,-.12);present(b,-3,8,.6,GOLD,'#dca54e',.3);present(b,3.2,8.1,.66,CORAL,'#b9503c',-.3);crates(b,-6.4,.9,.7,.5)}
  }
  gPlay.add(solid(b));world.add(gPlay);
}
function layout(){
  VW=innerWidth;VH=innerHeight;DPR=min(2,devicePixelRatio||1);cv.width=VW*DPR;cv.height=VH*DPR;if(!GL)return;sizeGL();
  cam.aspect=VW/VH;cam.clearViewOffset();
  if(scene==='title'){rot=0;const th=VH>VW?VW:VH*1.25;sc=th/900;if(S)Object.assign(S.ar,{x0:0,y0:-4000,x1:VW/sc,y1:VH/sc-34});
    const h=VH/sc/100,d=h/2/Math.tan(FOV/2);cam.position.set(0,h/2-.34,d);cam.lookAt(0,h/2-.34,0);cam.far=d+110;cam.near=max(2,d-6);cam.updateProjectionMatrix();cam.updateMatrixWorld();return}
  rot=VW>VH*1.05?1:0;face=TOUCH&&mode==='2p'&&!rot;document.body.classList.toggle('face',face);buildPlay();
  const top=VH<460?50:60,bot=face?60:VH<460?26:44,pitch=face?1.36:rot?.92:1.04,ex=rot?8:4.9,ez=rot?4.9:8,pts=[];for(const x of[-ex,ex])for(const z of[-ez,ez])pts.push([x,0,z]);pts.push([-1.8,rot?1:1.35,-ez+(rot?.4:.55)],[1.8,rot?1:1.35,-ez+(rot?.4:.55)]);
  let lo=10,hi=120,B;const fit=d=>{cam.position.set(0,sin(pitch)*d,cos(pitch)*d);cam.lookAt(0,0,0);cam.near=max(2,d-22);cam.far=d+60;cam.updateProjectionMatrix();cam.updateMatrixWorld();B=[1e9,-1e9,1e9,-1e9];for(const p of pts){V3.set(...p).project(cam);const x=(V3.x+1)/2*VW,y=(1-V3.y)/2*VH;B=[min(B[0],x),max(B[1],x),min(B[2],y),max(B[3],y)]}return B[1]-B[0]<=VW-10&&B[3]-B[2]<=VH-top-bot};
  for(let i=0;i<24;i++){const m=(lo+hi)/2;fit(m)?hi=m:lo=m}fit(hi);
  cam.setViewOffset(VW,VH,(B[0]+B[1]-VW)/2,(B[2]+B[3])/2-(top+(VH-top-bot)/2),VW,VH);cam.updateMatrixWorld();
  const a=toS(400,780),c=toS(500,780);sc=hypot(a[0]-c[0],a[1]-c[1])/100;
}
const dot=(c,x,y,rx,ry=rx,a=0)=>{c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);c.fill()};
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
/* 外形晃动 */
function wobble(b,dt){
  const d=b.d,v=b.dv,r=b.r,sp=hypot(b.vx,b.vy),va=atan2(b.vy,b.vx),st=min(.16,sp/9500),pu=b.pull;
  let pen=0;for(const[,h]of b.c)pen=max(pen,r-h);
  const n=min(3,Math.ceil(dt*120)),t=dt/n;
  for(let s=0;s<n;s++){let mean=0;
    for(let i=0;i<N;i++){const a=i/N*TAU;let tg=st*r*cos(2*(a-va))+pen*.3;
      if(pu){const c=cos(a-pu.a);tg+=r*pu.p*(.62*max(0,c)**5-.16*abs(sin(a-pu.a)))}
      const lap=d[(i+1)%N]+d[(i+N-1)%N]-2*d[i];
      v[i]+=((tg-d[i])*330+lap*260-v[i]*7.5)*t}
    for(let i=0;i<N;i++){d[i]=clamp(d[i]+v[i]*t,-.62*r,.75*r);mean+=d[i]}
    mean/=N;if(!pu&&!pen)for(let i=0;i<N;i++)d[i]-=mean*.25;
    for(const[a0,h]of b.c)for(let i=0;i<N;i++){const c=cos(i/N*TAU-a0);if(c>.15){const m=h/c-r;if(d[i]>m){d[i]=max(m,-.62*r);v[i]=min(v[i],0)}}}
  }
  jelly(b,dt,pen);b.ouch=max(0,b.ouch-dt);b.blink-=dt;if(b.blink<-.13)b.blink=2+random()*4;
}
const star=(c,x,y,r,a)=>{c.beginPath();for(let i=0;i<10;i++){const q=r*(i%2?.56:1),t=a+i*PI/5-PI/2;c.lineTo(x+cos(t)*q,y+sin(t)*q)}c.closePath()};
let FX=[],hits=0,punch=0;
const WORDS=['Boing!','Bonk!','Squish!','Pow!','Splat!'];
function impact(x,y,q,c,big){ // 地上的冲击波、爆开的星芒、重击时蹦出来的字
  if(FX.length>26)FX.splice(0,FX.length-26);
  FX.push({k:'ring',x,y,t:0,d:.32+.25*q,q,c:CREAM,r:big});if(q>.3)FX.push({k:'pow',x,y,t:0,d:.17+.1*q,q,c,a:random()*TAU});
  if(q>.7)FX.push({k:'ring',x,y,t:-.07,d:.5,q:q*.7,c,r:big*1.2});
  if(q>.55&&!FX.some(f=>f.k==='word'))FX.push({k:'word',x,y,t:0,d:.75,q,c,s:WORDS[random()*WORDS.length|0],a:(random()-.5)*.4});
}
function drawFX(){
  for(const f of FX){if(f.t<0)continue;const e=f.t/f.d,out=1-(1-e)**3;
    if(f.k==='ring'){const R=f.r*(.7+(.9+1.5*f.q)*out);g.globalAlpha=(1-e)*.9;g.strokeStyle=f.c;g.lineWidth=max(1,(1-e)*(5+13*f.q)*max(sc,.45));g.beginPath();for(let i=0;i<=26;i++)g.lineTo(...toS(f.x+cos(i/26*TAU)*R,f.y+sin(i/26*TAU)*R));g.stroke()}
    else{const[x,y]=toS(f.x,f.y,f.k==='word'?110+70*out:55);
      if(f.k==='pow'){const R=(45+115*f.q)*max(sc,.4)*(.45+.65*out);g.globalAlpha=1-e*e;for(const[m,c]of[[1,f.c],[.66,CREAM]]){g.fillStyle=c;g.beginPath();for(let i=0;i<20;i++){const a=f.a+i*TAU/20,k=R*m*(i%2?.5:i%4?.82:1.1);g.lineTo(x+cos(a)*k,y+sin(a)*k)}g.fill()}}
      else{const z=(20+20*f.q)*(e<.16?.4+e/.16*.8:e<.28?1.2-(e-.16)/.12*.2:1);g.save();g.translate(clamp(x,60,VW-60),max(y,70));g.rotate(f.a+(face&&f.y<780?PI:0));g.globalAlpha=min(1,(1-e)*3);g.font=`700 ${z}px "Fredoka","Arial Rounded MT Bold",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=z*.3;g.strokeStyle='#294944';g.strokeText(f.s,0,0);g.lineWidth=z*.14;g.strokeStyle=f.c;g.strokeText(f.s,0,0);g.fillStyle=CREAM;g.fillText(f.s,0,0);g.restore()}}}
  g.globalAlpha=1;
}
function burst(x,y,n,cols,sp=300,sz=9){if(calm)n=n/3|0;n=min(n,max(0,190-parts.length));for(let i=0;i<n;i++){const a=random()*TAU,v=sp*(.3+random());parts.push({x,y,vx:cos(a)*v,vy:sin(a)*v,l:1,k:1+random(),r:sz*(.5+random()),c:cols[random()*cols.length|0]})}}

/* 果冻的惯性：头会落在身体后面，再弹回来 */
function jelly(b,dt,pen){
  if(b.lx===undefined)Object.assign(b,{lx:0,ly:0,lvx:0,lvy:0,h:1,hv:0,yaw:0});
  const pu=b.pull,t=min(dt,.02),tx=pu?cos(pu.a)*pu.p*.75:clamp(-b.vx/3200,-.4,.4),ty=pu?sin(pu.a)*pu.p*.75:clamp(-b.vy/3200,-.4,.4);
  b.lvx+=((tx-b.lx)*190-b.lvx*7)*t;b.lvy+=((ty-b.ly)*190-b.lvy*7)*t;b.lx+=b.lvx*t;b.ly+=b.lvy*t;
  const th=1+pen/b.r*.45-(pu?pu.p*.2:0);b.hv+=((th-b.h)*260-b.hv*8)*t;b.h=clamp(b.h+b.hv*t,.6,1.5);
}
function pose(m,b,x,y,r,o={}){ // 把一只角色的状态交给它的模型
  const u=m.u,D=u.uD.value,up=scene==='title'&&!o.gift,off=rot&&!up?N/4:0;m.g.visible=true;
  for(let i=0;i<N;i++)D[i]=o.still?0:b.d[(i-off+N)%N]/b.r;
  u.uUp.value=up?1:0;u.uS.value=r/100;const flip=face&&b.t===1&&!up&&!o.gift;u.uTilt.value=up||o.gift?0:flip?-1.25:o.tilt??(face?.85:rot?.5:.6);
  if(o.pos)u.uPos.value.set(...o.pos);else{const p=w3(x,y);if(up)p[1]-=r/100;u.uPos.value.set(...p)}
  const lx=o.still||up?0:b.lx||0,ly=o.still||up?0:b.ly||0;u.uLean.value.set(rot?-ly:lx,rot?lx:ly);u.uH.value=(o.still?1:b.h||1)*(o.breath||1);
  const vx=rot&&!up?-b.vy:b.vx,want=b.pull?clamp((rot?sin(b.pull.a):-cos(b.pull.a))*.6,-.6,.6):clamp(vx/900,-.6,.6);b.yaw=lerp(b.yaw||0,flip?-want:want,.14);u.uYaw.value=(o.still?0:b.yaw)+(flip?PI:0);
  u.uF.value=o.still?0:min(.6,(b.flash||0)*.7);const M=o.mood||'';u.uEye.value=M==='happy'?3:M==='ouch'?4:M==='blink'?2:1;u.uMouth.value=M==='happy'?7:M==='ouch'||M==='wow'?6:5;
}

/* 两边同时玩，没有回合。face 表示两人面对面用一部竖放的手机 */
const TOUCH=(navigator.maxTouchPoints||0)>1,REST=2.5,NEED=3; // 出手后歇 2.5 秒；先赢 3 局
let face=false,wins=[0,0],round=1,clock=0,starT=0,notes=[null,null],goalAt=[-9,-9],hitT=0;const drags=new Map();
// phase：idle 首页, ready 倒数, live 对战, round 一局结束, over 整场结束
let streak=[0,0],mode='2p',mapI=0,phase='idle',cpu=null,shots=0,overT=0;
const mood=(b,v)=>(phase==='over'||phase==='round')&&scene==='play'&&b.t===S.win?'happy':b.ouch>0?'ouch':b.pull&&b.pull.p>.15||v>650?'wow':b.blink<0?'blink':'';
function draw(){
  g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,VW,VH);if(!S||!GL)return;
  const play=scene==='play',ring=(i,x,y,r,c,a=1)=>{const m=RING[i];m.visible=true;m.position.set(...w3(x,y,1));m.scale.setScalar(r/100);m.material.color.set(c);m.material.opacity=a};
  gTitle.visible=!play;if(gPlay)gPlay.visible=play;
  for(const k in CH)CH[k].g.visible=false;for(const m of RING)m.visible=false;STAR.g.visible=false;for(const m of CANDY.flat())m.g.visible=false;for(const l of LANES)l.u.uT.value=T*(calm?.3:1.1)%1;
  let ri=0;
  for(const b of S.B){const m=CH[b.id];if(b.in){
      b.st=min(1,(b.st||0)+.04);const e=b.st,won=(phase==='over'||phase==='round')&&S.win===b.t,k=GX0+36+(b.in-1)*72,tx=b.t?W-k:k,ty=b.t?Y1+72:Y0-72,j=e<1?sin(e*PI)*170:abs(sin(T*(won?7:2.2)+b.in))*(won?34:5);
      const p=w3(lerp(b.sx,tx,e),lerp(b.sy,ty,e));pose(m,b,0,0,lerp(b.r,34,e),{pos:[p[0],j/100+.02,p[2]],mood:'happy',still:1,breath:1+(e<1?.2*sin(e*TAU*1.5):.03*sin(T*4+b.in))});continue}
    const v=hypot(b.vx,b.vy);pose(m,b,b.x,b.y,b.r,{mood:mood(b,v),breath:v<20&&!b.pull?1+.025*sin(T*3+b.x):1});
    if(play){const mine=!(b.cd>0);ring(ri++,b.x,b.y,b.r*(1+(mine?.03*sin(T*5+b.x):0)),TEAM[b.t].c,mine?1:.25);if(b.pull||b===kb.b&&kbShown())ring(ri++,b.x,b.y,b.r*1.17,CREAM)}}
  if(play){
    S.P.forEach((p,i)=>{const m=CANDY[MAPS[S.map].slip<1?1:0][i],u=m.u;pose(m,p,p.x,p.y,p.r,{tilt:0});u.uYaw.value=0;u.uH.value=1+max(0,...p.c.map(c=>1-c[1]/p.r))*.5});
    if(S.item){const I=S.item,w=w3(I.x,I.y);STAR.g.visible=true;const u=STAR.u;u.uPos.value.set(w[0],.12+.1*sin(T*3),w[2]);u.uS.value=I.r/100*1.05;u.uTilt.value=rot?.55:.7;u.uYaw.value=sin(T*1.7)*.45;u.uUp.value=1}
  }
  const s=shake>0&&!calm?shake*.006:0;world.position.set((random()-.5)*s,0,(random()-.5)*s);
  GL.render(world,cam);world.position.set(0,0,0);
  if(play){
    restArt();for(const b of S.B)if(!b.in&&b.pull)aimArt(b);
    if(kb.b&&!kb.b.pull&&kbShown()&&phase==='live')aimArt(kb.b,{a:kb.a+PI,p:.8});
  }
  for(const p of parts){const[x,y]=toS(p.x,p.y,40);g.globalAlpha=min(1,p.l*1.6);g.fillStyle=p.c;dot(g,x,y,p.r*sc*(.4+.6*p.l))}g.globalAlpha=1;
  if(play){drawFX();const z=calm?1:1+punch*punch*.022,tr=z>1.001?`scale(${z})`:'';if(tr!==glc.style.transform)glc.style.transform=cv.style.transform=tr}
  if(!play||MAPS[S.map].id!=='toys')snowfall();
  if(play){if(round===1&&(phase==='ready'||phase==='live'&&!shots)){handHint(0);if(mode==='2p'&&TOUCH)handHint(1)}bigText()}
}
function snowfall(){g.fillStyle='#ffffffd8';for(const f of flakes)dot(g,f.x*VW,f.y*VH,f.r)}
/* 角色介绍里的头像 */
function portraits(){
  const L=$('cards').querySelectorAll('canvas');if(L[0].dataset.ok)return;L[0].dataset.ok=1;
  const R=new THREE.WebGLRenderTarget(256,256),c=new THREE.PerspectiveCamera(20,1,2,40),px=new Uint8Array(256*256*4),tmp=document.createElement('canvas');tmp.width=tmp.height=256;const tc=tmp.getContext('2d');
  c.position.set(0,3.2,10.4);c.lookAt(0,1.25,0);c.updateMatrixWorld();const sc0=new THREE.Scene(),keep=rot;rot=0;
  for(const el of L){const m=CH[el.dataset.id];sc0.add(m.g);pose(m,{d:[],r:1,vx:0,vy:0},0,0,100,{gift:1,still:1,pos:[0,0,0]});m.u.uYaw.value=.25;m.shadow.visible=false;
    GL.setRenderTarget(R);GL.setClearColor(0,0);GL.clear();GL.render(sc0,c);GL.readRenderTargetPixels(R,0,0,256,256,px);GL.setRenderTarget(null);
    const im=tc.createImageData(256,256);for(let y=0;y<256;y++)im.data.set(px.subarray((255-y)*1024,(256-y)*1024),y*1024);tc.putImageData(im,0,0);const x=el.getContext('2d');x.imageSmoothingQuality='high';x.clearRect(0,0,198,198);x.drawImage(tmp,0,0,198,198);m.shadow.visible=true;world.add(m.g)}
  rot=keep;R.dispose();
}
function aimPath(b,p){
  const C=cloneS(S),q=C.B[S.B.indexOf(b)],a=p.a+PI,dt=1/90;let stop=false,hitB=null;C.item=null;launch(q,a,p.p);const pts=[];
  for(let i=0;i<170&&!stop;i++){step(C,dt,(k,A,B)=>{if(A===q||B===q){stop=true;hitB=A===q?B:A}});if(q.in||hypot(q.vx,q.vy)<5)stop=true;pts.push([q.x,q.y])}
  // 撞到之后：自己和被撞的那只各往哪边走
  const two=[[q,TEAM[b.t].d,'#fffaf0']];if(hitB&&hitB.id)two.push([hitB,'#fffaf0',TEAM[hitB.t].c]);const run=two.map(z=>({z,L:[[z[0].x,z[0].y]]}));
  for(let i=0;i<70;i++){step(C,dt);for(const o of run){const k=o.z[0],e=o.L[o.L.length-1];if(!k.in&&hypot(k.x-e[0],k.y-e[1])>44)o.L.push([k.x,k.y])}}
  return{pts,run,n:0};
}
function aimArt(b,ghost){ // ghost：键盘还没蓄力时，只画方向
  const p=ghost||b.pull;if(!p||p.p<.01)return;
  if(p.p>=.1){if(!b.pv||++b.pv.n>=max(3,drags.size*2)){b.pv=aimPath(b,p);b.pv.n=-(random()*2|0)}const{pts,run}=b.pv;
    let acc=0,last=[b.x,b.y];const end=pts[pts.length-1];g.fillStyle='#fffaf0';g.strokeStyle=TEAM[b.t].d;g.lineWidth=1.5;
    for(const z of pts){acc+=hypot(z[0]-last[0],z[1]-last[1]);last=z;if(acc>34){acc=0;if(hypot(z[0]-b.x,z[1]-b.y)>b.r+10){const[x,y]=toS(...z);dot(g,x,y,max(3,8*sc));g.stroke()}}}
    g.strokeStyle=TEAM[b.t].d;g.lineWidth=2;g.setLineDash([5,5]);g.beginPath();for(let i=0;i<=40;i++)g.lineTo(...toS(end[0]+cos(i/40*TAU)*b.r,end[1]+sin(i/40*TAU)*b.r));g.stroke();g.setLineDash([]);
    g.lineWidth=1.5;for(const o of run)o.L.slice(1).forEach((c,i,A)=>{g.globalAlpha=1-.75*i/A.length;g.fillStyle=o.z[2];g.strokeStyle=o.z[1];const[x,y]=toS(...c);dot(g,x,y,max(2.5,6*sc));g.stroke()});g.globalAlpha=1}
  // 力度条：身后的彩色小珠
  if(ghost)return;const n=Math.round(p.p*8);for(let i=0;i<8;i++){const D=b.r*(1.55)+i*24,[x,y]=toS(b.x+cos(p.a)*D,b.y+sin(p.a)*D);g.fillStyle=i<n?['#6fa56b','#6fa56b','#a9b95e','#f2c55e','#edab52','#e8904a','#dc6a50','#c14a35'][i]:'#fffaf0b0';dot(g,x,y,max(3,(7+i)*sc))}
}
/* 刚弹过的在休息：脚下的圈慢慢补满 */
function restArt(){for(const b of S.B)if(b.cd>0&&!b.in){const k=1-b.cd/REST,n=Math.ceil(28*k);g.strokeStyle=TEAM[b.t].c;g.lineWidth=max(2.5,7*sc);g.lineCap='round';g.beginPath();for(let i=0;i<=n;i++){const a=i/28*TAU-PI/2;if(i/28>k)break;g.lineTo(...toS(b.x+cos(a)*b.r*1.16,b.y+sin(a)*b.r*1.16))}g.stroke()}}
/* 倒数、输赢的大字：面对面时两边各写一遍，各自朝着自己 */
function bigText(){
  for(const k of mode==='2p'?[0,1]:[0]){
    let a='',b='';if(phase==='ready'){a=clock>.6?String(min(3,Math.ceil(clock-.6))):'GO!';b=clock>.6?(round>1?`Round ${round}`:TOUCH||mode==='1p'?'Pull back & let go!':k?'Keyboard\nArrow keys: aim & switch\nHold Space, then let go!':'Mouse\nPull back & let go!'):''}
    else if(phase==='live'&&clock<.5&&!shots)a='GO!';
    else if(phase==='round'||phase==='over'){a=S.win===k?(phase==='over'?'You win!':'Yay!'):(phase==='over'?'Good game!':'So close!');b=`${wins[k]} : ${wins[1-k]}`}
    if(!a)continue;const solo=mode!=='2p',[x,y]=solo?toS(450,780):toS(450,rot?780:k?500:1060),z=clamp(min(VW,VH)*.17,40,92);
    g.save();g.translate(solo||!rot?x:VW*(k?.72:.28),y);if(face&&k)g.rotate(PI);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
    for(const[s,Z,Y,c]of[[a,a.length>4?z*.72:z,0,TEAM[k].c],[b,z*.32,z*.72,'#294944']])if(s)s.split('\n').forEach((s,i)=>{g.font=`700 ${Z}px "Fredoka","Arial Rounded MT Bold",sans-serif`;g.lineWidth=Z*.3;g.strokeStyle=CREAM;g.strokeText(s,0,Y+i*Z*1.35);g.fillStyle=c;g.fillText(s,0,Y+i*Z*1.35)})
    g.restore()}
}
function handHint(t){const b=S.B.find(b=>b.t===t&&CAST[b.id].k==='fast');if(!b)return;const f=T%2.4/2.4,k=f<.2?0:f<.7?(f-.2)*2:f<.85?1:0,s=t?-1:1,[x,y]=toS(b.x,b.y+s*k*150,30);
  g.globalAlpha=f>.92?0:1;g.save();g.translate(x,y);if(face&&t)g.rotate(PI);g.fillStyle='#fff';g.strokeStyle='#294944';g.lineWidth=2.5;g.lineJoin='round';g.beginPath();g.moveTo(-5,2);g.quadraticCurveTo(0,-6,5,2);g.lineTo(5,18);g.lineTo(19,21);g.quadraticCurveTo(25,24,22,34);g.lineTo(18,46);g.lineTo(-4,46);g.lineTo(-15,29);g.quadraticCurveTo(-14,22,-5,27);g.closePath();g.fill();g.stroke();g.restore();g.globalAlpha=1}

/* ---------- 流程 ---------- */
const say=(t,k)=>{for(const i of k===undefined?[0,1]:[k])notes[i]={t,u:T+1.7};bars()};
/* 两条比分：下面是草莓队，上面是薄荷队（面对面时转过去） */
const barTxt=['',''];
function bars(){for(const k of[0,1]){const n=notes[k];if(n&&T>n.u)notes[k]=null;const own=mode==='1p'?(k?'Computer':'You'):TEAM[k].n,solo=mode==='1p'&&k,
  t=notes[k]&&!solo?notes[k].t:k&&kbShown()&&kb.used<2&&phase==='live'?'Hold Space, release to launch':`${own} ${S.cnt[k]}/5  ${'★'.repeat(wins[k])}${'☆'.repeat(NEED-wins[k])}`;if(barTxt[k]!==t){barTxt[k]=t;$(k?'turn':'hint').textContent=t}}}
function toTitle(){scene='title';phase='idle';FX=[];glc.style.transform=cv.style.transform='';$('title').hidden=false;$('hud').hidden=$('hint').hidden=true;S={map:mapI,B:[],P:[],item:null,ar:{},grav:1700,touch:{},cnt:[0,0]};cpu=null;kb.b=null;drags.clear();face=false;document.body.classList.remove('rt','face');parts=[];layout();
  const w=S.ar.x1,h=S.ar.y1;Object.keys(CAST).sort(()=>random()-.5).forEach((id,i)=>S.B.push(mk(id,w*(.1+.8*(i%5)/4),h-300-(i/5|0)*260-random()*120,VH>VW?1.22:1)))}
/* 安卓：对战时全屏，边缘滑动不容易误触返回和通知栏。iPhone 的浏览器不支持；iPad 全屏时往下拉会退出，所以也不用 */
const ANDROID=/Android/i.test(navigator.userAgent);
async function fullscreen(on){if(!ANDROID)return;try{if(on){if(!document.fullscreenElement)await document.documentElement.requestFullscreen({navigationUI:'hide'});await screen.orientation.lock(mode==='2p'?'portrait':'any')}else if(document.fullscreenElement)await document.exitFullscreen()}catch{}}
function start(m,k=mapI){mode=m;mapI=k;wins=[0,0];round=1;kb.used=0;scene='play';barTxt[0]=barTxt[1]='';document.body.classList.add('rt');$('turn').style.background=TEAM[1].c;$('title').hidden=true;$('hud').hidden=$('hint').hidden=false;fullscreen(true);newRound()}
function newRound(){FX=[];hits=0;S=newBoard(mapI);S.cnt=[0,0];shots=0;parts=[];cpu=null;kb.b=null;kb.go=kb.held=0;drags.clear();notes=[null,null];goalAt=[-9,-9];phase='ready';clock=round===1&&mode==='2p'&&!TOUCH?6.6:3.6; // 电脑上多留几秒看按键说明
  starT=round>1?5:1e9; // 第一局没有星星糖
  layout();bars();chime([0,4,7])}
/* 出手 */
function shoot(b,a,p){b.pull=null;b.pv=null;launch(b,a,p);b.cd=REST;shots++;tone(180,620,.16,.25)}
function liveTick(dt){
  clock+=dt;if(T-hitT>1.1)hits=0;
  for(const b of S.B){if(b.in)continue;if(b.cd>0&&(b.cd-=dt)<=0){b.cd=0;b.flash=.5}if(hypot(b.vx,b.vy)<9)b.ride=0;if(b.big&&(b.bigT-=dt)<=0){b.big=0;tone(500,160,.3,.2)}}
  if(!S.item&&(starT-=dt)<=0){starT=8;spawnItem()}
  if(mode==='1p')cpuLive(dt);else kbTick(dt);
}
/* 电脑：想一会儿，拉一下，松手 */
function cpuLive(dt){
  if(!cpu){cpu={w:.6+random()*1.1};return}
  const c=cpu;if(c.w>0){c.w-=dt;return}
  if(!c.L){c.L=plans(S,1).filter(p=>!(S.B[p.i].cd>0)).sort(()=>random()-.5).slice(0,14);c.bv=-1e9;if(!c.L.length)cpu=null;return}
  if(c.L.length){const t0=performance.now();do{const p=c.L.pop(),b=S.B[p.i];if(b.in)continue;const v=trial(S,p,1)+random()*420;if(v>c.bv){c.bv=v;c.best=p}}while(c.L.length&&performance.now()-t0<4);return}
  if(!c.best){cpu=null;return}
  const p=c.best,b=S.B[p.i];if(b.in){b.pull=null;cpu=null;return}
  if(!c.go){c.go=0;p.a+=(random()+random()-1)*.14;b.hold=1}
  c.go+=dt;b.pull={a:p.a+PI,p:p.p*min(1,c.go/.5)};if(c.go>.65){cpu=null;shoot(b,p.a,p.p)}
}
function spawnItem(){for(let i=0;i<40;i++){const x=130+random()*640,y=740+random()*80;if([...S.B,...S.P].every(b=>b.in||hypot(b.x-x,b.y-y)>b.r+70)){S.item={x,y,r:38};return}}}
function win(t){S.win=t;letGo();if(++wins[t]<NEED){phase='round';clock=0;slow=.5;chime([0,4,7,12],.1);return}
  phase='over';overT=0;slow=.7;chime([0,4,7,12,7,12,16],.13)}
function onEv(k,a,b,v){
  if(k==='hit'){if(v<60)return;const kind=b?(b.fix?'candy':'body'):'wall',play=scene==='play',r=b&&!b.fix?min(a.r,b.r):a.r;boing(r,v,kind);
    if(v<170)return;
    const q=clamp(v/1500*(.8+.2*min(1.8,max(a.m,b&&!b.fix?b.m:0))),0,1),team=a.t!==undefined?TEAM[a.t].c:'#dc6a50',nx=b?(b.x-a.x)/(a.r+b.r):v&&a.x-a.r<S.ar.x0+4?-1:a.x+a.r>S.ar.x1-4?1:0,ny=b?(b.y-a.y)/(a.r+b.r):nx?0:a.y<(S.ar.y0+S.ar.y1)/2?-1:1,X=a.x+nx*a.r,Y=a.y+ny*a.r;
    if(q>.22){a.ouch=.25+.35*q;if(b)b.ouch=.25+.35*q}a.flash=max(a.flash||0,q);if(b)b.flash=max(b.flash||0,q);
    burst(X,Y,3+q*13|0,kind==='wall'?['#ffffff','#f6f8f2','#e3e9dc']:kind==='candy'?['#dc6a50',CREAM,'#f2c55e']:[CREAM,'#f2c55e',CAST[a.id].c[0],b.id?CAST[b.id].c[0]:CREAM],230+430*q,8+6*q);
    if(!play)return;
    impact(X,Y,q,kind==='wall'?'#cca87a':kind==='candy'?'#dc6a50':team,b&&b.fix?b.r:a.r*.8);
    if(kind!=='wall'&&q>.2){hits++;hitT=T;if(hits>1)chime([PENTA[min(hits-2,10)]]);if(hits>=3){const w=FX.find(f=>f.k==='word');const s2=hits+'x Combo!';if(w){w.s=s2;w.t=min(w.t,.1);w.q=max(w.q,.8)}else FX.push({k:'word',x:X,y:Y,t:0,d:.8,q:.8,c:'#dc6a50',s:s2,a:-.08})}}
    if(q>.5){freeze=max(freeze,.014+.025*q);shake=max(shake,3+8*q);punch=max(punch,q)}
  }else if(k==='goal'){chime([7,12,16],.08);burst(a.x,a.y,26,[TEAM[a.t].c,'#f2c55e','#fff1d4'],480,12);shake=6;a.pull=null;if(T-goalAt[a.t]>1.2)streak[a.t]=0;goalAt[a.t]=T;const k=++streak[a.t];say(k>1?k>2?`Wow! ${k} in a row!`:`Together! ${k} in one shot!`:CAST[a.id].n+' is in the box!',a.t);if(k>1){chime([12,16,19,24],.07);for(let i=0;i<3;i++)burst(GX0+i*180,a.y,16,['#f2c55e','#fff1d4',TEAM[a.t].c],620,13);freeze=.03}if(S.cnt[a.t]===5&&phase!=='over'&&phase!=='round')win(a.t)}
  else if(k==='eat'){[0,3,7,12].forEach((n,i)=>tone(200*2**(n/12),260*2**(n/12),.2,.22,'triangle',i*.07));burst(b.x,b.y,22,['#f2c55e','#fff1d4','#e8904a'],420,11);freeze=.04;a.bigT=8;starT=8;shake=7;say(CAST[a.id].n+' is HUGE now!',a.t)}
}
let acc=0,prev=0;
function tick(dt){
  T+=dt;shake=max(0,shake-dt*30);for(const f of flakes){f.y+=f.v*dt;f.x+=sin(T+f.r*9)*.008*dt;if(f.y>1.02){f.y=-.02;f.x=random()}}
  for(const f of FX)f.t+=dt;FX=FX.filter(f=>f.t<f.d);punch=max(0,punch-dt*5);
  if(freeze>0){freeze-=dt;return}
  if(scene==='play'&&$('dlg').open)return; // 打开菜单就暂停
  let sdt=dt;if(slow>0){slow-=dt;sdt=dt*.3}
  acc+=sdt;while(acc>1/240){step(S,1/240,onEv);acc-=1/240}
  for(const b of S.B)if(!b.in)wobble(b,sdt);for(const p of S.P){wobble(p,sdt);p.a+=dt*.25}
  if(scene==='play'&&phase==='live'&&!calm)for(const b of S.B)if(!b.in){const v=hypot(b.vx,b.vy);if(v>620&&parts.length<150&&(b.puff=(b.puff||0)+sdt)>.022){b.puff=0;parts.push({x:b.x-b.vx/v*b.r*.8+(random()-.5)*b.r*.7,y:b.y-b.vy/v*b.r*.8+(random()-.5)*b.r*.7,vx:b.vx*.12,vy:b.vy*.12,l:.75,k:2,r:b.r*(.16+.2*random()),c:v>1500?'#f2c55e':'#fffaf0'})}}
  for(const b of S.B)b.flash=max(0,(b.flash||0)-dt*6);for(const p of S.P)p.flash=max(0,(p.flash||0)-dt*6);
  for(const p of parts){p.x+=p.vx*sdt;p.y+=p.vy*sdt;p.vx*=.95;p.vy*=.95;p.l-=sdt*p.k}parts=parts.filter(p=>p.l>0);
  if(scene!=='play'||$('dlg').open)return;
  bars();
  if(phase==='ready'){const o=Math.ceil(clock-.6);clock-=dt;const n=Math.ceil(clock-.6);if(n!==o&&n>=0&&n<3)tone(n?440:880,n?440:880,.18,.2,'triangle');if(clock<=0){phase='live';clock=0}}
  else if(phase==='live')liveTick(sdt);
  else if(phase==='round'){clock+=dt;if(clock>2.4){round++;newRound()}}
  else if(phase==='over'){const o=overT;overT+=dt;if((overT*4|0)>(o*4|0)&&overT<4)burst(100+random()*700,300+random()*900,12,['#dc6a50','#3f8f8a','#f2c55e','#fff1d4','#8dbb68'],420,14);if(o<1.9&&overT>=1.9)menu('win')}
}
function loop(t){const raw=(t-prev)/1000||0,dt=min(.05,raw);prev=t;pace(raw);tick(dt);draw();requestAnimationFrame(loop)}

/* ---------- 操作：按住角色往后拉；选中后也可以在任意地方拉 ---------- */
const PULL=230;
cv.addEventListener('pointerdown',e=>{
  if(!GL)return;const[x,y]=toL(e.clientX,e.clientY);
  if(scene==='title'){for(const b of S.B)if(hypot(b.x-x,b.y-y)<b.r*1.2){b.vy=-900-random()*400;b.vx=(b.x-x)*12+(random()-.5)*300;b.ouch=.4;boing(b.r,900)}return}
  // 谁的手指先按到谁：按离得最近的角色，每根手指各拉一只，几只一起拉也行
  if(phase!=='live'||$('dlg').open)return;let best=null,bd=mode==='1p'?46:34;
    for(const b of S.B){if(b.in||b.pull||b.hold||mode==='1p'&&b.t)continue;const q=toS(b.x,b.y,b.r*(face?.6:1.1)),d=hypot(q[0]-e.clientX,q[1]-e.clientY)-b.r*sc*1.1+(b.cd>0?12:0);if(d<bd){bd=d;best=b}}
    if(!best)return;if(best.cd>0){tone(220,170,.1,.1);return}
    best.hold=1;drags.set(e.pointerId,{b:best,x,y});tone(420,560,.08,.12);try{cv.setPointerCapture(e.pointerId)}catch{}
});
cv.addEventListener('pointermove',e=>{const d=drags.get(e.pointerId);if(!d||d.b.in)return;const[x,y]=toL(e.clientX,e.clientY),dx=x-d.x,dy=y-d.y;d.b.pull={a:atan2(dy,dx),p:min(1,hypot(dx,dy)/PULL)}});
const drop=(e,ok)=>{const d=drags.get(e.pointerId);if(!d)return;drags.delete(e.pointerId);const b=d.b,p=b.pull;b.pull=null;b.hold=0;if(!ok||!p||p.p<.1||b.in)return;if(phase==='live')shoot(b,p.a+PI,p.p)};
cv.addEventListener('pointerup',e=>drop(e,true));cv.addEventListener('pointercancel',e=>drop(e,false));
/* ---------- 键盘：电脑上两人对战时控制薄荷队。左右转方向，上下换角色，按住空格蓄力，松开弹出 ---------- */
const kb={b:null,a:0,go:0,held:0,used:0,down:new Set()},KEYS={ArrowLeft:'L',KeyA:'L',ArrowRight:'R',KeyD:'R',ArrowUp:'U',KeyW:'U',ArrowDown:'N',KeyS:'N',Space:'F',Enter:'F',NumpadEnter:'F'};
const kbShown=()=>mode==='2p'&&(!TOUCH||kb.used),toGoal=b=>atan2(Y1-b.y,clamp(b.x,GX0+60,GX1-60)-b.x);
function kbPick(d){ // 换到下一只能弹的；都在休息就选最快好的那只
  const L=S.B.filter(b=>b.t===1&&!b.in&&![...drags.values()].some(q=>q.b===b)),R=L.filter(b=>!(b.cd>0));if(!L.length){kb.b=null;return}
  if(!R.length){kb.b=L.sort((a,b)=>a.cd-b.cd)[0];kb.a=toGoal(kb.b);return}
  const O=rot?R.sort((a,b)=>a.x-b.x):R.sort((a,b)=>a.y-b.y),i=O.indexOf(kb.b);kb.b=i<0?O[0]:O[(i+d+O.length)%O.length];kb.a=toGoal(kb.b)}
function kbTick(dt){
  if(!kbShown())return;const b=kb.b;
  if(kb.go&&(!b||b.in)){kb.go=0;if(b){b.pull=null;b.hold=0}}
  if(!kb.go&&(!b||b.in||b.cd>0))kbPick(1);
  if(!kb.b)return;
  const t=(kb.down.has('R')?1:0)-(kb.down.has('L')?1:0);kb.held=t?kb.held+dt:0;kb.a+=t*dt*(.7+min(2.1,kb.held*4)); // 点一下是微调，按住越转越快
  if(kb.go){kb.go+=dt;kb.b.hold=1;kb.b.pull={a:kb.a+PI,p:min(1,.15+kb.go*1.05)}}
}
addEventListener('keydown',e=>{const k=KEYS[e.code];if(!k||scene!=='play'||mode!=='2p'||$('dlg').open)return;e.preventDefault();wake();if(e.repeat)return;kb.down.add(k);
  if(phase!=='live')return;if(!kb.b)kbPick(1);kb.used=max(kb.used,1);
  if(!kb.go&&(k==='U'||k==='N')){kbPick(k==='U'?-1:1);tone(420,560,.08,.12)}
  if(k==='F'&&kb.b&&!kb.go){if(kb.b.cd>0||kb.b.hold){tone(220,170,.1,.1);return}kb.go=.001}});
addEventListener('keyup',e=>{const k=KEYS[e.code];if(!k)return;kb.down.delete(k);if(scene!=='play'||mode!=='2p'||$('dlg').open)return;e.preventDefault();
  if(k==='F'&&kb.go){const b=kb.b,p=b.pull;kb.go=0;b.hold=0;if(p&&phase==='live'&&!b.in){kb.used=2;shoot(b,kb.a,p.p);kbPick(1)}else b.pull=null}});
/* 被系统手势、来电、切换应用打断：全部松开，但不弹出去 */
function cancelPulls(){for(const d of drags.values()){d.b.pull=null;d.b.hold=0}drags.clear();kb.down.clear();if(kb.go){kb.go=0;if(kb.b){kb.b.pull=null;kb.b.hold=0}}}
addEventListener('blur',cancelPulls);document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelPulls()});
cv.addEventListener('touchcancel',cancelPulls);
// 屏幕上已经没有手指了，系统漏报的也收回来（稍等一下，让正常的松手先弹出去）
let fingers=0;for(const t of['touchstart','touchend'])cv.addEventListener(t,e=>{fingers=e.touches.length;if(!fingers)setTimeout(()=>{if(!fingers&&drags.size)cancelPulls()},80)},{passive:true});
/* 松开所有人 */
function letGo(){for(const b of S.B){b.pull=null;b.hold=0}drags.clear();kb.down.clear();kb.go=0;cpu=null}
addEventListener('gesturestart',e=>e.preventDefault());
cv.addEventListener('contextmenu',e=>e.preventDefault());for(const t of['touchstart','touchmove'])cv.addEventListener(t,e=>e.preventDefault(),{passive:false});

/* ---------- 弹窗 ---------- */
$('cards').innerHTML=[0,1,2,3,4].flatMap(i=>[0,1].map(t=>{const k=['big','small','fast','bouncy','plain'][i],id=Object.keys(CAST).find(q=>CAST[q].t===t&&CAST[q].k===k),c=CAST[id];return`<div class="${t?'B':'A'}"><canvas width="198" height="198" data-id="${id}"></canvas><span><b>${c.n}</b>${c.d}</span></div>`})).join('');
function credit(){const q=SONGS[song];$('mus').textContent=`Now playing: ${q.n} (${q.by})`}
function nextSong(){wake();playSong((song+1)%SONGS.length);credit()}
/* 选地图：图片是游戏里的实景 */
$('maps').replaceChildren(...MAPS.map((m,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML=`<img src="maps/${m.id}.jpg" alt="" width="300" height="300"><span><b>${m.n}</b>${m.d}</span>`;b.onclick=()=>{$('dlg').close();start(want,i)};return b}));
let want='2p';
const pick=m=>{want=m;menu('map')};
function menu(k){
  const d=$('dlg'),w=k==='win',mp=k==='map';if(d.open)d.close();
  letGo();
  $('dh').textContent=w?(mode==='1p'?(S.win?'The computer wins!':'You win!'):TEAM[S.win].n+' wins!'):mp?'Pick a map':k==='who'?'Meet the squishies':'Paused';
  $('dp').textContent=w?`${mode==='1p'?'You':TEAM[0].n} ${wins[0]} : ${wins[1]} ${mode==='1p'?'Computer':TEAM[1].n}`:'No turns, everyone plays at once! Pull back a squishy and let go, or use several fingers to launch a few together. Each one rests for a moment after a launch. Get all 5 into the gift box of your color on the far side to win the round. First to win 3 rounds!'+(TOUCH?'':' For 2 players, Strawberry uses the mouse and Mint uses the keyboard: ← → aim, ↑ ↓ switch, hold Space and release to launch.');
  $('dp').hidden=mp;$('maps').hidden=!mp;$('cards').hidden=k!=='who';
  const home=['Home',()=>{fullscreen(false);toTitle()}],map=['Change map',()=>pick(mode)];
  const B=w?[['Play again',()=>start(mode),1],map,home]:mp?[['Back',()=>{if(phase==='over')menu('win')}]]:k==='who'?[['Got it',()=>{},1]]:[['Resume',()=>{},1],['Next song',nextSong,0,1],['Restart',()=>start(mode)],map,home];
  $('db').replaceChildren(...B.map(([t,f,go,stay])=>{const b=document.createElement('button');b.className='big'+(go?' go':'');b.textContent=t;b.onclick=()=>{if(!stay)d.close();f()};return b}));
  if(k==='who'&&GL)portraits();
  $('mus').hidden=k!=='pause';credit();d.showModal();d.scrollTop=0;
}
$('dlg').addEventListener('cancel',e=>{if(phase==='over')e.preventDefault()});
$('b2p').onclick=()=>pick('2p');$('b1p').onclick=()=>pick('1p');$('bwho').onclick=()=>menu('who');$('bmenu').onclick=()=>{if(phase!=='over')menu('pause')};
const snd=()=>{$('son').style.display=muted?'none':'';$('soff').style.display=muted?'':'none'};snd();
$('bsnd').onclick=()=>{muted=!muted;if(master)master.gain.value=muted?0:.8;snd();try{localStorage.sqMute=muted?'1':'0'}catch{}};

flakes=Array.from({length:calm?0:60},()=>({x:random(),y:random(),r:1+random()*2.4,v:.025+random()*.05}));
addEventListener('resize',layout);
if(GL)buildAll();
toTitle();requestAnimationFrame(loop);
window.squishy={MAPS,start,drags,get wins(){return wins},get round(){return round},kb,get s(){return{S,phase,scene,mode,shots,sc,rot,info:GL&&GL.info.render}},toS,win,newBoard,plans,trial,step,launch,cloneS};
