const $=id=>document.getElementById(id);
const START_AT_MS=90000;
const ALBUM_DURATION_SECONDS=(649300-START_AT_MS)/1000;
const text={
 fr:{birthday:'JOYEUX ANNIVERSAIRE',sticker:'le roi du jour',start:'Lecture & souvenirs',pauseMotion:'Pause l’album',resumeMotion:'Défiler l’album',openSoundcloud:'Ouvrir sur SoundCloud',loading:'Connexion à SoundCloud…',tapPlayer:'Si le son ne démarre pas, appuie sur lecture dans le lecteur SoundCloud.',audioError:'SoundCloud ne se charge pas. Essaie le lien ci-dessous.',previous:'Précédente',next:'Suivante',close:'Fermer',photo:'Photo',dancer:'Luan qui danse',letterGreeting:'Cher Luan,',letterFirst:'Joyeux anniversaire ! Plus les années passent, plus je repense avec nostalgie à tous les moments qu’on a partagés.',letterWish:'Je te souhaite d’aller toujours plus loin dans ce que tu aimes.',letterGift:'J’ai créé ce site dans l’espoir de t’apporter de la joie. C’est mon cadeau pour toi.',letterJoy:'J’espère que tu continueras à transmettre cette joie aux autres, comme tu l’as toujours fait.'},
 es:{birthday:'FELIZ CUMPLEAÑOS',sticker:'el rey del día',start:'Reproducir y recordar',pauseMotion:'Pausar el álbum',resumeMotion:'Recorrer el álbum',openSoundcloud:'Abrir en SoundCloud',loading:'Conectando con SoundCloud…',tapPlayer:'Si el audio no empieza, pulsa reproducir en el reproductor de SoundCloud.',audioError:'No se pudo cargar SoundCloud. Prueba el enlace de abajo.',previous:'Anterior',next:'Siguiente',close:'Cerrar',photo:'Foto',dancer:'Luan bailando',letterGreeting:'Querido Luan:',letterFirst:'¡Feliz cumpleaños! Cuanto mayores nos hacemos, más añoro todos los momentos que hemos compartido.',letterWish:'Te deseo que sigas llegando cada vez más lejos en lo que te apasiona.',letterGift:'He creado esta web con la ilusión de traerte un poco de alegría. Este es mi regalo para ti.',letterJoy:'Espero que sigas compartiendo esa alegría con los demás, como siempre lo has hecho.'}
};
let saved;try{saved=localStorage.getItem('luan-birthday-language')}catch{}
const browser=(navigator.language||'fr').toLowerCase().split('-')[0];
let lang=text[saved]?saved:browser==='es'?'es':'fr';
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
let started=false,motion=!reducedMotion,statusKey='',audioPlaying=false,albumRunning=false,introScroll=null;
let photos=[],photoIndex=0,albumPosition=0;
let finaleShown=false;
function localize(){
 document.documentElement.lang=lang;$('language').value=lang;document.title=lang==='fr'?'Luan · Joyeux anniversaire':'Luan · Feliz cumpleaños';
 document.querySelectorAll('[data-i18n]').forEach(el=>{el.textContent=text[lang][el.dataset.i18n]});
 $('motion').textContent=text[lang][albumRunning?'pauseMotion':'resumeMotion'];$('motion').setAttribute('aria-pressed',String(albumRunning));
 $('soundStatus').textContent=statusKey?text[lang][statusKey]:'';
 document.querySelectorAll('.close').forEach(el=>el.setAttribute('aria-label',text[lang].close));$('dancer').setAttribute('aria-label',text[lang].dancer);
 document.querySelectorAll('[data-photo-index]').forEach(el=>el.setAttribute('aria-label',`${text[lang].photo} ${+el.dataset.photoIndex+1}`));
}
function setStatus(key){statusKey=key;$('soundStatus').textContent=key?text[lang][key]:'';}
$('language').onchange=e=>{lang=e.target.value;try{localStorage.setItem('luan-birthday-language',lang)}catch{}localize()};localize();
document.body.classList.toggle('motion-paused',!motion);
const photoReady=fetch('photos.json').then(r=>{if(!r.ok)throw Error('Photos unavailable');return r.json()}).then(data=>{
 photos=data;
 for(let c=0;c<5;c++){
  const col=document.createElement('div');col.className='photo-column';
  const group=data.filter((_,index)=>index%5===c);
  for(const p of group){const image=new Image();image.src=p.src;image.alt='';image.decoding='async';image.loading=col.children.length<3?'eager':'lazy';col.append(image)}
  $('photoWall').append(col);
 }
 const albumOrder=[...data.keys()];
 albumOrder.forEach(index=>{
  const p=data[index];
  const figure=document.createElement('figure');figure.className='album-photo';
  const button=document.createElement('button');button.dataset.photoIndex=index;button.setAttribute('aria-label',`${text[lang].photo} ${index+1}`);
  const image=new Image();image.src=p.src;image.alt='';image.width=p.width;image.height=p.height;image.style.width=`min(100%, ${72*p.width/p.height}svh)`;image.style.aspectRatio=`${p.width} / ${p.height}`;image.loading=index<3?'eager':'lazy';image.decoding='async';button.append(image);button.onclick=()=>showPhoto(index);
  figure.append(button);$('albumPhotos').append(figure);
 });
}).catch(error=>console.error(error));
function revealAlbum(){ $('album').hidden=false;document.body.classList.add('album-visible'); }
function pauseAlbum(){albumRunning=false;introScroll=null;localize()}
function updateFinale(){
 if(!started||$('album').hidden)return;
 const rect=$('ending').getBoundingClientRect();
 const active=rect.top<innerHeight*.72&&rect.bottom>80;
 if(active===finaleShown)return;
 finaleShown=active;document.body.classList.toggle('finale-visible',active);
 const stage=$('danceStage');
 if(active){
  $('endingDancer').append(stage);
  if(albumRunning){pauseAlbum();window.scrollTo({top:Math.max(0,scrollY+$('ending').getBoundingClientRect().top-80),behavior:reducedMotion?'instant':'smooth'})}
 }else document.querySelector('.birthday').insertBefore(stage,document.querySelector('.sound-area'));
}
window.addEventListener('scroll',updateFinale,{passive:true});
window.addEventListener('resize',updateFinale);
function beginAlbum(){
 revealAlbum();albumRunning=true;motion=!reducedMotion;document.body.classList.toggle('motion-paused',!motion);
 const target=$('album').offsetTop;
 if(scrollY<target-8){introScroll={from:scrollY,to:target,start:performance.now(),duration:reducedMotion?0:1800};}
 albumPosition=scrollY;localize();
}
function showPhoto(index){pauseAlbum();photoIndex=(index+photos.length)%photos.length;$('largePhoto').src=photos[photoIndex].src;$('largePhoto').alt=`${text[lang].photo} ${photoIndex+1}`;if(!$('photoView').open)$('photoView').showModal()}
$('closePhoto').onclick=()=>$('photoView').close();$('previousPhoto').onclick=()=>showPhoto(photoIndex-1);$('nextPhoto').onclick=()=>showPhoto(photoIndex+1);
$('photoView').addEventListener('keydown',e=>{if(e.key==='ArrowLeft')showPhoto(photoIndex-1);if(e.key==='ArrowRight')showPhoto(photoIndex+1)});
$('photoView').addEventListener('click',e=>{if(e.target===$('photoView')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}});
const canvas=$('dancer'),ctx=canvas.getContext('2d');let phase=0,previous=performance.now();
function frame(now){
 const dt=Math.min((now-previous)/1000,.1);previous=now;
 if(motion&&!document.hidden)phase=(phase+dt/2.4)%1;
 LuanPuppet.draw(ctx,640,phase);
 if(albumRunning&&!document.hidden&&!$('photoView').open){
  if(introScroll){const p=introScroll.duration?Math.min(1,(now-introScroll.start)/introScroll.duration):1;const eased=1-Math.pow(1-p,3);window.scrollTo(0,introScroll.from+(introScroll.to-introScroll.from)*eased);albumPosition=scrollY;if(p===1)introScroll=null;}
  else{const max=Math.max(0,document.documentElement.scrollHeight-innerHeight);const end=Math.min(max,scrollY+$('ending').getBoundingClientRect().top-80);const distance=Math.max(1,end-$('album').offsetTop);albumPosition+=dt*distance/(ALBUM_DURATION_SECONDS-1.8);window.scrollTo(0,Math.min(end,albumPosition));if(albumPosition>=end)pauseAlbum();}
 }
 requestAnimationFrame(frame);
}
LuanPuppet.ready.then(()=>requestAnimationFrame(frame)).catch(error=>console.error('Portrait failed to load',error));
$('motion').onclick=()=>{if(albumRunning)pauseAlbum();else{albumPosition=scrollY;beginAlbum()}};
window.addEventListener('wheel',()=>{if(albumRunning)pauseAlbum()},{passive:true});
window.addEventListener('touchstart',e=>{if(albumRunning&&!e.target.closest('button,select,iframe'))pauseAlbum()},{passive:true});
window.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key)&&!e.target.closest('button,select'))pauseAlbum()});
function celebrate(){if(reducedMotion)return;for(let i=0;i<38;i++){const piece=document.createElement('i');piece.style.left=`${Math.random()*100}%`;piece.style.background=['#efb7d0','#d8e6a4','#fff4ed','#a899d5'][i%4];piece.style.setProperty('--drift',`${Math.random()*200-100}px`);piece.style.animationDelay=`${Math.random()*.7}s`;$('confetti').append(piece)}setTimeout(()=>$('confetti').replaceChildren(),4200)}
let widget=null,widgetReady=false,playbackTimer=null,initialSeekApplied=false;
function playFromStart(){if(!widgetReady)return;if(!initialSeekApplied){widget.seekTo(START_AT_MS);initialSeekApplied=true;}widget.play();}
function playbackFallback(){clearTimeout(playbackTimer);playbackTimer=setTimeout(()=>{if(started&&!audioPlaying)setStatus('tapPlayer')},6000)}
const api=document.createElement('script');api.src='https://w.soundcloud.com/player/api.js';api.async=true;
api.onload=()=>{if(!window.SC?.Widget)return;widget=SC.Widget($('soundcloud'));widget.bind(SC.Widget.Events.READY,()=>{widgetReady=true;if(started){playFromStart();playbackFallback()}});widget.bind(SC.Widget.Events.PLAY,()=>{audioPlaying=true;clearTimeout(playbackTimer);setStatus('')});widget.bind(SC.Widget.Events.PAUSE,()=>{audioPlaying=false});widget.bind(SC.Widget.Events.FINISH,()=>{audioPlaying=false;pauseAlbum()});widget.bind(SC.Widget.Events.ERROR,()=>{audioPlaying=false;clearTimeout(playbackTimer);if(started)setStatus('audioError')})};
api.onerror=()=>{if(started)setStatus('tapPlayer')};document.head.append(api);
$('start').onclick=()=>{if(started)return;started=true;document.body.classList.add('started');$('start').hidden=true;$('music').hidden=false;setStatus('loading');celebrate();beginAlbum();if(widgetReady)playFromStart();playbackFallback()};
window.birthdayReady=Promise.all([photoReady,LuanPuppet.ready]);
