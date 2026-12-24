/* 3D 模型：全部在这里用代码捏出来（没有外部模型文件）。
   风格参考便当当：哑光平涂、顶点上色、没有描边和高光，深色椭圆眼睛、短眉毛、ω 小嘴。
   角色单位：头的半径 = 1，脚底 y = 0，脸朝 +z。 */
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const mixc=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const CREAM='#fff1d4',INK='#33352f',CORAL='#dc6a50',TEAL='#3f8f8a',GOLD='#edbb62',BROWN='#7a5548',SNOW='#f6f8f2',WOOD='#9b7751',WOODL='#cca87a',WOODD='#805e40';

/* 收集顶点；所有形状都是“一圈一圈”的网格，绕一圈闭合 */
class Build{
  constructor(){this.p=[];this.c=[];this.t=[];this.ix=[];this.nn=[];this.m=new THREE.Matrix4();this.tag=0}
  at(x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1){this.m.compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(s,s,s));return this}
  grid(rows,seg,fn,col,flat){
    const base=this.p.length/3,P=[],v=new THREE.Vector3(),C=typeof col==='string'?hex(col):null;
    for(let i=0;i<=rows;i++)for(let j=0;j<seg;j++){const q=fn(i/rows,j/seg,i,j);v.set(q[0],q[1],q[2]).applyMatrix4(this.m);P.push(v.clone());this.p.push(v.x,v.y,v.z);const k=C||col(i/rows,j/seg,q,i,j);this.c.push(...k);this.t.push(this.tag)}
    // 形状怎么画都行，这里统一让面朝外（平面则朝上）
    const mid=P.reduce((s,q)=>s.add(q),new THREE.Vector3()).divideScalar(P.length);let vol=0;const T=[],e1=new THREE.Vector3(),e2=new THREE.Vector3(),e3=new THREE.Vector3();
    for(let i=0;i<rows;i++)for(let j=0;j<seg;j++){const A=i*seg+j,B=i*seg+(j+1)%seg,D=A+seg,E=B+seg;for(const t of[[A,D,B],[B,D,E]]){e1.subVectors(P[t[0]],mid);e2.subVectors(P[t[1]],mid);e3.subVectors(P[t[2]],mid);if(flat){e2.sub(e1);e3.sub(e1);vol+=e2.cross(e3).y}else vol+=e1.dot(e2.cross(e3));T.push(t)}}
    if(vol<0)for(const t of T)[t[1],t[2]]=[t[2],t[1]];
    const n=P.map(()=>new THREE.Vector3()),a=new THREE.Vector3(),b=new THREE.Vector3();
    {for(const[x,y,z]of T){a.subVectors(P[y],P[x]);b.subVectors(P[z],P[x]);a.cross(b);if(a.lengthSq()<1e-16)continue;n[x].add(a);n[y].add(a);n[z].add(a);this.ix.push(base+x,base+y,base+z)}}
    for(const r of[0,rows]){const o=r*seg;if(P[o].distanceToSquared(P[o+(seg>>1)])<1e-10){const s=new THREE.Vector3();for(let j=0;j<seg;j++)s.add(n[o+j]);for(let j=0;j<seg;j++)n[o+j].copy(s)}}
    for(const q of n){q.normalize();this.nn.push(flat?0:q.x,flat?1:q.y,flat?0:q.z)}
    return this;
  }
  /* 椭球 */
  ell(c,r,col,rot=[0,0,0],seg=18,rows=10){const M=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot)),v=new THREE.Vector3();
    return this.grid(rows,seg,(a,b)=>{const f=a*Math.PI,q=b*Math.PI*2;v.set(Math.sin(f)*Math.sin(q)*r[0],Math.cos(f)*r[1],Math.sin(f)*Math.cos(q)*r[2]).applyMatrix4(M);return[v.x+c[0],v.y+c[1],v.z+c[2]]},col)}
  /* 圆角方块 */
  box(c,h,r,col,rot=[0,0,0],k=3){const M=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot)),v=new THREE.Vector3(),seg=k*4,rows=k*2+1;r=Math.min(r,...h);
    return this.grid(rows,seg,(_,__,i,j)=>{const bot=i>=k+1,ii=bot?i-1:i,f=(bot?(ii-k)/k:ii/k)*Math.PI/2+(bot?Math.PI/2:0),q=((j/k|0)+(j%k)/(k-1))*Math.PI/2,cap=i===0||i===rows,sx=[1,1,-1,-1][j/k|0],sz=[1,-1,-1,1][j/k|0];
      const sf=Math.sin(f),dx=Math.sin(q)*sf,dz=Math.cos(q)*sf;
      v.set(cap?0:sx*(h[0]-r)+dx*r,(bot?-1:1)*(h[1]-r)+Math.cos(f)*r,cap?0:sz*(h[2]-r)+dz*r);if(i===1&&k>1){}v.applyMatrix4(M);return[v.x+c[0],v.y+c[1],v.z+c[2]]},col)}
  /* 沿一串点的圆管 */
  tube(pts,rad,col,seg=8,closed=false,flat=1){const cv=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)),closed),n=Math.max(8,pts.length*5),F=cv.computeFrenetFrames(n,closed),R=typeof rad==='function'?rad:()=>rad;
    return this.grid(n+(closed?0:2),seg,(_,b,i)=>{const k=closed?i:Math.min(n,Math.max(0,i-1)),cap=!closed&&(i===0||i===n+2),p=cv.getPointAt(k/n),q=b*Math.PI*2,r=cap?0:R(k/n);return[0,1,2].map(d=>{const e='xyz'[d];return p[e]+(F.normals[k][e]*Math.cos(q)+F.binormals[k][e]*Math.sin(q)*flat)*-r})},typeof col==='function'?(_,b,q,i)=>col(Math.min(1,Math.max(0,(i-1)/n)),b):col)}
  /* 地上的一片平色 */
  disc(x,z,rx,rz,col,wob=0,lobes=3,ph=0,seg=36){return this.grid(1,seg,(a,b)=>{const q=b*Math.PI*2,k=a*(1+wob*Math.sin(q*lobes+ph)+wob*.5*Math.sin(q*(lobes+2)+ph*2));return[x+Math.sin(q)*k*rx,0,z+Math.cos(q)*k*rz]},col,true)}
  quad(x0,z0,x1,z1,col){return this.grid(1,4,(a,b,i,j)=>i?[[x0,0,z0],[x0,0,z1],[x1,0,z1],[x1,0,z0]][j]:[(x0+x1)/2,0,(z0+z1)/2],col,true)}
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.nn,3));g.setAttribute('aC',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('tag',new THREE.Float32BufferAttribute(this.t,1));g.setIndex(this.ix);return g}
}

