// 圣诞树：由光点组成，绕着中轴慢慢转。封面上全亮；翻相册时从树底往上一层层点亮，翻完时星星亮起。
const Tree=(()=>{
 const W=840,H=1200,CX=420,TOP=175,BOTTOM=1105,TILT=.12,SPIN=.32,TURNS=6.2;
 // 从树顶到树底的颜色：金、绿、青、蓝、紫；最后一个是点缀用的暖白
 const COLORS=[[246,214,112],[86,232,146],[58,226,190],[70,176,224],[142,130,226],[255,232,190]];
 const RINGS=[.2,.4,.6,.8,1];
 const y=u=>TOP+(BOTTOM-TOP)*u,half=u=>18+325*u;
 let seed=20261224;const rnd=()=>((seed=Math.imul(seed^seed>>>15,1|seed)+0x6D2B79F5|0)>>>0)/4294967296,bell=()=>rnd()+rnd()+rnd()-1.5;

 // 每种颜色预先画好一颗光点和一团柔光，之后只贴图，手机上也流畅
 function sprite(size,stops){const s=document.createElement('canvas');s.width=s.height=size;const c=s.getContext('2d'),g=c.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);stops.forEach(([at,rgb,a])=>g.addColorStop(at,`rgba(${rgb},${a})`));c.fillStyle=g;c.fillRect(0,0,size,size);return s}
 const dots=COLORS.map(rgb=>sprite(48,[[0,'255,255,255',1],[.14,rgb.map(v=>Math.round(v*.5+127)),.95],[.3,rgb,.5],[.6,rgb,.1],[1,rgb,0]]));
 const hazes=COLORS.map(rgb=>sprite(96,[[0,rgb,.5],[.45,rgb,.2],[1,rgb,0]]));
 const white=sprite(256,[[0,'255,250,228',1],[.1,'255,244,206',.85],[.28,'246,220,140',.28],[1,'246,214,112',0]]);

 const colorAt=u=>{const k=u<.2?0:Math.min(4,1+(u-.2)/.2);return Math.min(4,Math.max(0,Math.round(k+(u<.2?0:bell()*.35-.35))))};
 const points=[];
 const add=(u,a,r,size,alpha,color,haze)=>points.push({u,a,r,size,alpha,color,haze,p:rnd()*6.3,s:.8+rnd()*2.2});
 for(let i=0;i<2100;i++){ // 盘旋而上的光带，忽密忽疏
  const u=.2+.78*Math.pow(rnd(),.8),knot=.55+.45*Math.sin(u*47)*Math.sin(u*19+1);if(rnd()>knot+.25)continue;
  const w=.35+u*.65,a=u*TURNS*Math.PI*2+bell()*.42,spread=bell()*40*w;
  add(Math.min(1,Math.max(.005,u+bell()*.032)),a,half(u)*.94+spread,10+rnd()*rnd()*28,.5+rnd()*.5,rnd()<.07?5:colorAt(u),false);
 }
 for(let i=0;i<330;i++){const u=.01+.19*rnd();add(u,u*2.1/.2*Math.PI*2+bell()*.5,14+half(u)*.55+bell()*16,7+rnd()*rnd()*20,.45+rnd()*.5,rnd()<.12?5:0,false)} // 树顶的金色光带
 for(let i=0;i<300;i++){const u=.2+.78*rnd();add(u,u*TURNS*Math.PI*2+bell()*.4,half(u)*.94+bell()*26,60+rnd()*80,.3+rnd()*.28,colorAt(u),true)}
 for(let i=0;i<230;i++){const u=.2+.8*Math.sqrt(rnd());add(u,rnd()*6.3,half(u)*Math.sqrt(rnd()),6+rnd()*9,.3+rnd()*.4,rnd()<.2?5:colorAt(u),false)}
 const ringPoints=RINGS.map((u,k)=>Array.from({length:46+k*26},(_,i,n=46+k*26,big=rnd()<.2?1.5:1)=>({a:(i+rnd()*.7)/n*6.2832,size:(9+rnd()*14)*big,alpha:.35+rnd()*.65,p:rnd()*6.3})));

 let level=1,shown=1,zoom=1,spark={at:0,u:.5,side:0};
 const lit=u=>Math.max(0,Math.min(1,(shown*1.12-(1-u))*9));
 function dot(c,img,x,yy,size,alpha){size*=zoom;c.globalAlpha=alpha;c.drawImage(img,x-size/2,yy-size/2,size,size)}
 function rays(c,x,yy,r,alpha,turn){
  c.save();c.translate(x,yy);c.rotate(turn);c.globalAlpha=alpha;
  for(let i=0;i<6;i++){
   const long=i%3===0?r:r*.72,g=c.createLinearGradient(0,0,long,0);g.addColorStop(0,'#fffbe8');g.addColorStop(.3,'#fbe7a899');g.addColorStop(1,'#f6d67000');
   c.fillStyle=g;c.beginPath();c.moveTo(0,-r*.055);c.lineTo(long,0);c.lineTo(0,r*.055);c.fill();c.rotate(Math.PI/3);
  }
  c.restore();
 }
 function draw(c,t){
  shown+=(level-shown)*.09;if(Math.abs(level-shown)<.002)shown=level;
  // 画布跟着显示大小走，手机上和缩在角落时少画一些：省下的力气留给滚动和 YouTube 播放器
  const h=c.canvas.clientHeight||600,small=h<300,step=small?4:innerWidth<=600?2:1,px=Math.round(Math.min(H,h*Math.min(devicePixelRatio||1,small?2:1.5)));
  if(Math.abs(c.canvas.height-px)>4){c.canvas.height=px;c.canvas.width=Math.round(px*W/H)}
  c.setTransform(c.canvas.width/W,0,0,c.canvas.height/H,0,0);
  zoom=Math.max(step>1?1.12:1,Math.min(1.9,300/h));
  c.clearRect(0,0,W,H);c.save();c.globalCompositeOperation='lighter';
  const turn=t*SPIN;
  RINGS.forEach((u,k)=>{
   const on=.16+.84*lit(u),r=half(u),yy=y(u),rgb=COLORS[k];
   c.globalAlpha=.12*on;c.strokeStyle=`rgb(${rgb})`;c.lineWidth=2;c.beginPath();c.ellipse(CX,yy,r,r*TILT,0,0,7);c.stroke();
   for(let i=0;i<ringPoints[k].length;i+=Math.min(2,step)){const p=ringPoints[k][i],a=p.a+turn*.8,z=Math.sin(a);dot(c,dots[k],CX+Math.cos(a)*r,yy+z*r*TILT,p.size*(1+z*.25),on*p.alpha*(.62+.38*z)*(.75+.25*Math.sin(t*2+p.p)))}
  });
  for(let i=0;i<points.length;i+=step){
   const p=points[i];
   const a=p.a+turn,z=Math.sin(a),on=.1+.9*lit(p.u);
   dot(c,(p.haze?hazes:dots)[p.color],CX+Math.cos(a)*p.r,y(p.u)+z*p.r*TILT,p.size*(1+z*.2),on*p.alpha*(.66+.34*z)*(.72+.28*Math.sin(t*p.s+p.p)));
  }
  // 偶尔有一处闪一下
  if(t-spark.at>2.4||t<spark.at)spark={at:t,u:.25+.7*((t*7.13)%1),side:((t*3.7)%1)*2-1};
  const f=Math.sin(Math.min(1,(t-spark.at)/.9)*Math.PI)*lit(spark.u);
  if(f>.01){const x=CX+spark.side*half(spark.u)*.9,yy=y(spark.u);dot(c,white,x,yy,120*f,f);rays(c,x,yy,46*f,f,Math.PI/2)}
  const s=shown>.995?1:.22,beat=1+.05*Math.sin(t*1.7);
  dot(c,white,CX,112,212*beat*(.6+.4*s),.75*s);dot(c,white,CX,112,96*beat,s);rays(c,CX,112,96*beat,s,Math.PI/2);
  c.restore();
 }
 return{draw,setLevel:v=>{level=v}};
})();
