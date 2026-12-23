// 圣诞树：每个彩球里是一张照片，相册翻到哪里，彩球就亮到哪里。
const Tree=(()=>{
 const W=960,H=1080,CX=480;
 const TIERS=[[150,400,170],[290,600,265],[460,830,365]]; // 顶点 y、底边 y、半宽
 const SLOTS=[[480,285,38],[432,375,40],[540,392,42],[392,492,43],[494,500,46],[592,515,42],[330,590,40],[440,612,47],[552,628,46],[655,592,38],[300,722,46],[412,742,50],[530,752,50],[642,726,48],[222,800,38],[740,802,38]];
 const RIM=['#e8b04b','#d6484f','#f4d9c0','#e8b04b','#e58a86'];
 const base=document.createElement('canvas');base.width=W;base.height=H;
 const images=[];let level=0;
 function tier(c,[top,bottom,half],inset=0){
  const n=7,w=half-inset;c.beginPath();c.moveTo(CX,top+inset);
  c.quadraticCurveTo(CX+w*.34,(top+bottom)/2+20,CX+w,bottom-inset);
  for(let i=0;i<n;i++){const x1=CX+w-(2*w/n)*(i+1),x0=x1+2*w/n;c.quadraticCurveTo((x0+x1)/2,bottom+34-inset,x1,bottom-inset)}
  c.quadraticCurveTo(CX-w*.34,(top+bottom)/2+20,CX,top+inset);c.closePath();
 }
 function paintBase(){
  const c=base.getContext('2d');
  c.fillStyle='#fff3e633';c.beginPath();c.ellipse(CX,1022,330,30,0,0,7);c.fill();
  c.fillStyle='#6d3b2c';c.fillRect(442,820,76,150);c.fillStyle='#542a21';c.fillRect(442,820,76,50);
  c.fillStyle='#e8b04b';c.beginPath();c.moveTo(396,930);c.lineTo(564,930);c.lineTo(544,1026);c.lineTo(416,1026);c.fill();c.fillStyle='#c98f33';c.fillRect(390,918,180,26);
  [...TIERS].reverse().forEach((t,i)=>{
   c.save();c.shadowColor='#0b241c99';c.shadowBlur=26;c.shadowOffsetY=14;tier(c,t);c.fillStyle=['#1f5a45','#26694f','#2f7a5b'][i];c.fill();c.restore();
   c.save();tier(c,t);c.clip();c.strokeStyle='#ffffff12';c.lineWidth=5;c.lineCap='round';
   for(let k=0;k<70;k++){const y=t[0]+30+((k*137)%(t[1]-t[0])),p=(y-t[0])/(t[1]-t[0]),x=CX+(((k*71)%100)/50-1)*t[2]*p;c.beginPath();c.moveTo(x,y);c.lineTo(x+(x-CX)*.08,y+22);c.stroke()}
   c.restore();
   // 树枝上的雪
   c.fillStyle='#fff6ec';const n=7,w=t[2];
   for(const i2 of [0,1,5,6]){const x=CX+w-(2*w/n)*(i2+.5);c.beginPath();c.ellipse(x,t[1]+8,w/n*.62,9,0,0,7);c.fill()}
  });
  const gift=(x,y,w,h,a,b)=>{c.fillStyle=a;c.fillRect(x,y,w,h);c.fillStyle=b;c.fillRect(x+w/2-8,y,16,h);c.fillRect(x,y+h*.36,w,12);c.beginPath();c.ellipse(x+w/2-19,y-9,20,10,.5,0,7);c.ellipse(x+w/2+19,y-9,20,10,-.5,0,7);c.fill()};
  gift(236,922,130,104,'#d6484f','#fff1e0');gift(606,944,150,82,'#f4d9c0','#a92a3c');gift(330,968,74,58,'#2f7a5b','#e8b04b');
 }
 function star(c,x,y,r,on,t){
  if(on){const g=c.createRadialGradient(x,y,6,x,y,r*2.4);g.addColorStop(0,'#ffe9a8cc');g.addColorStop(1,'#ffe9a800');c.fillStyle=g;c.globalAlpha=.8+.2*Math.sin(t*2);c.fillRect(x-r*2.4,y-r*2.4,r*4.8,r*4.8);c.globalAlpha=1}
  c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.46:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();c.lineJoin='round';c.lineWidth=10;c.fillStyle=c.strokeStyle=on?'#ffd46e':'#a8813f';c.stroke();c.fill();
 }
 function bulbs(c,t){
  const rows=[[330,96,34],[448,130,40],[560,190,44],[680,225,46],[790,285,40]];let k=0;
  rows.forEach(([y,h,sag],r)=>{
   c.beginPath();c.moveTo(CX-h,y-14);c.quadraticCurveTo(CX,y+sag*1.6,CX+h,y-14);c.strokeStyle='#123a2d';c.lineWidth=4;c.stroke();
   const n=5+r*2;for(let i=0;i<=n;i++,k++){const u=i/n,x=CX-h+2*h*u,yy=(1-u)*(1-u)*(y-14)+2*u*(1-u)*(y+sag*1.6)+u*u*(y-14);
    const on=level>0,b=on?.55+.45*Math.sin(t*2.2+k*1.9):.25;
    if(on){c.globalAlpha=b*.35;c.fillStyle='#ffd98a';c.beginPath();c.arc(x,yy+5,17,0,7);c.fill()}
    c.globalAlpha=.45+.55*b;c.fillStyle='#ffe3a1';c.beginPath();c.arc(x,yy+5,6.5,0,7);c.fill();c.globalAlpha=1}
  });
 }
 function draw(c,t){
  c.clearRect(0,0,W,H);c.drawImage(base,0,0);bulbs(c,t);
  const shown=level*SLOTS.length;
  SLOTS.forEach(([x,y,r],i)=>{
   const lit=Math.max(0,Math.min(1,shown-i)),im=images[i],sway=Math.sin(t*1.1+i)*.05;
   c.save();c.translate(x,y-r-8);c.rotate(sway);c.translate(0,r+8);
   if(lit){const g=c.createRadialGradient(0,0,r*.8,0,0,r*1.75);g.addColorStop(0,'#ffd98a');g.addColorStop(1,'#ffd98a00');c.globalAlpha=.75*lit;c.fillStyle=g;c.beginPath();c.arc(0,0,r*1.75,0,7);c.fill();c.globalAlpha=1}
   c.fillStyle='#e8b04b';c.fillRect(-7,-r-11,14,12);
   c.fillStyle=RIM[i%5];c.beginPath();c.arc(0,0,r+4,0,7);c.fill();
   c.beginPath();c.arc(0,0,r-2,0,7);c.clip();
   if(im?.complete&&im.naturalWidth){const w=im.naturalWidth,h=im.naturalHeight,[fx,fy,fr]=im.face||[.5,.4,.5],q=Math.min(fr*w,w/2,h/2),x0=Math.max(q,Math.min(w-q,fx*w)),y0=Math.max(q,Math.min(h-q,fy*h));c.drawImage(im,x0-q,y0-q,2*q,2*q,-r,-r,2*r,2*r)}
   else{c.fillStyle='#8c2636';c.fillRect(-r,-r,2*r,2*r)}
   c.fillStyle=`rgba(40,14,26,${.42*(1-lit)})`;c.fillRect(-r,-r,2*r,2*r);
   c.strokeStyle='#ffffff66';c.lineWidth=4;c.beginPath();c.arc(0,0,r-9,3.6,4.5);c.stroke();
   c.restore();
  });
  star(c,CX,128,52,level>=1,t);
 }
 function hit(x,y){let k=-1;SLOTS.forEach(([a,b,r],i)=>{if(Math.hypot(x-a,y-b)<r+12)k=i});return k}
 paintBase();
 return{W,H,draw,hit,slots:SLOTS.length,setImage:(i,im)=>{images[i]=im},setLevel:v=>{level=v}};
})();