/* ---------- 十只角色 ---------- */
const HY=1.34,HR=[1,.86,.94]; // 头的中心高度和半径
function makeCreature(o){
  const b=new Build(),fur=o.fur,S=Math.sin,PI=Math.PI;
  const face=(x,y,off=0)=>{const z=HR[2]*Math.sqrt(Math.max(.02,1-x*x-(y/HR[1])**2)),n=new THREE.Vector3(x/HR[0]**2,y/HR[1]**2,z/HR[2]**2).normalize();return{p:[x+n.x*off,HY+y+n.y*off,z+n.z*off],rot:[-Math.asin(n.y),Math.atan2(n.x,n.z),0]}};
  const decal=(x,y,rx,ry,col,th=.03,off=0,spin=0)=>{const f=face(x,y,off),m=new THREE.Euler(f.rot[0],f.rot[1],0,'YXZ'),q=new THREE.Quaternion().setFromEuler(m).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,spin))),e=new THREE.Euler().setFromQuaternion(q);b.ell(f.p,[rx,ry,th],col,[e.x,e.y,e.z],14,6)};
  const line=(L,r,col,off=.012)=>b.tube(L.map(([x,y])=>face(x,y,off).p),r,col,6);
  const both=f=>{f(-1);f(1)};
  // 身体、手、脚
  const belly=o.belly;
  b.ell([0,.47,0],[.72,.52,.64],fur,[0,0,0],28,16);
  if(belly)b.ell([0,.45,.1],[.5,.43,.585],belly,[0,0,0],24,14);
  if(o.arm!==null)both(s=>b.ell([s*.68,.52,.24],[.17,.27,.17],o.hand||fur,[-.35,0,s*.55]));
  both(s=>b.ell([s*.3,.1,.26],[.23,.13,.3],o.foot||fur,[0,s*.2,0]));
  // 头
  b.ell([0,HY,0],HR,fur,[0,0,0],34,20);
  // 眼睛（1 平常 2 眨眼 3 开心 4 被挤到）
  const eo=o.eoff||0,ex=o.ex||.38,ey=o.ey??.03,big=o.eye||1;
  both(s=>{const X=s*ex;
    b.tag=1;decal(X,ey,.098*big,.15*big,INK,.028,.004+eo);decal(X-.03,ey+.062*big,.03,.036,'#fbfbf4',.014,.034+eo);
    b.tag=2;line([[X-.1,ey],[X,ey-.03],[X+.1,ey]],.022,INK,.014+eo);
    b.tag=3;line([[X-.115,ey-.05],[X-.06,ey+.055],[X,ey+.085],[X+.06,ey+.055],[X+.115,ey-.05]],.027,INK,.014+eo);
    b.tag=4;line([[X+s*.1,ey+.1],[X+s*.02,ey+.045],[X-s*.08,ey]],.026,INK,.014+eo);line([[X-s*.08,ey],[X+s*.02,ey-.045],[X+s*.1,ey-.1]],.026,INK,.014+eo);
    b.tag=0;
    if(!o.nobrow)line([[X-.085,ey+.27+(s<0?0:.03)],[X,ey+.305],[X+.085,ey+.27+(s<0?.03:0)]],.025,o.brow||BROWN,.016);
    decal(s*(ex+.26),ey-.22,.12,.07,o.cheek||'#e5927f',.012,.002,s*-.12)});
  // 嘴（5 平常 6 张开 7 大笑）
  const my=o.my??-.27,mc=o.mouth||'#603a34',mo=o.moff||.012;
  if(o.beak){b.ell(face(0,my+.06,.03).p,[.15,.075,.13],o.beak,[.1,0,0]);b.tag=6;b.ell(face(0,my-.04,.0).p,[.1,.09,.08],'#a94f45');b.tag=7;b.ell(face(0,my-.03,.0).p,[.1,.07,.08],'#a94f45');b.tag=0}
  else{
    b.tag=5;if(o.wide)line([[-.2,my+.03],[-.1,my-.03],[0,my-.045],[.1,my-.03],[.2,my+.03]],.02,mc,mo);else{line([[0,my],[-.05,my-.05],[-.11,my-.045],[-.15,my]],.018,mc,mo);line([[0,my],[.05,my-.05],[.11,my-.045],[.15,my]],.018,mc,mo)}
    b.tag=6;decal(0,my-.04,.075,.095,mc,.02,mo);decal(0,my-.075,.045,.045,'#cf6e63',.02,mo+.008);
    b.tag=7;decal(0,my-.05,.15,.1,mc,.02,mo);decal(0,my-.085,.09,.05,'#cf6e63',.02,mo+.009);b.tag=0;
    if(o.nose)decal(0,my+.095,o.nose[1],o.nose[2],o.nose[0],.05,mo);
  }
  // 头顶上的一个点（方便安耳朵、帽子）
  const top=(a,k=1)=>[S(a)*HR[0]*k,HY+Math.cos(a)*HR[1]*k];
  o.extra({b,face,decal,line,both,top});
  return b.geo();
}
const stripes=(a,b,n)=>(t)=>hex(S2(t*n)?a:b),S2=v=>Math.floor(v)%2===0;
function scarf(b,A,B2,y=.74,R=.7){
  const n=44;b.grid(n,10,(t,u)=>{const q=t*Math.PI*2,p=u*Math.PI*2,r=.115,w=Math.cos(p)*r,h=Math.sin(p)*r*1.05;return[Math.sin(q)*(R+w),y+h-.03*Math.cos(q),Math.cos(q)*(R*.95+w)]},(t,u,q,i)=>hex((i>>2)%2?A:B2));
  b.box([.27,y-.22,R*.95+.03],[.11,.2,.05],.04,(t,u,q)=>hex(Math.floor((q[1]+9)*11)%2?A:B2),[-.12,0,.12]);
}
function kerchief(b,c,d){const R=.7,y=.76;b.grid(30,8,(t,u)=>{const q=t*Math.PI*2,p=u*Math.PI*2;return[Math.sin(q)*(R+Math.cos(p)*.07),y+Math.sin(p)*.075,Math.cos(q)*(R*.95+Math.cos(p)*.07)]},c);b.ell([0,.58,.64],[.25,.2,.06],c,[-.12,0,0]);b.ell([0,.7,.76],[.085,.075,.07],d)}
function knitHat(b,c,d,a=-.1){b.at(0,HY+.44,-.03,-.2,0,a);b.ell([0,.1,0],[.84,.56,.82],c,[0,0,0],30,14);b.grid(36,10,(t,u)=>{const q=t*Math.PI*2,p=u*Math.PI*2;return[Math.sin(q)*(.86+Math.cos(p)*.09),.08+Math.sin(p)*.13,Math.cos(q)*(.82+Math.cos(p)*.09)]},(t,u,q,i)=>hex(i%4<2?d:'#efe0bf'));b.ell([0,.78,0],[.2,.19,.2],CREAM);b.at()}
function beret(b,c,d){b.at(.2,HY+.76,.02,-.12,0,-.26);b.ell([0,.05,0],[.52,.17,.5],c,[0,0,0],26,12);b.ell([0,-.05,0],[.4,.09,.39],d,[0,0,0],24,8);b.tube([[0,.18,0],[.02,.25,0],[.05,.31,0]],.03,d,6);b.at()}
function bow(b,c,d,y=.62,z=.7){for(const s of[-1,1])b.ell([s*.15,y,z],[.145,.1,.07],c,[0,s*-.25,s*.22]);b.ell([0,y,z+.03],[.06,.065,.06],d)}

