// Reuses the three 2D skeletal loops from Headboogie.
(function(){
const state={dance:'groove',headSize:1.35,bg:'transparent',image:null};
const head=document.createElement('canvas');head.width=240;head.height=280;
function ellipse(c,x,y,rx,ry,fill){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();}
function segment(c,a,b,width,color){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle='#282c29';c.lineWidth=width+7;c.lineCap='round';c.stroke();c.strokeStyle=color;c.lineWidth=width;c.stroke();}
function draw(c,size,phase,background=false){c.save();c.clearRect(0,0,size,size);c.scale(size/640,size/640);if(background&&state.bg!=='transparent'){c.fillStyle=state.bg;c.fillRect(0,0,640,640);}const t=phase*Math.PI*2,s=Math.sin(t),co=Math.cos(t),fast=Math.sin(2*t);const bounce=state.dance==='bounce',disco=state.dance==='disco';const lift=bounce?23*(1-Math.cos(2*t)):9*(1-Math.cos(2*t));
ellipse(c,320,555,97-lift*.45,12-lift*.06,'#26352222');
c.save();c.translate(320+(bounce?7*s:24*s),-lift);c.rotate((disco?.05:.08)*s);
const shoulder=[0,318],hips=[0,421];
const leftElbow=disco?[-87,302+45*s]:bounce?[-78,341+30*co]:[-83,353+35*s];
const leftHand=disco?[-133,249+68*s]:bounce?[-106,290+38*co]:[-134,324+52*s];
const rightElbow=disco?[75,267-27*s]:bounce?[78,341-30*co]:[83,353-35*s];
const rightHand=disco?[119,195-35*s]:bounce?[106,290-38*co]:[134,324-52*s];
const kneeL=[-38-(bounce?15*co:10*s),478+9*fast],kneeR=[38+(bounce?15*co:10*s),478-9*fast];
const footL=[-52-14*s,537+(bounce?0:10*fast)],footR=[52+14*s,537-(bounce?0:10*fast)];
segment(c,[-20,415],kneeL,22,'#6861ae');segment(c,kneeL,footL,19,'#7770be');segment(c,[20,415],kneeR,22,'#6861ae');segment(c,kneeR,footR,19,'#7770be');
segment(c,[footL[0]-7,footL[1]+4],[footL[0]-27,footL[1]+4],17,'#f8f6ea');segment(c,[footR[0]+7,footR[1]+4],[footR[0]+27,footR[1]+4],17,'#f8f6ea');
segment(c,[-31,324],leftElbow,19,'#f8f6ea');segment(c,leftElbow,leftHand,16,'#f8f6ea');segment(c,[31,324],rightElbow,19,'#f8f6ea');segment(c,rightElbow,rightHand,16,'#f8f6ea');
ellipse(c,...leftHand,12,12,'#efad80');ellipse(c,...rightHand,12,12,'#efad80');
c.beginPath();c.moveTo(-33,308);c.quadraticCurveTo(0,296,33,308);c.lineTo(40,411);c.quadraticCurveTo(0,437,-40,411);c.closePath();c.fillStyle='#f9f7ec';c.fill();c.strokeStyle='#282c29';c.lineWidth=5;c.stroke();
c.fillStyle='#393e33';c.font='bold 17px sans-serif';c.textAlign='center';c.fillText('☺',0,358);
segment(c,[0,302],[0,276],20,'#efad80');
c.save();c.translate(-5*s,236);c.rotate(-.16*s+(bounce?.08*fast:0));c.scale(state.headSize,state.headSize);
if(state.image){c.save();c.shadowColor='#20251b25';c.shadowBlur=9;c.shadowOffsetY=6;c.drawImage(head,-74,-90,148,174);c.restore();}
else{ellipse(c,0,-3,72,84,'#eeaa7d');c.beginPath();c.moveTo(-69,-20);c.bezierCurveTo(-89,-103,15,-117,60,-66);c.quadraticCurveTo(81,-50,68,-19);c.lineTo(52,-47);c.quadraticCurveTo(8,-29,-24,-58);c.quadraticCurveTo(-38,-27,-69,-20);c.fillStyle='#30362e';c.fill();ellipse(c,-25,-2,5,7,'#30362e');ellipse(c,25,-2,5,7,'#30362e');c.beginPath();c.arc(0,20,20,.12,Math.PI-.12);c.strokeStyle='#30362e';c.lineWidth=5;c.lineCap='round';c.stroke();ellipse(c,-43,18,11,6,'#e38c71');ellipse(c,43,18,11,6,'#e38c71');}
c.restore();c.restore();c.restore();}

const ready=(async()=>{const image=new Image();image.src='assets/luan-head.png';await image.decode();const source=document.createElement('canvas');source.width=image.naturalWidth;source.height=image.naturalHeight;const sc=source.getContext('2d',{willReadFrequently:true});sc.drawImage(image,0,0);const rgba=sc.getImageData(0,0,source.width,source.height).data;let left=source.width,top=source.height,right=0,bottom=0;for(let y=0;y<source.height;y++)for(let x=0;x<source.width;x++){if(rgba[(y*source.width+x)*4+3]>16){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}}const w=right-left+1,h=bottom-top+1,scale=Math.min(236/w,276/h),dw=w*scale,dh=h*scale;head.getContext('2d').drawImage(image,left,top,w,h,(240-dw)/2,278-dh,dw,dh);state.image=image;})();
window.LuanPuppet={ready,head,state,draw,setDance(dance){if(['groove','disco','bounce'].includes(dance))state.dance=dance;},async makeGif(dance){await ready;const old=state.dance;state.dance=dance;const canvas=document.createElement('canvas');canvas.width=canvas.height=288;const ctx=canvas.getContext('2d',{willReadFrequently:true});const encoder=new GifEncoder(288,288,true);try{for(let frame=0;frame<36;frame++){draw(ctx,288,frame/36);const delay=Math.round((frame+1)*240/36)-Math.round(frame*240/36);encoder.frame(ctx.getImageData(0,0,288,288).data,delay);}return encoder.finish();}finally{state.dance=old;}}};
})();
