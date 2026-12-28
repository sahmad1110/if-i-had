'use strict'
const $=id=>document.getElementById(id)
const stage=$('stage'),dlg=$('sheet'),panel=$('panel'),view=$('view'),doors=$('doors'),music=$('music')
const iconPaths={
 x:'M5 5l14 14M19 5L5 19',go:'M4 12h16m-6-6 6 6-6 6',back:'M20 12H4m6-6-6 6 6 6',
 lift:'M3 21V4h18v17M12 4v17M5.5 12 8 9l2 3m4 0 2 3 2.5-3',
 book:'M6 3h13v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm-2 16q0-2 2-2h13M9 3v8l2-2 2 2V3',
 eye:'M2 12Q12-3 22 12Q12 27 2 12Zm7 0a3 3 0 1 1 6 0 3 3 0 1 1-6 0',
 map:'M2 5l7-2 6 3 7-2v15l-7 2-6-3-7 2zM9 3v15m6-12v15',
 off:'M2 9h5l5-5v16l-5-5H2ZM16 9l6 6m0-6-6 6',sound:'M2 9h5l5-5v16l-5-5H2ZM16 8q4 4 0 8m3-11q7 7 0 14',
 key:'M13 14a6 6 0 1 0-3-3l-8 8v3h4v-3h3v-2l4-3ZM17 7h.1',
 restart:'M4 4v6h6M4 10a8.5 8.5 0 1 1 .5 6',
 tick:'M3 13l6 6L21 5'
}
function svg(id,w=21){return '<svg aria-hidden="true" width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"><path d="'+iconPaths[id]+'"/></svg>'}
const initial={loc:0,places:[],sound:true,radio:'off',book:'',weather:'auto',marks:[],endings:[],orders:[],shelf:[],seen:false}
const key='ifIHad.sona.02'
let state=structuredClone(initial),canSave=true
try{const s=JSON.parse(localStorage.getItem(key));if(s&&Array.isArray(s.marks))state={...state,...s}}catch{canSave=false}
let loc=-1,busy=false,labelMode=false,quiet=false,toastID,epoch=0
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const delay=ms=>new Promise(r=>setTimeout(r,reduced?10:ms))
function save(){try{localStorage.setItem(key,JSON.stringify(state));canSave=true}catch{canSave=false}}
function set(data){Object.assign(state,data);save()}
function tag(name){if(!state.marks.includes(name)){state.marks.push(name);save()}}
function got(name){return state.marks.includes(name)}
function toast(msg,ms=2700){clearTimeout(toastID);$('toast').textContent=msg;toastID=setTimeout(()=>$('toast').textContent='',ms)}
function bind(id,fn){const el=$(id);if(el)el.onclick=fn}
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
function button(id,label,primary=false,arrow=true){return '<button id="'+id+'" class="act'+(primary?' primary':'')+'"><span>'+label+'</span>'+(arrow?svg('go',18):'')+'</button>'}
function round(id,icon,title){return '<button class="round" aria-label="'+title+'" id="'+id+'">'+svg(icon)+'</button>'}
function still(n,detail=''){return '<div class="still s'+n+'">'+(detail?'<span class="filmTime">'+detail+'</span>':'')+'</div>'}
const p=t=>'<p>'+t+'</p>',pen=t=>'<p class="pen">'+t+'</p>',em=t=>'<p class="em">'+t+'</p>',slip=t=>'<p class="brief">'+t+'</p>',hint=t=>'<p class="muted">'+t+'</p>',note=t=>'<div class="notice" role="status">'+t+'</div>'
function actions(opts){return opts.filter(Boolean).map(([id,title,fn,main])=>button(id,title,main)).join('')}
let dismissFn=null
function show(meta,title,body,options=[],theme='',onClose=null){
 epoch++;dismissFn=onClose
 panel.className=theme
 panel.innerHTML='<div class="meta"><span class="kicker">'+meta+'</span><button id="close" class="close" aria-label="Close">'+svg('x')+'</button></div>'+(title?'<h2>'+title+'</h2>':'')+body+actions(options)
 dlg.setAttribute('aria-label',title||meta)
 if(!dlg.open){dlg.showModal();foley('paper')}
 bind('close',dismiss)
 options.filter(Boolean).forEach(([id,label,fn])=>bind(id,fn))
 panel.setAttribute('tabindex','-1');panel.focus({preventScroll:true});panel.scrollTop=0
}
function dismiss(){const fn=dismissFn;dismissFn=null;epoch++;dlg.close();panel.replaceChildren();if(fn)fn();else if(loc>=0&&!busy)draw()}
dlg.oncancel=e=>{e.preventDefault();dismiss()}
dlg.onclick=e=>{if(e.target===dlg)dismiss()}
function currentWait(ms,fn){const v=epoch;setTimeout(()=>{if(epoch===v)fn()},ms)}
function track(el,move,end){
 let pt=null
 el.onpointerdown=e=>{
  if(!e.isPrimary||e.button>0)return
  pt=[e.clientX,e.clientY,e.pointerId];el.setPointerCapture(pt[2])
 }
 el.onpointermove=e=>{if(pt&&pt[2]===e.pointerId)move(e.clientX-pt[0],e.clientY-pt[1],e)}
 el.onpointerup=e=>{if(pt&&pt[2]===e.pointerId){const dx=e.clientX-pt[0],dy=e.clientY-pt[1];pt=null;end(dx,dy)}}
 el.onpointercancel=()=>{pt=null;move(0,0)}
 el.onclick=e=>{if(e.detail===0)end(0,0)}
}
// Soundscape. Only generated room tones and mechanical foley run in Web Audio.
let ac,out,noise,amb,rumble
function wake(){
 if(!state.sound)return
 try{
  if(!ac){
   ac=new(window.AudioContext||window.webkitAudioContext)()
   out=ac.createGain();out.gain.value=.65;out.connect(ac.destination)
   noise=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate)
   let buf=noise.getChannelData(0)
   for(let i=0;i<buf.length;i++)buf[i]=Math.random()*2-1
   function texture(freq,type){
    const n=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain()
    n.buffer=noise;n.loop=true;f.type=type;f.frequency.value=freq;f.Q.value=.42
    n.connect(f);f.connect(v);v.connect(out);v.gain.value=0;n.start();return v.gain
   }
   amb=texture(2100,'bandpass');rumble=texture(145,'lowpass')
  }
  if(ac.state==='suspended')ac.resume().catch(()=>{})
 }catch{}
}
function foley(kind){
 if(!ac||!state.sound||!out)return
 const t=ac.currentTime
 if(kind==='bell'){
  for(const [hz,a] of [[805,.12],[1624,.038],[2268,.013]]){
   const osc=ac.createOscillator(),v=ac.createGain()
   osc.frequency.value=hz;v.gain.setValueAtTime(.001,t);v.gain.linearRampToValueAtTime(a,t+.016);v.gain.exponentialRampToValueAtTime(.0001,t+1.65)
   osc.connect(v);v.connect(out);osc.start();osc.stop(t+1.8)
  }return
 }
 let [hz,dur,amp]=({door:[130,1.2,.73],paper:[1750,.21,.075],click:[450,.11,.4],steam:[3900,1.85,.105],rub:[1340,.24,.047],thud:[115,.4,.98]})[kind]||[500,.14,.25]
 const src=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain()
 src.buffer=noise;f.type='bandpass';f.frequency.value=hz
 v.gain.setValueAtTime(.001,t);v.gain.linearRampToValueAtTime(amp,t+dur*.2);v.gain.exponentialRampToValueAtTime(.0001,t+dur)
 src.connect(f);f.connect(v);v.connect(out);src.start(t);src.stop(t+dur)
}
let climate='rain'
function audioMix(){
 $('audio').innerHTML=svg(state.sound?'sound':'off')
 $('audio').setAttribute('aria-label',state.sound?'Mute sound':'Enable sound')
 $('audio').setAttribute('aria-pressed',String(state.sound))
 const sounding=state.sound&&!document.hidden
 const live=sounding&&[1,4].includes(loc)
 if(ac&&amb){
  const amount=climate==='rain'?.048:.011
  amb.setTargetAtTime(sounding?([1,4,6,7].includes(loc)?(state.radio==='rain'?.105:amount):loc===2?.015:.004):0,ac.currentTime,.22)
  rumble.setTargetAtTime(sounding?(loc===2?.36:loc===0?.22:.11):0,ac.currentTime,.26)
 }
 if(live&&state.radio==='jazz'){
  music.volume=.33;if(music.paused)music.play().catch(()=>{})
 }else music.pause()
}
bind('audio',()=>{set({sound:!state.sound});wake();audioMix();foley('click');toast(state.sound?'Sound on':'Sound off',1300)})
document.addEventListener('visibilitychange',audioMix)
document.addEventListener('click',e=>{if(e.target.closest('button')&&e.target.id!=='audio'){wake();foley('click')}})
const grain=document.createElement('canvas');grain.width=grain.height=130
const gc=grain.getContext('2d'),px=gc.createImageData(130,130)
for(let i=0;i<px.data.length;i+=4){const c=Math.random()*255;px.data.set([c,c,c,255],i)}
gc.putImageData(px,0,0)
document.documentElement.style.setProperty('--noise','url('+grain.toDataURL()+')')
const air=$('air'),a=air.getContext('2d'),motes=Array.from({length:215},()=>[Math.random()*500,Math.random()*800,.3+Math.random()*.7])
air.width=500;air.height=800
let last=0
function weather(t){
 requestAnimationFrame(weather)
 if(document.hidden||t-last<34||loc<=0||reduced)return
 last=t;a.clearRect(0,0,500,800)
 const glass={1:[176,0,270,502],2:[0,0,365,405],4:[163,15,231,310],5:[136,243,234,190],6:[0,0,500,800],7:[0,0,500,790]}[loc]
 if(loc===1&&state.curtains)return
 const rain=glass&&climate==='rain',snow=glass&&climate==='snow'
 a.save();if(glass){a.beginPath();a.rect(...glass);a.clip()}
 for(let i=0;i<(rain?210:snow?140:24);i++){
  const d=motes[i],z=d[2]
  if(rain){
   a.strokeStyle='rgba(222,238,255,'+(.32*z)+')';a.lineWidth=z*1.3
   a.beginPath();a.moveTo(d[0],d[1]);a.lineTo(d[0]-1.6*z,d[1]+z*16);a.stroke()
   d[0]-=1.4*z;d[1]+=18*z
  }else{
   a.fillStyle=snow?'rgba(245,249,255,'+z*.8+')':'rgba(255,230,182,'+.48*z+')'
   a.beginPath();a.arc(d[0],d[1],z*(snow?2.4:1.5),0,Math.PI*2);a.fill()
   d[0]+=Math.sin(t/1700+i)*z*.6;d[1]+=z*(snow?1.4:.2)
  }
  if(d[0]<0)d[0]=501
  if(d[1]>810||d[0]>502){d[0]=Math.random()*500;d[1]=-5}
 }a.restore()
}
if(!reduced)requestAnimationFrame(weather)
function atmospheric(){
 const d=new Date(),hr=d.getHours(),winter=[11,0,1].includes(d.getMonth())
 const rest=loc===4||(loc===1&&got('crossing'))
 climate=rest?(state.weather==='auto'?(winter?'snow':'rain'):state.weather):([1,2,6,7].includes(loc)?'rain':'clear')
 $('light').style.background=rest?(hr<6||hr>=20?'#18345755':hr>=16?'#d78b3b36':'#fde0a320'):'transparent'
 audioMix()
}
setInterval(()=>{
 if(loc>=0)atmospheric()
 if(!busy&&!quiet&&(loc===4||loc===1&&got('crossing'))){
  const header=view.querySelector('.place .kicker')
  if(header)header.textContent=clockTime()+'　 /　 '+(loc===4?season():'Your flat')
 }
},30000)
function plate(n){
 $('bg').className='plate p'+n
 $('surround').className='plate p'+n
 $('surround').style.backgroundPosition=['23% 16%','77% 16%','23% 83%','77% 83%'][n%4]
 $('surround').style.backgroundSize='205% 205%'
 $('fx').innerHTML='';a.clearRect(0,0,500,800)
 atmospheric()
}
const resetLabels=()=>{labelMode=false;view.classList.remove('reveal')}
function confirmReset(cancel){
 show('This browser','Reset all progress?',
  p('This will erase all choices, items, bookmarks, grades and endings in this browser. Settings will return to their defaults. This cannot be undone.'),[
   ['keepProgress','Cancel',cancel,true],
   ['eraseProgress','Reset all progress',resetProgress]
  ],'dark')
}
function resetProgress(){
 try{
  localStorage.removeItem(key)
  canSave=true
 }catch{canSave=false}
 state=structuredClone(initial)
 epoch++;dismissFn=null;dlg.close();resetLabels()
 intro()
 $('slide').focus({preventScroll:true})
 toast(canSave?'Progress reset.':'Restarted here. Could not clear browser storage.',canSave?2200:5000)
}
function intro(){
 loc=-1;quiet=false;stage.classList.remove('zen');view.innerHTML='';panel.replaceChildren();plate(0)
 doors.classList.add('hand');doors.style.setProperty('--open','0%')
 const launch=$('cover')
 launch.innerHTML='<button type="button" id="coverReset">'+svg('restart',17)+'Reset</button><div class="opening" id="front"><div class="titles"><div class="kicker"></div><h1>If I Had…</h1><div class="orn"><i></i><b>✦</b><i></i></div></div><div class="openFoot"><button class="pull" id="slide"><span>‹</span>'+(state.seen?'Welcome back':'Slide to open')+'<span>›</span></button><div class="ear">'+(state.seen?'Your place is saved on this device':'Headphones recommended')+'</div></div></div>'
 bind('coverReset',()=>{if(!busy)confirmReset(dismiss)})
 const front=$('front')
 let x=0
 const start=(dx,dy)=>{
  if(busy)return
  if(Math.abs(dx)>6&&Math.abs(dx)<29){move(0);return}
  busy=true;$('coverReset').hidden=true;wake();foley('door');front.style.opacity=0
  loc=0;draw();view.inert=true;doors.classList.remove('hand');doors.style.setProperty('--open','101%')
  delay(790).then(()=>{launch.innerHTML='';busy=false;view.inert=false;foley('bell');set({seen:true})})
 }
 function move(dx){
  if(busy)return
  if(loc===-1&&dx&&x===0){plate(1)}
  x=Math.min(Math.abs(dx)*135/stage.clientWidth,83)
  doors.style.setProperty('--open',x+'%')
  front.style.opacity=1-x/100
 }
 track(front,move,start)
}
async function travel(to){
 if(busy)return
 epoch++;dismissFn=null;dlg.close();panel.replaceChildren();busy=true;resetLabels();quiet=false
 stage.classList.add('moving');view.inert=true
 $('toast').textContent='';foley('door')
 doors.classList.remove('hand');doors.style.setProperty('--open','0%')
 await delay(760)
 loc=to
 if(to>0&&!state.places.includes(to))state.places.push(to)
 set({loc:to});draw()
 await delay(310)
 foley('bell');doors.style.setProperty('--open','101%')
 stage.classList.remove('moving')
 await delay(725);view.inert=false;busy=false
 if(loc===7)fogWindow()
 if(loc===6&&!got('platform'))platformStory()
}
function draw(){
 if(loc<0)return
 epoch++;resetLabels();stage.classList.toggle('zen',quiet)
 if(loc===0){plate(1);cabin();return}
 plate(({1:4,2:5,3:6,4:7,5:2,6:3,7:3})[loc])
 if(quiet){view.innerHTML='<button class="quiet" id="unquiet" aria-label="Return to the room"><span>Tap to return</span></button>';bind('unquiet',()=>{quiet=false;draw()});return}
 renderRoom()
}
function nav(title,sub,ic='map'){
 return '<div class="nav">'+round('map',ic,'Travel journal')+'<div class="place"><div class="kicker">'+sub+'</div><h2>'+title+'</h2></div></div>'
}
function room(title,sub,task,spots,guide){
 let html=nav(title,sub)
 spots.filter(Boolean).forEach(([id,x,y,name,fn,goal])=>{
  html+='<button id="'+id+'" aria-label="'+name+'" class="hot '+(goal?'goal ':'')+(x>65?'east':x<35?'west':'')+'" style="top:'+y+'%;left:'+x+'%"><span>'+name+'</span></button>'
 })
 view.innerHTML=html+'<div class="dock">'+round('elevator','lift','Return to lift')+'<button class="task" id="task">'+svg('book',19)+'<span><small>Field notes</small>'+task+'</span></button>'+round('labels','eye','Show object names')+'</div>'
 for(const [id,x,y,name,fn] of spots.filter(Boolean))bind(id,fn)
 bind('elevator',()=>travel(0));bind('labels',()=>{labelMode=!labelMode;view.classList.toggle('reveal',labelMode);$('labels').setAttribute('aria-pressed',String(labelMode))})
 bind('task',guide||journal);bind('map',journal)
}