const FORMS={
  bear:{fur:'#b67d55',belly:'#e6c49c',nose:['#4b3630',.085,.06],my:-.3,moff:.06,extra({b,both,top}){
    both(s=>{const[x,y]=top(s*.82,1);b.ell([x,y,-.05],[.25,.25,.15],'#b67d55');b.ell([x,y-.01,.06],[.15,.15,.08],'#e6c49c')});
    b.ell([0,HY-.26,.72],[.34,.25,.24],'#f0d6b2',[0,0,0],22,14);b.ell([0,.5,-.62],[.13,.13,.13],'#b67d55');scarf(b,CORAL,CREAM)}},
  chick:{fur:'#f4cf62',belly:'#fbe6a0',foot:'#e8964a',hand:'#eabf4c',beak:'#e8904a',my:-.17,ex:.4,extra({b}){
    beret(b,'#d65f4b','#b94a3a');bow(b,'#d65f4b','#b94a3a');b.ell([0,.5,-.6],[.16,.12,.2],'#eabf4c',[.6,0,0])}},
  bunny:{fur:'#efc1bb',belly:'#fae6dc',nose:['#cf7a74',.055,.04],my:-.22,extra({b,both}){
    both(s=>{const lean=s>0?.42:.12;b.at(s*.36,HY+.68,-.04,-.08,0,-s*lean);b.ell([0,.42,0],[.19,.58,.12],'#efc1bb',[0,0,0],18,16);b.ell([0,.42,.055],[.11,.44,.09],'#e09a97',[0,0,0],16,12);b.at()});
    b.ell([0,.42,-.64],[.2,.2,.18],'#fdf3e8');kerchief(b,'#d65f4b','#b94a3a')}},
  cat:{fur:'#e39a62',belly:'#fbead2',hand:'#fbead2',foot:'#fbead2',nose:['#cf7a74',.055,.04],my:-.25,moff:.06,extra({b,both,line,top}){
    both(s=>{const[x,y]=top(s*.66,.86);b.at(x,y,0,0,0,-s*.36);b.grid(9,16,(t,u)=>{const q=u*Math.PI*2,r=.3*Math.pow(1-t,.62);return[Math.sin(q)*r,t*.46,Math.cos(q)*r*.5]},'#e39a62');b.grid(8,14,(t,u)=>{const q=u*Math.PI*2,r=.19*Math.pow(1-t,.65);return[Math.sin(q)*r,.03+t*.33,.085+Math.cos(q)*r*.45-t*.06]},'#efb6a4');b.at()});
    b.ell([0,HY-.27,.66],[.42,.24,.24],'#fbead2',[0,0,0],22,14);
    for(const x of[-.17,0,.17])line([[x,.52],[x*.92,.62-(x?.02:0)],[x*.8,.74]],.038,'#b9673a',.004);
    both(s=>{for(const y of[-.12,-.24])line([[s*.8,y],[s*.88,y+.02],[s*.94,y+.03]],.03,'#b9673a',.004)});
    b.tube([[.1,.3,-.55],[.35,.35,-.85],[.7,.6,-.8],[.8,.95,-.7]],t=>.1-.02*t,(t)=>hex(t>.8?'#fbead2':'#e39a62'),10);
    b.grid(30,8,(t,u)=>{const q=t*Math.PI*2,p=u*Math.PI*2;return[Math.sin(q)*(.7+Math.cos(p)*.05),.75+Math.sin(p)*.06,Math.cos(q)*(.67+Math.cos(p)*.05)]},'#c9503f');b.ell([0,.65,.74],[.1,.1,.09],GOLD);b.ell([0,.62,.825],[.025,.035,.02],BROWN)}},
  deer:{fur:'#c08a5b',belly:'#f0dcbb',foot:'#6d4b41',my:-.33,moff:.05,nose:['#d2503f',.12,.1],extra({b,both,top,decal}){
    both(s=>{const x=s*.38,y=HY+.72;b.tube([[x,y,-.05],[x+s*.1,y+.26,-.06],[x+s*.12,y+.44,-.05],[x+s*.28,y+.66,-.03]],t=>.066-.026*t,'#ead1a4',9);b.tube([[x+s*.1,y+.3,-.06],[x-s*.03,y+.45,-.04],[x-s*.05,y+.6,-.02]],t=>.05-.02*t,'#ead1a4',8);
      const[u,v]=top(s*1.1,1.02);b.ell([u+s*.1,v,-.05],[.27,.14,.09],'#c08a5b',[0,0,s*.35]);b.ell([u+s*.1,v-.005,.02],[.18,.085,.06],'#eecab2',[0,0,s*.35])});
    b.ell([0,HY-.27,.7],[.34,.25,.24],'#f0dcbb',[0,0,0],22,14);for(const[x,y]of[[-.13,.6],[.12,.64],[0,.72]])decal(x,y,.045,.045,'#f0dcbb',.012);
    b.ell([0,.55,-.6],[.12,.15,.1],'#f7ecd6');scarf(b,'#c9503f','#f3e3c2')}},
  whale:{fur:'#7ba0c9',belly:'#eaf1f0',foot:'#6b8fb9',arm:null,ey:.1,ex:.46,my:-.12,moff:.035,wide:1,cheek:'#d99a9c',extra({b,both}){
    b.ell([0,HY-.33,.1],[.93,.56,.865],'#eaf1f0',[0,0,0],56,36);
    both(s=>{b.ell([s*.86,.62,.08],[.36,.1,.24],'#6b8fb9',[0,s*.4,s*-.55]);b.ell([s*.22,.62,-1.0],[.3,.09,.2],'#6b8fb9',[.2,s*.6,s*.2])});b.tube([[0,.4,-.5],[0,.42,-.75],[0,.6,-.98]],t=>.24-.12*t,'#7ba0c9',12);
    both(s=>b.tube([[0,HY+.82,-.05],[s*.03,HY+1.06,-.05],[s*.17,HY+1.2,-.05],[s*.29,HY+1.1,-.05]],t=>.062-.012*t,'#cfe6ea',8));
    scarf(b,'#3f8f8a','#f3efe0')}},
  berry:{fur:'#7f7bb6',belly:'#a9a5d3',foot:'#5f5a95',hand:'#6f6aa6',my:-.23,ex:.4,cheek:'#d08db0',brow:'#4a4577',extra({b}){
    b.at(0,HY+.79,0,.1,0,.05);b.grid(4,40,(t,u)=>{const q=u*Math.PI*2,st=.24+.26*Math.pow(Math.abs(Math.cos(q*2.5)),1.6),r=[0,.2,1,1.02,0][Math.round(t*4)]*st;return[Math.sin(q)*r,[.05,.05,.12+.1*r,.06+.1*r,-.08][Math.round(t*4)],Math.cos(q)*r]},'#565189');b.tube([[0,0,0],[.02,.16,0],[-.02,.3,.02]],.045,'#8a6a4a',8);b.ell([.24,.3,.02],[.27,.045,.14],'#7fb06e',[.25,.2,.42]);b.at();bow(b,TEAL,'#2f716d')}},
  peng:{fur:'#43597f',belly:'#f7f3e6',foot:'#e8964a',arm:null,beak:'#e8964a',my:-.2,ex:.34,ey:-.02,nobrow:1,eoff:.075,extra({b,both}){
    both(s=>b.ell([s*.27,HY-.1,.17],[.56,.6,.81],'#f7f3e6',[0,s*.06,0],48,32));both(s=>b.ell([s*.76,.52,.06],[.11,.34,.21],'#3a4d70',[0,0,s*.5]));b.ell([0,.25,-.6],[.16,.08,.2],'#3a4d70',[.3,0,0]);
    knitHat(b,TEAL,'#377f7a')}},
  frog:{fur:'#8dbb68',belly:'#f2e7b8',foot:'#79a857',my:-.18,wide:1,ex:.45,ey:.12,cheek:'#e0a07c',extra({b,both}){
    both(s=>b.ell([s*.47,HY+.66,.12],[.3,.29,.28],'#8dbb68',[0,0,0],20,14));both(s=>b.ell([s*.045,HY-.06,.945],[.016,.02,.01],'#4f7440'));
    kerchief(b,TEAL,'#2f716d')}},
  snow:{fur:'#f4f5ef',belly:null,foot:'#e4e9e6',arm:null,my:-.31,ex:.37,ey:.0,cheek:'#e9a596',extra({b,both}){
    b.grid(10,12,(t,u)=>{const q=u*Math.PI*2,r=.085*Math.pow(1-t,.7);return[Math.sin(q)*r+.03*t,HY-.13+Math.cos(q)*r-.04*t,.86+t*.42]},'#e58a45');
    both(s=>{b.tube([[s*.6,.5,.1],[s*.88,.62,.12],[s*1.08,.86,.14]],.045,WOOD,8);b.tube([[s*.94,.68,.12],[s*1.12,.7,.16]],.032,WOOD,6)});for(const y of[.32,.52])b.ell([0,y,y>.4?.635:.61],[.055,.055,.03],INK);
    b.at(.1,HY+.79,-.02,-.12,0,-.14);b.grid(8,30,(t,u,i)=>{const q=u*Math.PI*2,r=[0,.68,.7,.68,.44,.42,.45,.43,0][i],y=[-.03,-.03,.02,.07,.07,.3,.56,.61,.61][i];return[Math.sin(q)*r,y,Math.cos(q)*r]},'#3f4a5c');b.grid(3,30,(t,u,i)=>{const q=u*Math.PI*2,r=[.43,.455,.45,.42][i],y=[.08,.09,.22,.23][i];return[Math.sin(q)*r,y,Math.cos(q)*r]},TEAL);b.at();scarf(b,TEAL,'#f3efe0')}}
};

