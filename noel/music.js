// 音乐：优先用 YouTube 官方播放器；放不了时改放本地的《平安夜》。
// 这里不加载 YouTube 的脚本，只嵌它的播放器并用 postMessage 通信，
// 这样 YouTube 读不到本页的内容，也读不到链接 # 后面的钥匙。
const VIDEO_ID='p3m3mcGnq3A',START_AT=95; // 从 1:35 开始，循环时也回到 1:35
const Music=(()=>{
 const HOST='https://www.youtube-nocookie.com',box=document.getElementById('video'),audio=document.getElementById('audio');
 let frame=null,state=-1,alive=false,wantAudio=false,played=false,stopped=false,hello=0,timer=0;
 const M={mode:'video',blocked:false,allowed,unblock,onchange(){},playing:()=>M.mode==='audio'?!audio.paused:state===1||state===3,start,toggle};
 const send=o=>frame?.contentWindow?.postMessage(JSON.stringify({id:1,channel:'widget',...o}),HOST);
 const command=(func,args=[])=>send({event:'command',func,args});
 // 浏览器现在肯不肯让网页自己出声。用不发声的 AudioContext 试，不会漏出半秒声音
 async function allowed(){
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;
  let c;try{c=new C()}catch{return false}
  await Promise.race([c.resume().catch(()=>{}),new Promise(r=>setTimeout(r,500))]);
  const ok=c.state==='running';c.close().catch(()=>{});return ok;
 }
 // 自动播放中途被拦时，等下一次点击再出声
 function unblock(){M.blocked=false;if(!M.playing())audio.play().catch(()=>{})}
 function start(){
  // 先在点击里“解锁”本地录音，之后需要时 iPhone 才允许自动改放
  audio.muted=true;audio.play().then(()=>{if(!wantAudio)audio.pause();audio.muted=false}).catch(()=>{audio.muted=false});
  frame=document.createElement('iframe');
  frame.allow='autoplay; encrypted-media; picture-in-picture';frame.referrerPolicy='strict-origin-when-cross-origin';frame.allowFullscreen=true;
  frame.src=`${HOST}/embed/${VIDEO_ID}?`+new URLSearchParams({autoplay:1,playsinline:1,rel:0,start:START_AT,enablejsapi:1,origin:location.origin});
  frame.onload=()=>{clearInterval(hello);hello=setInterval(()=>{if(alive)return clearInterval(hello);send({event:'listening'})},250)};
  box.append(frame);document.body.classList.add('with-video');
  // YouTube 迟迟没声音就先放《平安夜》，但播放器留着：它一开始播就换回来。一分钟还连不上才收起来
  const late=()=>{if(state!==1)fallback(false);timer=setTimeout(()=>{if(!alive)drop()},45000)};
  timer=setTimeout(()=>{if(alive)timer=setTimeout(late,8000);else late()},9000);
  M.onchange();
 }
 function drop(){if(!frame)return;clearInterval(hello);frame.remove();frame=null;document.body.classList.remove('with-video');M.onchange()}
 function fallback(remove){
  clearTimeout(timer);if(remove)drop();
  M.mode='audio';wantAudio=true;audio.muted=false;audio.volume=.8;audio.currentTime=0;audio.play().catch(e=>{M.blocked=e.name==='NotAllowedError'}).finally(()=>M.onchange());
 }
 function setState(s){
  if(typeof s!=='number'||s===state)return;state=s;
  // 已经按过暂停，迟到的 YouTube 就不要自己响起来；直接点播放器除外
  if(s===1&&stopped&&!played&&document.activeElement!==frame){command('pauseVideo');return}
  if(s===1){played=true;clearTimeout(timer);wantAudio=false;audio.pause();M.mode='video';M.blocked=false}
  if(s===0){command('seekTo',[START_AT,true]);command('playVideo')}
  M.onchange();
 }
 addEventListener('message',e=>{
  if(e.origin!==HOST||!frame||e.source!==frame.contentWindow)return;
  let d;try{d=typeof e.data==='string'?JSON.parse(e.data):e.data}catch{return}
  if(!alive){alive=true;for(const n of ['onStateChange','onError','onAutoplayBlocked'])command('addEventListener',[n])}
  if(d.event==='onError')fallback(true);
  else if(d.event==='onAutoplayBlocked'){if(state!==1)fallback(false)}
  else if(d.event==='onStateChange')setState(d.info);
  else if(d.event==='infoDelivery'||d.event==='initialDelivery')setState(d.info?.playerState);
 });
 function toggle(){
  if(M.mode==='audio'){stopped=!audio.paused;audio.paused?audio.play().catch(()=>{}):audio.pause()}
  else command(M.playing()?'pauseVideo':'playVideo');
 }
 audio.onplay=audio.onpause=()=>M.onchange();
 return M;
})();