/* ---------- 道具和场景 ---------- */
function makeCandy(col='#d9644e'){const b=new Build(),n=12; // 薄荷糖弹簧：每一瓣单独成面，边界才利落
  for(let k=0;k<n;k++){const c=hex(k%2?col:CREAM),base=b.p.length/3,R=9,U=4,prof=t=>t<.72?[t/.72*.8,.62+.06*Math.cos(t/.72*1.5)]:[.8+.2*Math.sin((t-.72)/.28*2.2)/Math.sin(1.57)*1,.62-.6*Math.pow((t-.72)/.28,1.5)];
    for(let i=0;i<=R;i++)for(let j=0;j<=U;j++){const t=i/R,[r,y]=prof(t),q=(k+j/U)/n*Math.PI*2+(1-Math.min(1,r))*1.5;b.p.push(Math.sin(q)*r,Math.max(0,y),Math.cos(q)*r);const side=t>.75?(t-.75)*4:0;b.nn.push(Math.sin(q)*side,1-side*.8,Math.cos(q)*side);b.c.push(...c);b.t.push(0)}
    for(let i=0;i<R;i++)for(let j=0;j<U;j++){const a=base+i*(U+1)+j;b.ix.push(a,a+U+1,a+1,a+1,a+U+1,a+U+2)}}
  return b.geo()}
function makeStar(){const b=new Build();b.at(0,1,0);b.grid(12,60,(t,u)=>{const q=u*Math.PI*2,f=t*Math.PI,c5=Math.cos(q*5)*.5+.5,r=(.5+.55*Math.pow(c5,1.35))*Math.pow(Math.sin(f),.75);return[Math.sin(q)*r,Math.cos(q)*r,Math.cos(f)*.34*(1-.25*c5)]},'#f2c55e');
  for(const s of[-1,1]){b.ell([s*.2,.05,.31],[.055,.085,.03],INK);b.ell([s*.36,-.09,.27],[.075,.045,.02],'#e5927f')}b.tube([[-.07,-.07,.34],[0,-.11,.345],[.07,-.07,.34]],.018,'#603a34',6);return b.geo()}
function pine(b,x,z,s,snow=1,ry=0){
  b.at(x,0,z,0,ry,0,s);b.grid(3,10,(t,u,i)=>{const q=u*Math.PI*2,r=[.22,.17,.14,.12][i];return[Math.sin(q)*r,t*.8,Math.cos(q)*r]},'#96745a');
  const T=[[.45,1.4,.98,.3,9],[1.0,1.95,.78,.22,8],[1.55,2.65,.56,0,7]],C=['#a9c276','#7dab6e','#528a6c'];
  T.forEach(([lo,hi,R,r0,n],k)=>{const pt=(t,a,o)=>{const lobe=Math.pow(.5+.5*Math.cos(n*a+k*.9),.8),u=1-t,pl=.5*Math.pow(u,.85)+.5*Math.pow(Math.sin(Math.PI/2*u),1.2),hem=u**2.2,r=(r0+(R-r0)*pl)*(1+.06*lobe*hem)+o;return[Math.sin(a)*r,lo+(hi-lo)*t-.085*lobe*hem+o*.6,Math.cos(a)*r]};
    const c=hex(C[k]);b.grid(8,36,(v,u,i)=>{const a=u*Math.PI*2;if(i===0)return[0,hi,0];if(i===8){const q=pt(0,a,0);return[q[0]*.2,lo+.16,q[2]*.2]}return pt(((7-i)/6)**1.4,a,0)},(v,u,q,i)=>i===8?c.map(e=>e*.8):mixc(c,[1,1,1],.06*v));
    if(snow)b.grid(5,36,(v,u,i)=>{const a=u*Math.PI*2;if(i===0)return[0,hi+.03,0];const w=.5+.1*Math.cos(5*a+k*2)+.05*Math.cos(9*a);return pt(1-(1-w)*(i/5)*1.15,a,i===5?-.01:.035)},SNOW)});b.at()}
function fence(b,x0,z0,x1,z1){const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/1.05)),ry=-Math.atan2(z1-z0,x1-x0);
  for(let i=0;i<=n;i++){const t=i/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t,j=Math.sin(i*7.3+x0)*.04;b.box([x,.25,z],[.085,.28,.085],.03,mixc(hex(WOOD),hex(WOODL),.12+j),[j*.6,ry,j]);b.ell([x,.54,z],[.125,.08,.125],SNOW,[0,0,0],12,8)
    if(i<n){const X=x+(x1-x0)/n/2,Z=z+(z1-z0)/n/2;for(const y of[.18,.38])b.box([X,y,Z],[L/n/2+.04,.055,.035],.02,mixc(hex(WOODL),hex(WOOD),.1+Math.sin(i*3+y*9)*.1),[0,ry,Math.sin(i*5+y*30)*.02])}}}
Build.prototype._box=Build.prototype.box;Build.prototype.box=function(c,h,r,col,rot,k){return this._box(c,h,r,Array.isArray(col)?()=>col:col,rot,k)};
function bigBow(b,x,y,z,s,ry=0){b.at(x,y,z,0,ry,0,s);for(const k of[-1,1]){b.tube([[0,0,0],[k*.28,.26,.02],[k*.62,.24,0],[k*.6,.02,0],[k*.26,-.02,.02],[0,0,0]],.085,GOLD,8,false,1.5);b.tube([[0,0,.05],[k*.2,-.06,.2],[k*.34,-.14,.34]],.06,'#dca54e',6,false,1.5)}b.ell([0,.03,.03],[.13,.12,.13],'#f6cf7e');b.at()}
function present(b,x,z,s,c,d,ry=0){b.at(x,0,z,0,ry,0,s);b.box([0,.38,0],[.46,.38,.46],.05,c);b.box([0,.78,0],[.52,.12,.52],.05,d);b.box([0,.45,0],[.09,.462,.535],.02,CREAM);b.box([0,.45,0],[.535,.462,.09],.02,CREAM);const m=b.m.clone();bigBow(b,x,.93*s,z,s*.55,ry);b.at()}
/* 球门：打开的礼物盒。dir 是盒子朝外的方向 */
function goalBox(b,cx,cz,ry,c,d){b.at(cx,0,cz,0,ry,0);const w=1.8,D=1.42; // 本地坐标：开口在 z=0，盒身往 -z
  b.box([0,.3,-D],[w+.17,.36,.1],.06,c);for(const s of[-1,1]){b.box([s*(w+.08),.3,-D/2-.02],[.1,.36,D/2+.06],.06,c);b.box([s*(w+.08),.64,-D/2-.02],[.14,.06,D/2+.12],.04,d)}b.box([0,.64,-D],[w+.22,.06,.14],.04,d);
  b.box([0,.32,-D],[.2,.37,.125],.03,CREAM);for(const s of[-1,1])b.box([s*(w+.08),.32,-D/2],[.125,.37,.2],.03,CREAM);b.at();
  const o=new THREE.Vector3(0,.72,-D-.02).applyAxisAngle(new THREE.Vector3(0,1,0),ry);bigBow(b,cx+o.x,o.y,cz+o.z,.8,0)}
function house(b,x,z,s,ry=0){b.at(x,0,z,0,ry,0,s);b.box([0,1.05,0],[1.9,1.1,1.3],.06,'#f3e3c0');b.box([0,.12,0],[1.98,.16,1.38],.05,'#b5a48c');
  for(const k of[-1,1]){b.box([k*1.86,1.05,1.27],[.09,1.1,.09],.03,WOOD);b.box([0,2.62,k*.82],[2.25,.09,1.2],.05,k>0?'#cf5f49':'#bd5340',[k*.62,0,0]);b.box([0,2.76,k*.84],[2.18,.08,1.02],.07,SNOW,[k*.62,0,0]);
    b.grid(1,4,(t,u,i,j)=>i?[[k*1.86,2.1,1.28],[k*1.86,2.1,-1.28],[k*1.86,3.0,0],[k*1.86,3.0,0]][j]:[k*1.86,2.4,0],'#ead7b0')}
  b.ell([0,3.38,0],[2.18,.13,.2],SNOW);b.box([0,.78,1.32],[.42,.78,.06],.04,TEAL);b.box([0,1.6,1.34],[.52,.07,.09],.03,WOOD);b.ell([.26,.76,1.4],[.05,.05,.05],GOLD);
  for(const k of[-1,1]){b.box([k*1.12,1.18,1.31],[.38,.4,.05],.03,CREAM);b.box([k*1.12,1.18,1.33],[.31,.33,.05],.02,'#f7d489');b.box([k*1.12,1.18,1.37],[.025,.33,.03],.01,CREAM);b.box([k*1.12,1.18,1.37],[.31,.025,.03],.01,CREAM);b.box([k*1.12,.74,1.42],[.44,.07,.12],.03,WOOD);b.ell([k*1.12,.83,1.42],[.42,.07,.12],SNOW)}
  b.grid(24,8,(t,u)=>{const q=t*Math.PI*2,p=u*Math.PI*2;return[Math.sin(q)*(.2+Math.cos(p)*.06),1.15+Math.cos(q)*(.2+Math.cos(p)*.06),1.42+Math.sin(p)*.05]},'#5f9a6c');b.ell([0,.97,1.48],[.06,.05,.04],CORAL);
  b.box([1.15,3.25,-.5],[.24,.55,.24],.04,'#b98a6c');b.ell([1.15,3.82,-.5],[.3,.1,.3],SNOW);b.at()}
function crates(b,x,z,s=1,ry=0){b.at(x,0,z,0,ry,0,s);for(const[X,Y,r]of[[0,.32,0],[.72,.32,.1],[.3,.93,-.12]]){b.box([X,Y,0],[.32,.3,.32],.03,WOODL,[0,r,0]);for(const y of[-.17,.17])b.box([X,Y+y,0],[.34,.05,.34],.02,WOOD,[0,r,0])}b.ell([.3,1.24,0],[.33,.08,.33],SNOW);b.at()}

/* 冰湖：雪堆、冰屋、路灯 */
function drift(b,x,z,rx,rz,ph=0){b.ell([x,0,z],[rx,.1,rz],'#fbfcf7',[0,0,0],30,8);for(let i=0;i<9;i++){const a=i/9*Math.PI*2+ph,k=.86+.1*Math.sin(i*2.7+ph);b.ell([x+Math.sin(a)*rx*k,0,z+Math.cos(a)*rz*k],[.3+.08*Math.sin(i*4),.17,.26],i%3?'#fbfcf7':'#eef3f0',[0,a,0],12,6)}}
function igloo(b,x,z,s,ry=0){b.at(x,0,z,0,ry,0,s);const C=['#eef4f5','#dde9ee'];b.grid(12,40,(t,u)=>{const q=u*Math.PI*2,f=t*Math.PI/2;return[Math.sin(q)*Math.sin(f)*1.6,Math.cos(f)*1.45,Math.cos(q)*Math.sin(f)*1.6]},(t,u,q,i,j)=>hex(C[((i>>1)+((j+(i>>1)*2)>>2))%2]));
  b.tube([[0,.42,1.2],[0,.42,1.7],[0,.42,2.05]],.62,'#dde9ee',18);b.ell([0,.42,2.1],[.44,.46,.06],'#4d6b80',[0,0,0],20,8);b.at()}
function lamp(b,x,z,s=1){b.at(x,0,z,0,0,0,s);b.tube([[0,0,0],[0,.8,0],[0,1.7,0]],.06,'#3f4a5c',8);b.ell([0,.05,0],[.2,.12,.2],SNOW);b.box([0,1.95,0],[.2,.24,.2],.05,'#f7d489');b.box([0,2.22,0],[.27,.05,.27],.03,'#3f4a5c');b.box([0,1.69,0],[.24,.04,.24],.02,'#3f4a5c');b.ell([0,2.29,0],[.24,.1,.24],SNOW);b.at()}
/* 玩具工坊：积木墙、积木、拐杖糖、圣诞树、小火车 */
const TOY=['#dc6a50','#edbb62','#3f8f8a','#8dbb68','#7ba0c9','#f3e3c0'];
function blockWall(b,x0,z0,x1,z1,k=0){const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/.62)),ry=-Math.atan2(z1-z0,x1-x0);
  for(let i=0;i<n;i++){const t=(i+.5)/n,h=.2+(i*7%3===0?.09:0);b.box([x0+(x1-x0)*t,h,z0+(z1-z0)*t],[L/n/2-.012,h,.16],.04,TOY[(i*5+k)%6],[0,ry,0])}}
function toyBlocks(b,x,z,s,ry=0,k=0){b.at(x,0,z,0,ry,0,s);for(const[i,X,Y,r]of[[0,-.42,.4,.06],[1,.46,.4,-.1],[2,.02,1.2,.2]]){const c=TOY[(i*2+k)%5];b.box([X,Y,0],[.4,.4,.4],.06,c,[0,r,0]);b.box([X+Math.sin(r)*.36,Y,Math.cos(r)*.36],[.27,.27,.06],.04,CREAM,[0,r,0]);b.ell([X+Math.sin(r)*.42,Y,Math.cos(r)*.42],i===1?[.1,.17,.03]:[.15,.15,.03],c,[0,r,0])}b.at()}
function cane(b,x,z,s,ry=0,c=CORAL){b.at(x,0,z,0,ry,0,s);b.tube([[0,0,0],[0,.6,0],[0,1.2,0],[0,1.7,0],[.14,2.05,0],[.45,2.15,0],[.74,1.95,0],[.78,1.65,0]],.14,(t,u)=>hex(Math.floor(t*13+u)%2?c:CREAM),12);b.at()}
function xmasTree(b,x,z,s){pine(b,x,z,s,0,.4);b.at(x,0,z,0,0,0,s);for(let i=0;i<20;i++){const T=[[.62,.93],[1.17,.75],[1.75,.52]][i%3],a=i*2.4;b.ell([Math.sin(a)*T[1],T[0],Math.cos(a)*T[1]],[.085,.085,.085],['#dc6a50','#edbb62','#fff1d4','#7ba0c9'][i%4],[0,0,0],10,7)}
  b.at(x,2.72*s,z,0,0,0,s);b.grid(8,40,(t,u)=>{const q=u*Math.PI*2,f=t*Math.PI,r=(.14+.16*Math.pow(Math.cos(q*5)*.5+.5,1.35))*Math.pow(Math.sin(f),.75);return[Math.sin(q)*r,Math.cos(q)*r,Math.cos(f)*.09]},'#f2c55e');b.at()}
function train(b,x,z,s,ry=0){b.at(x,0,z,0,ry,0,s);const wheel=(X,Z,r)=>b.ell([X,r,Z],[r,r,.07],'#3f4a5c',[0,0,0],16,8);
  b.box([0,.42,0],[.95,.14,.42],.05,'#3f8f8a');b.tube([[-.1,.86,0],[.4,.86,0],[.9,.86,0]],.36,CORAL,18);b.ell([.94,.86,0],[.07,.3,.3],GOLD);b.box([-.55,1.05,0],[.38,.62,.42],.05,CORAL);b.box([-.55,1.2,0],[.24,.22,.44],.03,CREAM);b.box([-.55,1.72,0],[.48,.07,.52],.05,'#3f8f8a');b.tube([[.6,1.1,0],[.6,1.35,0],[.6,1.55,0]],t=>.1+.07*t,'#3f4a5c',12);
  for(const Z of[-.42,.42]){wheel(-.55,Z,.3);wheel(.15,Z,.22);wheel(.68,Z,.22)}
  for(const[k,c]of[[1,'#7ba0c9'],[2,'#edbb62']]){const X=-.1-k*1.7;b.box([X,.55,0],[.7,.26,.42],.05,c);for(const Z of[-.42,.42]){wheel(X-.4,Z,.2);wheel(X+.4,Z,.2)}b.box([X+.86,.42,0],[.2,.04,.05],.02,'#3f4a5c');b.box([X-.25,.98,0],[.26,.24,.26],.04,k>1?CORAL:'#8dbb68',[0,.2,0]);b.box([X+.32,.95,0],[.2,.2,.24],.04,CREAM,[0,-.2,0])}b.at()}

/* ---------- 材质：平涂 + 一点点明暗；角色会被挤扁 ---------- */
const SUN=new THREE.Vector3(-.5,1,.42).normalize(),SUNG='vec3('+SUN.toArray().map(v=>v.toFixed(4)).join()+')';
const FLATTEN=`w.xz-=${SUNG}.xz*(max(w.y,0.)/${SUNG}.y);w.y=.012;`;
const FRAG=(lo,hi,sh)=>`varying vec3 vC,vN;void main(){float l=smoothstep(${lo},${hi},dot(normalize(vN),${SUNG}));gl_FragColor=vec4(vC*mix(vec3(${sh}),vec3(1.),l),1.);}`;
const SHF='void main(){gl_FragColor=vec4(.16,.29,.27,.2);}';
const stencil={transparent:true,depthWrite:false,stencilWrite:true,stencilRef:1,stencilFunc:THREE.NotEqualStencilFunc,stencilZPass:THREE.ReplaceStencilOp};
const SV=k=>`attribute vec3 aC;varying vec3 vC,vN;void main(){vC=aC*(1.-.05*(1.-smoothstep(0.,.5,position.y)));vN=mat3(modelMatrix)*normal;vec4 w=modelMatrix*vec4(position,1.);${k?FLATTEN:''}gl_Position=projectionMatrix*viewMatrix*w;}`;
const matStatic=new THREE.ShaderMaterial({vertexShader:SV(0),fragmentShader:FRAG('.02','.1','.78,.82,.85')});
const matGround=new THREE.ShaderMaterial({vertexShader:`attribute vec3 aC;varying vec3 vC;void main(){vC=aC;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:'varying vec3 vC;void main(){gl_FragColor=vec4(vC,1.);}',depthTest:false,depthWrite:false});
const matShadow=new THREE.ShaderMaterial({vertexShader:SV(1),fragmentShader:SHF,...stencil});
const SOFT=k=>`attribute vec3 aC;attribute float tag;varying vec3 vC,vN;
uniform float uD[32];uniform vec3 uPos;uniform float uS,uH,uYaw,uTilt,uUp,uEye,uMouth;uniform vec2 uLean;
float dsp(float a){float i=mod(a/6.2831853*32.+64.,32.);int k=int(floor(i))%32;return mix(uD[k],uD[(k+1)%32],fract(i));}
void main(){vec3 p=position,n=normal;
 if(tag>.5&&abs(tag-uEye)>.1&&abs(tag-uMouth)>.1)p=vec3(0.,1.,0.);
 float c=cos(uYaw),s=sin(uYaw);p=vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x);n=vec3(c*n.x+s*n.z,n.y,c*n.z-s*n.x);
 c=cos(uTilt);s=sin(uTilt);p.y-=1.;p=vec3(p.x,c*p.y+s*p.z,c*p.z-s*p.y);n=vec3(n.x,c*n.y+s*n.z,c*n.z-s*n.y);
 vC=aC*(1.-.07*(1.-smoothstep(-1.,-.35,p.y))+.03*n.y);
 if(uUp>.5){float a=atan(-p.y,p.x);p.xy*=1.+dsp(a);p.y+=1.;}
 else{p.y=max(p.y+1.,.02);p.xz*=1.+dsp(atan(p.z,p.x));}
 p.xz/=sqrt(uH);p.y*=uH;p.xz+=uLean*p.y*p.y*.3;
 vN=n;vec3 w=uPos+p*uS;${k?FLATTEN:''}
 gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
function softMesh(geo){const u={uD:{value:new Float32Array(32)},uPos:{value:new THREE.Vector3()},uS:{value:1},uH:{value:1},uYaw:{value:0},uTilt:{value:0},uUp:{value:0},uEye:{value:1},uMouth:{value:5},uLean:{value:new THREE.Vector2()},uF:{value:0}};
  const m=new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:u,vertexShader:SOFT(0),fragmentShader:FRAG('-.55','.35','.83,.82,.86').replace('varying','uniform float uF;varying').replace(/1\.\);}$/,'1.);gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.,.97,.88),uF);}')})),s=new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:u,vertexShader:SOFT(1),fragmentShader:SHF,...stencil})),g=new THREE.Group();
  m.frustumCulled=s.frustumCulled=false;s.renderOrder=5;g.add(m,s);return{g,u,shadow:s}}
function solid(b,shadow=true){const g=new THREE.Group(),geo=b.geo(),m=new THREE.Mesh(geo,matStatic);m.frustumCulled=false;g.add(m);if(shadow){const s=new THREE.Mesh(geo,matShadow);s.renderOrder=5;s.frustumCulled=false;g.add(s)}return g}
function ground(b){const m=new THREE.Mesh(b.geo(),matGround);m.renderOrder=-10;m.frustumCulled=false;return m}
/* 加速带：地上流动的箭头 */
function laneMesh(q,len){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q.flat(),3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);
  const u={uT:{value:0},uL:{value:len}},m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:u,side:THREE.DoubleSide,depthTest:false,depthWrite:false,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 q;uniform float uT,uL;void main(){float a=abs(q.x-.5),d=fract(q.y*uL+a*1.1-uT),w=fwidth(q.y*uL)*1.5;float k=smoothstep(0.,w,d)*(1.-smoothstep(.42,.42+w,d))*(1.-smoothstep(.36,.38,a));vec3 c=mix(vec3(.93,.70,.36),vec3(1.,.95,.83),k);c=mix(c,vec3(.80,.55,.25),smoothstep(.455,.465,a));gl_FragColor=vec4(c,1.);}'}));m.renderOrder=-9;m.frustumCulled=false;return{m,u}}
