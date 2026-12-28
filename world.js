// All events and case records in the story are fictional.
const rooms=['The lift','Hamburg','Caspian Institute','The courtroom','The bookshop','Star Colleges','Platform Zero']
const roles=['','The translator','The petrochemist','The defence attorney','The bookseller','The teacher','Track closed']
const col=['#b08b5e','#64899b','#346870','#9f5942','#78673b','#cf922a']
const scraps=[
 [1,'crossing','Flat key','07:38','8','A short brass key with a nick in the stem.'],
 [2,'filed','Camera negative','07:43','2','Gate 4. Corrected to station time.'],
 [3,'verdict','Court exhibit','07:47','6','Two figures at the same set of doors.'],
 [4,'ticket','Train ticket','07:40','3','One adult and one dog.']
]
const lockCode=[...scraps].sort((a,b)=>a[3].localeCompare(b[3])).map(x=>x[4]).join('')
const cloths=['#36544d','#80362a','#222e52','#684229']
const books=['A Room of One’s Own','Woman at Point Zero','The Midnight Library','I Who Have Never Known Men']
const cases=[
 ['I need the one where a woman finally gets a door she can lock. It’s for my sister. She has three flatmates.',0,'She asks for two copies. Apparently she has a flatmate too.'],
 ['Do you have the novel about Firdaus? The one that begins in a prison in Egypt.',1,'She checks the first page and nods.'],
 ['Something for a friend who wants to try out every possible life before he chooses one.',2,'He asks if you’ve read it. You glance at the lift.'],
 ['There were forty women underground. Only the youngest had never known the world before.',3,'He buys it and writes the title down again, just in case.']
]
const names=['First edition','Last train','Two keys']
const complete=()=>scraps.every(d=>got(d[1]))
const rank=i=>scraps[i-1]&&got(scraps[i-1][1])
const left=()=>scraps.filter(v=>got(v[1])).length
const go=i=>()=>travel(i)
const done=['done','Put it back',dismiss,true]
const back=['toLift','Return to the lift',go(0),true]
const jam=t=>['journal','Travel journal',journal,t]
function cabin(){
 const visit=state.seen&&state.places.length
 const recommended=!got('crossing')?1:!got('filed')?2:!got('verdict')?3:!got('ticket')?4:5
 const labels=['','Hamburg','Caspian Institute','The courtroom','The bookshop',got('platform')?'Star Colleges':'— — —']
 let html=nav('The lift','Ground floor')+'<div class="cabin"><div class="strap">Every floor is a life you could have lived.<br>You may visit as many as you like.</div><div class="brass">'
 for(let i=1;i<=5;i++){
  const ready=got('crossing')||i===1,mark=i===5?got('graded'):rank(i)
  html+='<button class="slot '+(!ready||i===5&&!complete()?'dim ':'')+(i===recommended?'lit':'')+'" id="f'+i+'"><i>'+i+'</i><span>'+labels[i]+'<small>'+(i===5&&!got('platform')?(complete()?'Insert the four pieces':'Out of service'):roles[i])+'</small></span>'+(mark?'<b>✦</b>':'')+'</button>'
 }
 view.innerHTML=html+'</div><button id="liftHint" class="liftHint">'+(!got('crossing')?(visit?'Back to the apartment →':'Start on the first floor'):(got('graded')?'Your routes & endings →':complete()?'Examine the fifth button →':left()+' of 4 pieces collected · View journal'))+'</button></div>'
 bind('map',journal);bind('liftHint',!got('crossing')?go(1):complete()&&!got('graded')?lock:journal)
 for(let i=1;i<=5;i++)bind('f'+i,()=>{
  if(i===5)return lock()
  if(i!==1&&!got('crossing'))return toast('Only the first button lights up. Start in Hamburg.')
  travel(i)
 })
}
function journal(){
 const dots=[[56,32],[240,62],[94,141],[271,178],[168,225]]
 const diagram='<svg class="map" viewBox="0 0 340 254"><g fill="none" stroke="#c79d61" stroke-width="1.4"><path d="M56 32L240 62 94 141 271 178 168 225 56 32M94 141L56 32M240 62L271 178" stroke-dasharray="4 5" opacity=".6"/>'+dots.map(([x,y],k)=>{
 const seen=state.places.includes(k+1),active=k===0||got('crossing')&&(k<4||got('platform'))
 return '<g id="pin'+(k+1)+'" '+(active?'class="pin" tabindex="0" role="button" aria-label="Visit '+rooms[k+1]+'"':'')+' transform="translate('+x+' '+y+')"><circle r="20" fill="'+(seen?col[k+1]:'#201a14')+'"/><circle r="16" stroke-width=".5"/><text stroke="none" fill="#fff1cb" text-anchor="middle" y="6" style="font:18px Display">'+(k===4&&!got('platform')?'?':k+1)+'</text><text text-anchor="middle" y="'+(k===4?-26:36)+'" font-size="11" stroke="none" fill="#fff1cb">'+(k===4&&!got('platform')?'Sealed':['Hamburg','Institute','Court','Bookshop','Baku'][k])+'</text></g>'
 }).join('')+'</g></svg>'
 show('Valida H. /  Route map','Travel journal',diagram+hint(canSave?'Progress is saved in this browser.':'Storage is unavailable. Keep this tab open to retain progress.'),[
  got('crossing')&&['pocket','Coat pocket · '+left()+' / 4',pocket,true],
  ['help','Where do I go next?',guide],
  ...[1,2,3,4,5].filter(i=>i!==loc&&(got('crossing')||i===1)&&(i!==5||got('platform'))).map(i=>['jump'+i,'0'+i+'　'+rooms[i],go(i)]),
  got('seal')&&['platform','Platform Zero',go(6)],
  ['inventory','Choices & endings',routes],['options','Sound, weather & restart',settings],
  ['journalReset','Reset all progress…',()=>confirmReset(journal)]
 ],'dark')
 for(let i=1;i<=5;i++){
  const pin=$('pin'+i)
  if(pin.classList.contains('pin')){
   pin.onclick=loc===i?dismiss:go(i)
   pin.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pin.onclick()}}
  }
 }
}
function pocket(){
 show('Personal effects','Coat pocket',scraps.map(([i,id,item,time,n,line])=>got(id)?'<div class="property">'+piece(i)+'<aside><b>'+item+'</b><p>'+line+'</p><span>'+time+'　 /　 '+n+'</span></aside></div>':hint('Empty slot　/　'+rooms[i])).join(''),[
  complete()&&['unlock','Inspect the lock',lock,true],['journal','Back to map',journal]
 ])
}
function guide(){
 const t=!got('crossing')?[1,!state.book?'Choose a book on the table. Make coffee, then look through the window.':!got('coffee')?'The machine is on the right of the window. Brew a cup.':'Look through the apartment window. Wipe the condensation from the glass.']:
 !got('filed')?[2,'Check the desk papers, compare both accounts, then use the monitor to correct the time. File your decision in the leather folder.']:
 !got('verdict')?[3,'Read the defence file. Question the witness at the stand, then take your argument to the bench.']:
 !got('ticket')?[4,'The book you chose in Hamburg is here. Find it on the shelf, then check the dog’s collar.']:
 !got('seal')?[0,'Each object has a time and a digit. Put the digits in chronological order on the fifth button.']:
 !got('platform')?[6,'Look down the platform. Someone is waiting.']:[5,'There’s a yellow notebook at the front.']
 show('Field notes',rooms[t[0]],p(t[1])+hint('Use the eye in a room to label the objects. The map in the top left opens your journal. The lift is at the bottom left.'),[
  t[0]!==loc&&['jump','Go there',go(t[0]),true],['journal','Travel journal',journal]
 ])
}
function routes(){
 show('Travel journal','Your routes',
  [state.offer&&'Hamburg · '+state.offer,state.file&&'Institute · '+state.file,state.ruling&&'Court · '+state.ruling,state.customers&&'Bookshop · '+state.customers+' books sold',state.route&&'Platform · '+state.route].filter(Boolean).map(t=>p(t)).join('')+
  '<h3>Endings</h3>'+names.map((n,i)=>'<p>'+(state.endings.includes(i)?'✦　'+n:'○　Undiscovered')+'</p>').join('')+hint('Revisit a room to change a decision. The journal keeps the endings you’ve found.'),[
  got('seal')&&['again','Take another train',go(6),true],['journal','Back to map',journal]
 ])
}
function settings(){
 show('This device','Settings',p('The bookshop and apartment follow your local hour. Winter brings snow in automatic mode.')+weatherSelect(),[
  ['sound',state.sound?'Mute all sound':'Turn sound on',()=>{$('audio').click();settings()}],
  ['front','Go to the cover',()=>{dlg.close();intro()}],
  ['reset','Start over (keep endings)…',()=>show('New journey','Start from Hamburg?',p('This clears the current choices, inventory and bookmarks in this browser. Discovered endings stay in your journal.'),[
   ['yes','Start a fresh story',()=>{const old=state;state={...structuredClone(initial),sound:old.sound,endings:old.endings,seen:true};save();travel(0)},true],['no','Keep my place',settings]
  ])],['journal','Back to map',journal]
 ],'dark')
 wireWeather()
}
function weatherSelect(){return '<label class="hrow">Weather<select id="climate">'+['auto','rain','snow','clear'].map(k=>'<option value="'+k+'" '+(state.weather===k?'selected':'')+'>'+k[0].toUpperCase()+k.slice(1)+'</option>').join('')+'</select></label>'}
function wireWeather(){$('climate').onchange=e=>{set({weather:e.target.value});atmospheric()}}
function renderRoom(){
 if(loc===1){
  const intro=!got('crossing')
  if(state.curtains)$('fx').innerHTML='<div class="curt"></div>'
  if(got('coffee'))$('fx').insertAdjacentHTML('beforeend','<div class="steam"></div>')
  room('Hamburg',intro?'07:43　 /　 November':clockTime()+'　 /　 Your flat',
   !state.book?'Pick a book for the train':!got('coffee')?'Make your coffee':intro?'Look across the canal':'A day in Hamburg',[
    ['shelf',13,32,'Bookshelf',chooseBook],
    ['window',60,30,state.curtains?'Curtains':'Window',windowView,!!state.book&&got('coffee')&&intro],
    ['machine',84,49,'Coffee',coffee,!!state.book&&!got('coffee')],
    ['radio',24,67,'Radio',radio],
    ['table',53,73,'Book',chooseBook,!state.book],
    ['mug',43,84,'Daybook',calendar]
   ],!state.book?chooseBook:!got('coffee')?coffee:intro?windowView:calendar)
 }
 if(loc===2){
  room('Caspian Institute','Night shift　 /　 Baku',!got('report')?'Read the incident report':!got('witnesses')?'Interview the night staff':!got('sync')?'Check the camera time':!got('filed')?'Sign your finding':'Review the case',[
   ['clock',86,18,'Wall clock',labClock],
   ['monitor',14,48,'Camera',camera,got('witnesses')&&!got('sync')],
   ['staff',54,62,'Statements',testimony,got('report')&&!got('witnesses')],
   ['papers',26,70,'Report',report,!got('report')],
   ['case',78,72,'File finding',fileReport,got('sync')&&!got('filed')]
  ],!got('report')?report:!got('witnesses')?testimony:!got('sync')?camera:!got('filed')?fileReport:pocket)
 }
 if(loc===3)room('The courtroom','Court 3　 /　 Morning',!got('filed')?'Find the original file':!got('brief')?'Read your brief':!got('cross')?'Question the witness':got('verdict')?'Review your argument':'Make your closing argument',[
  ['bench',66,42,'Bench',argument,got('cross')&&!got('verdict')],
  ['stand',85,56,'Witness',cross,got('brief')&&!got('cross')],
  ['client',38,69,'Client',client],
  ['evidence',65,84,'Brief',brief,!got('brief')]
 ],!got('brief')?brief:!got('cross')?cross:argument)
 if(loc===4){
  decorate()
  room('The bookshop',clockTime()+'　 /　 '+season(),!got('found')?'Find your book':!got('ticket')?'Check the dog’s collar':'Open the till',[
   ['shelves',15,36,'Shelves',shelf,!got('found')],
   ['ambience',55,24,'Window',radio],
   ['seat',38,51,'Armchair',reading],
   ['flowers',76,39,'Flowers',flowers],
   ['till',85,53,'Till',customer],
   ['pup',50,72,'Dog',dog,got('found')&&!got('ticket')]
  ],!got('found')?shelf:!got('ticket')?dog:customer)
 }
 if(loc===5)room('Star Colleges','Baku　 /　 Room 5',got('graded')?'See your ending':'Check the homework',[
  ['board',14,47,'Board',whiteboard],
  ['notes',85,48,'Sticky notes',sticky],
  ['chair',39,67,'Chair',seat],
  ['work',62,84,'Homework',homework,!got('graded')]
 ],got('graded')?ending:homework)
 if(loc===6){
  $('bg').className='plate still s3';$('bg').style.backgroundSize='';$('light').style.background='#17112838'
  room('Platform Zero','07:43　 /　 No timetable','Talk to the woman',[
   ['person',70,52,'Passenger',platformStory,true],['rail',25,60,'Tracks',rail]
  ],platformStory)
 }
 if(loc===7){
  room('Across the canal','Hamburg　 /　 07:43','Inspect the window',[
   ['school',52,43,'Classroom',anomaly,true]
  ],anomaly)
 }
}
function clockTime(){return new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}
function season(){return ['Winter','Spring','Summer','Autumn'][Math.floor(((new Date().getMonth()+1)%12)/3)]}
// Hamburg
function chooseBook(){
 if(state.book)return show('On the table',state.book,'<div class="swatch"><i style="--swatch:'+cloths[books.indexOf(state.book)]+'"></i><div>Inside the cover<br><small>'+(state.offer||'Translation notes')+'</small></div></div>'+p(got('ticket')?'The ticket fits the crease between the pages. There’s still a little dog hair on it.':'You left a brass key between the pages as a bookmark. The paper still has the imprint of its teeth.')+pen('07:38　 /　 key 8'),[
  !got('crossing')&&['next',got('coffee')?'Look out of the window':'Make coffee',got('coffee')?windowView:coffee,true],['day','Check your daybook',calendar],got('crossing')&&['findShop','Find the other copy',go(4)]
 ])
 show('November　 /　 Hamburg','Something for the train',p('You moved to Hamburg three years ago for a six-month translation job. The latest manuscript is due on Monday. You’ve done the title.')+p('There’s room in your bag for one book.'),books.slice(0,4).map((b,i)=>['book'+i,b,()=>{set({book:b});chooseBook()}]))
}
function coffee(){
 show('The kitchen','Americano Lungo',still(0)+'<label class="hrow" for="pour">Water <b id="ml">120 ml</b></label><input class="ruler" id="pour" type="range" value="'+(state.water||120)+'" min="60" max="210" step="10" aria-label="Water in millilitres">',[
  ['brew','Brew',()=>{
   const water=+$('pour').value;set({water});tag('coffee');foley('steam')
   show('The kitchen','Coffee’s ready.',still(0)+p(water<100?'Strong enough to get you through page two.':water>170?'That should last until lunch.':'You take the mug over to the window.'),[
    ['next',!state.book?'Choose a book':'Look outside',!state.book?chooseBook:windowView,true],['day','Check your daybook',calendar],['tuneRadio','Tune the radio',radio]
   ])
  },true]
 ])
 $('ml').textContent=$('pour').value+' ml';$('pour').oninput=e=>$('ml').textContent=e.target.value+' ml'
}
function calendar(){
 show('Friday　 /　 Daybook','Another year here?',
 p('The publisher sent an offer. You folded it into the lease renewal so you’d have to look at both.')+
 slip('09:10　 Train to Berlin<br>11:30　 Interview at a publishing house<br>18:00　 Renew the lease?')+
 p('The job would mean moving again. The landlord wants an answer today.')+
 (state.offer?note(state.offer):''),[
  ['train','Take the train to Berlin',()=>offer('Interview in Berlin')],['stay','Renew the lease',()=>offer('Another year in Hamburg')],['song','Radio & quiet mode',radio]
 ])
}
function offer(value){
 set({offer:value})
 show('Friday　 /　 Daybook',value,p(value.includes('Berlin')?'One sample chapter. One pressed shirt. Twenty minutes to find both.':'The landlord drops off a spare key. You suddenly own three keys to the same door.'),[
  ['next',state.book?(got('coffee')?'The window':'Make coffee'):'Pick a book',!state.book?chooseBook:!got('coffee')?coffee:windowView,true],['leave','Back to the flat',dismiss]
 ])
}
function windowView(){
 if(state.curtains){set({curtains:false});dismiss();return}
 if(!state.book||!got('coffee'))return show('The canal','Rain again.',p('The first ferry goes by. A woman in a rust-coloured coat stands alone on the deck.'),[
  ['start',state.book?'Make coffee':'Choose a book',state.book?coffee:chooseBook,true],['curtain','Draw the curtains',()=>{set({curtains:true});dismiss()}]
 ])
 if(!got('crossing'))return travel(7)
 show('Hamburg','Across the canal',p('The chairs are still there. Nobody has turned off the lights.'),[
  ['glass','Look closer',go(7),true],['curtain','Draw the curtains',()=>{set({curtains:true});dismiss()}],['quiet','Sit by the window',reading]
 ])
}
function fogWindow(){
 if(loc!==7||got('crossing'))return
 view.innerHTML='<canvas id="fog" class="fog" width="380" height="600" aria-label="Wipe the steamed glass"></canvas><div class="dock"><button id="wipe" class="task">Wipe the glass　↔</button></div>'
 const c=$('fog'),g=c.getContext('2d')
 g.fillStyle='#9bb1b7d6';g.fillRect(0,0,c.width,c.height)
 for(let i=0;i<2200;i++){g.fillStyle='rgba(250,254,255,'+(Math.random()*.25)+')';g.beginPath();g.arc(Math.random()*380,Math.random()*600,Math.random()*2.3,0,7);g.fill()}
 let last,opened=false
 function wipe(){if(opened)return;opened=true;foley('rub');c.style.transition='opacity .5s';c.style.opacity='0';currentWait(540,()=>{draw();toast('Tap the light across the street.')})}
 function rub(e){
  if(!last||opened)return
  const r=c.getBoundingClientRect(),x=(e.clientX-r.x)*380/r.width,y=(e.clientY-r.y)*600/r.height
  g.globalCompositeOperation='destination-out';g.lineWidth=104;g.lineCap='round';g.beginPath();g.moveTo(last.x??x,last.y??y);g.lineTo(x+.2,y);g.stroke();last={x,y}
  const alpha=g.getImageData(0,0,380,600).data;let n=0
  for(let i=3;i<alpha.length;i+=404)if(alpha[i]===0)n++
  if(n>295)wipe()
 }
 c.onpointerdown=e=>{last={};c.setPointerCapture(e.pointerId);rub(e)}
 c.onpointermove=rub;c.onpointerup=c.onpointercancel=()=>last=null;bind('wipe',wipe)
}
function anomaly(){
 tag('crossing')
 show('Hamburg　 /　 07:43','That’s your classroom.',
 p('Yellow chairs. The pink slips on the glass. Your whiteboard, still on its bad wheel.')+p('Star Colleges is in Baku.')+p('Across the water, the woman in the rust coat puts a key on the desk. The same key drops out of your book.')+
 '<div class="property">'+piece(1)+'<aside><b>Flat key</b><br><span>07:38　 /　 8</span></aside></div>'+hint('A second button lights up in the lift. The key is in your coat pocket.'),[
  ['next','Back to the lift',go(0),true],['flat','Stay in Hamburg',go(1)],jam(false)
 ],'dark')
}
function radio(){
 const sets={off:98,jazz:88.6,rain:105.4}
 const start=sets[state.radio]
 show(loc===4?'By the window':'Kitchen radio','The radio',
  '<div class="dial"><div class="band"><span>86</span><span>92</span><span>98</span><span>104</span><span>108</span></div><input type="range" min="86" max="108" step=".2" value="'+start+'" aria-label="Tune the radio" id="tuner"><div class="freq" id="frequency"></div><div class="muted" id="signal"></div></div>'+
  hint('Slide the needle or choose a preset.')+weatherSelect(),[
  ...[['jazz','88.6　 Night ferry'],['rain','105.4　 Rain on glass'],['off','Switch off the radio']].map(([name,title])=>['station'+name,title,()=>{ $('tuner').value=sets[name];tune() }]),
  ['sit','Settle in',reading,true]
 ],'dark')
 function tune(first=false){
  const freq=+$('tuner').value,name=freq<93?'jazz':freq>101?'rain':'off'
  $('frequency').textContent=freq.toFixed(1)+' MHz'
  $('signal').textContent={off:'Room sound',jazz:'Night ferry　 /　 Jazz',rain:'Rain on glass'}[name]
  if(!first){set({radio:name,sound:true});wake();audioMix()}
 }
 tune(true);$('tuner').oninput=()=>tune();wireWeather()
}
function reading(){
 show('Off the clock','Stay a while',p('Hide the controls and leave the room open. Tap anywhere to come back.')+
 hint('The light follows the time on your device. The sound switch stays within reach.'),[
  ['rest','Hide the controls',()=>{quiet=true;dismiss()},true],['musicChoice','Radio & weather',radio],loc===4&&['browse','Browse the shelves',shelf]
 ],'dark')
}
// Floor two. The player compares independent time sources before releasing a record.
function report(){
 tag('report')
 show('Caspian Institute　 /　 Restricted','The missing page',
 p('In this life you stayed in petrochemistry. Twelve years later, you run the night shift at the institute.')+
 slip('03 NOV　 /　 ARCHIVE 4<br>One original sheet missing from the bound register.<br>Last key issued to Leyla A.<br>Release authorised by Valida H.')+
 p('That’s your signature. From 07:15 to 08:15 you were giving a lecture across the harbour. Sixty people saw you.')+
 p('Leyla is the archive clerk. Security wants her suspended before the morning meeting.'),[
  ['read','Compare the statements',testimony,true],['viewCam','Check corridor camera',camera],done
 ])
}
function labClock(){
 show('Clock room　 /　 Calibration','Which clock?',
 p('The wall clock runs on a battery. The station signal comes through the desk receiver.')+
 slip('Morning time signal<br>Station　　　　 07:30<br>Camera 04　　 07:37<br>Wall clock　　 stopped')+
 p('A technician left both readings in the margin, circled twice.'),[
 ['viewCam','Check the recording',camera,true],['back','Back to the office',dismiss]
 ],'blue')
}
function testimony(){
 if(!got('report'))return report()
 show('Depositions　 /　 03 Nov','Two accounts',
 p('Tap each name to hear their account. Both were questioned separately.')+hint('The institute and the ferry terminal are twelve minutes apart on foot.'),[
  ['watchman',(got('watchman')?'✓　':'')+'Murad · Night porter',()=>interview('watchman')],
  ['clerk',(got('clerk')?'✓　':'')+'Leyla · Archive clerk',()=>interview('clerk')],
  got('witnesses')&&['compare','Compare with the recording',camera,true],['back','Back to your desk',dismiss]
 ])
}
function interview(id){
 tag(id)
 if(got('watchman')&&got('clerk'))tag('witnesses')
 const first=id==='watchman'
 show('Signed account',first?'Murad':'Leyla',first?
 em('“It was ten to eight on my screen. Red coat, white envelope. That’s Leyla’s coat. She walked straight into the lift.”')+
 p('Did you see her face?')+em('“No. The monitor was behind me. I saw the reflection in the glass.”'):
 em('“I signed the key back in at seven. Check the ferry gate. I was in the inspection queue from 07:42 until 07:47.”')+
 p('And the coat?')+em('“I left it hanging behind my desk on Thursday. Ask the porter how many stops that lift has.”'),
 [['back','Back to both accounts',testimony,true]])
}
function camera(){
 show('Camera 04　 /　 Playback','The woman at the lift',still(1,'CAM 04　 07:50')+
 (got('sync')?note('Corrected time　07:43 · Station clock'):p('Enter the station time of this frame. The two clocks disagreed.'))+
 (!got('sync')?'<div class="clock" id="readout">07:50</div><input class="ruler" type="range" id="adjust" min="30" max="59" step="1" value="50" aria-label="Minute of the hour"><div id="response" role="status"></div>':''),
 [!got('sync')&&['check','Set the time',()=>{
   if(+$('adjust').value===43){
    tag('sync');foley('bell')
    show('Camera 04　 /　 07:43','Seven minutes fast.',still(1,'STATION TIME　 07:43')+p((got('clerk')?'The woman enters the lift while Leyla says she was at the ferry terminal. ':'You jot down the corrected time. ')+ 'On the enlarged negative you spot a nick at the end of her key. Just like yours.'),[
     ['resolve',got('witnesses')?'Open the case folder':'Take statements',got('witnesses')?fileReport:testimony,true],done
    ],'blue')
   }else $('response').innerHTML=note('The ferry signal and camera clock need to agree. Compare the two readings at the wall clock.')
  },true],
  ['clockCheck','Look at the calibration slip',labClock],
  got('sync')&&['resolve','Open the case folder',fileReport,true],['desk','Back to the office',dismiss]
 ],'blue')
 if($('adjust'))$('adjust').oninput=e=>$('readout').textContent='07:'+e.target.value
}
function fileReport(){
 if(!got('report'))return report()
 if(!got('witnesses'))return testimony()
 if(!got('sync'))return camera()
 show('The register　 /　 Page 47','Whose signature?',
 p('Under the blotter is a carbon copy of the release. Your name appears twice, signed in two different inks.')+
 p('The institute will submit the whole file to court, including the names of your staff. You can also request a private hearing and withhold the image from the public record.')+
 (state.file?note('Current finding · '+state.file):''),[
  ['full','Submit the original footage',()=>confirmFile(true)],
  ['sealed','Seal the film and submit the timing log',()=>confirmFile(false)]
 ])
}
function submitFile(open){
 const changed=state.file&&state.public!==open
 if(changed){state.marks=state.marks.filter(m=>!['brief','cross','verdict','seal','platform','graded'].includes(m));state.ruling='';state.route='';state.final=null;state.strategy=null}
 set({file:open?'Open file':'Sealed exhibit',public:open});tag('filed')
 foley('thud')
 show('Register 47　 /　 Filed',open?'On the record.':'Under seal.',
 '<div class="stamp">RECEIVED</div>'+p(open?'Counsel can show the film to the court. At the bottom of the receipt, next to “defence attorney”, you see your own name.':'The judge can see the clock log. Counsel will have to challenge the identification without showing the film.')+
 slip('CAMERA NEGATIVE　 07:43　 /　 2')+hint('A torn strip of film has turned up in your pocket.'+(changed?' The change reopens the hearing. Your earlier endings remain in the journal.':'')),[
 ['court','Follow the file to court',go(3),true],back,jam(false)
 ])
}
// Floor three. Choices in the archive change the evidence allowed in open court.
function needFile(){
 show('Court 3　 /　 Adjourned','The file is missing.',p('The hearing can’t begin until the institute’s night supervisor signs the report.')+p('The supervisor’s name is on your own business card.'),[
 ['lab','Visit the institute',go(2),true],back
 ])
}
function brief(){
 if(!got('filed'))return needFile()
 tag('brief')
 show('Defence copy　 /　 Case 47','The State v. Aliyeva',
 p('You went to law school. You’ve spent eight years telling clients to let you do the talking. Today you’re struggling to take your own advice.')+
 slip('Charge　 Theft of the original register sheet.<br>Client　 Leyla Aliyeva.<br>Evidence　 '+(state.public?'Original camera film admitted.':'Film sealed. Timing log admitted.')+'<br>Ferry record　 07:42–07:47.')+
 p('You recognise the signature on the release. In this life you have never worked at the institute.'),[
 ['clientNow','Interview your client',client],['standNow','Question the porter',cross,true],['adj','Reconsider the institute filing',go(2)]
 ])
}
function client(){
 if(!got('filed'))return needFile()
 tag('client')
 show('Conference room','Five minutes with Leyla',
 em('“Read the last line of my statement. Did he mention the number on the lift?”')+
 p('You check the floor plan. The institute is a four-storey building.')+
 p('“And the woman in my coat,” Leyla adds, “signed the key back in with my pen. The one I keep in my pocket.”'),[
 ['standNow','Call the porter',cross,true],['fileNow','Defence file',brief]
 ])
}
function cross(){
 if(!got('brief'))return brief()
 show('Cross-examination','Murad takes the stand.',
 em('“I recognised Leyla. I’ve seen her walk down that corridor every morning for eleven years.”')+
 (got('cross')?hint('One challenge is on the record. You may ask further questions.'):hint('Choose a line of questioning.')),[
  ['identity','What did you actually see?',()=>challenge(1)],
  ['display','Which floor did she choose?',()=>challenge(2)],
  ['timeQ','Was your monitor on station time?',()=>challenge(3)],
  got('cross')&&['argue','Make your closing argument',argument,true]
 ])
}
function challenge(n){
 tag('cross');tag('q'+n)
 const text=[
  '“A coat. The rest was glass and glare.” He pauses. “No, I can’t swear it was her.”',
  '“Five.” He turns towards the floor plan. “I know how that sounds.”',
  '“It said 07:50. The clock at the ferry? No. I never checked that.”'
 ][n-1]
 show('Court transcript','Under oath',em(text)+(n===2?note('The institute has four floors.'):''),[
  ['more','Ask another question',cross],['argue','Close the case',argument,true]
 ])
}
function argument(){
 if(!got('cross'))return cross()
 show('Closing argument','The judge is waiting.',
 p('The prosecutor has a coat, a key register and the porter’s testimony. You can lead with one argument.')+
 hint('Your evidence · '+(state.public?'Camera negative and ferry records':'Calibration log and ferry records')),( [
  state.public&&['film','Show the coat. Demand proof of identity.',()=>verdict('coat')],
  !state.public&&['confidential','Ask the court to trust the sealed film',()=>verdict('sealed')],
  ['alibi','Compare station time with the ferry inspection',()=>verdict('time')],
  ['lift','Argue that the lift goes to a fifth floor',()=>verdict('lift')],
  ['continue','Recall the witness',cross]
 ]))
}
function verdict(which){
 const win=which==='time'||which==='coat'&&got('q1')
 const why=which==='time'?'The film was taken at 07:43. A second camera at the ferry puts Leyla twelve minutes away, in view the entire time.':
 which==='coat'?(win?'The porter has already admitted under oath that he identified a coat. The prosecution has no other witness.':'The image alone doesn’t challenge the porter’s certainty. You could recall him and ask what he actually saw.'):
 which==='sealed'?'A sealed image cannot be your entire public argument. The timing log, however, is admissible.':'The judge is interested in the theft. You’ve just put a lift on trial.'
 const change=state.ruling&&(state.strategy!==which||state.won!==win)
 if(change){state.marks=state.marks.filter(m=>!['platform','graded'].includes(m));state.route='';state.final=null}
 tag('verdict');set({ruling:win?'Acquitted':'Convicted · appeal available',strategy:which,won:win})
 foley('thud')
 show('Court 3　 /　 Judgment',win?'Not guilty.':'Guilty.',p(why)+p('The clerk hands you a photograph found in the lining of the coat. Two women at the station. Both are wearing your shoes.')+'<div class="railPrint">'+still(2)+'<span class="caption">Which one are you?</span></div>'+slip('COURT EXHIBIT　 07:47　 /　 6'),[
  ['appeal',win?'Try a different argument':'Appeal the decision',cross,!win],
  got('ticket')?['lockNow','Return to the lift',go(0),win]:['shop','Go to the bookshop',go(4),win],
  jam(false)
 ])
}
// The shop remains open after the investigation.
function shelf(){
 const order=state.sorted?[...books].sort():[...books]
 const spine=name=>{
  const i=books.indexOf(name),cloth=cloths[i]
  return '<button class="spine" id="title'+i+'" style="--cloth:'+cloth+'" aria-label="'+name+'">'+(state.shelf.includes(i)?'<b></b>':'')+'<span>'+name+'</span></button>'
 }
 show('Shop copy　 /　 Literature','On the shelves',
  p(got('found')?'The red ribbons mark your saved books.':'Somebody has been sorting by colour again. Which book did you pack in Hamburg?')+
  '<div class="rack">'+order.map(spine).join('')+'</div>'+hint('Pull a book upwards or tap its spine.'),
  [['sort',state.sorted?'Put them back in colour order':'Arrange by title',()=>{set({sorted:!state.sorted});shelf()}],['myShelf','My reading shelf',myShelf],['hintBook','Look inside your bag',()=>show('Hamburg','In your bag','<div class="swatch"><i style="--swatch:'+cloths[books.indexOf(state.book)]+'"></i><div>'+state.book+'</div></div>',[['back','Back to shelves',shelf,true]])]])
 books.forEach((book,i)=>{
  const el=$('title'+i)
  track(el,(x,y)=>{el.classList.add('active');el.style.translate='0 '+Math.min(0,Math.max(-40,y))+'px'},()=>{foley('paper');bookCard(book)})
 })
}
function bookCard(name){
 const i=books.indexOf(name),own=name===state.book
 const rec=['Virginia Woolf · Essays','Nawal El Saadawi · Fiction','Matt Haig · Fiction','Jacqueline Harpman · Fiction']
 if(own)tag('found')
 show('Shelf card　 /　 0'+(i+1),name,slip(rec[i])+
 (own?'<div class="swatch"><i style="--swatch:'+cloths[i]+'"></i><div>Hamburg · '+(state.offer==='Interview in Berlin'?'Berlin interview':state.offer?'Lease renewal':'Translation notes')+'<br><small>07:38　 /　 Key 8</small></div></div>'+p('You turn the flyleaf. It has the same coffee stain as the copy in your bag. A red cord has been torn out of the binding.')+p('The dog is asleep on the rug. There’s a piece of the same red cord hanging from his collar.'):hint('No train ticket here.'))+
 (state.shelf.includes(i)?note('On your reading shelf'):''),
 [own&&['collar','Check the collar',dog,true],['mark',state.shelf.includes(i)?'Remove from my shelf':'Save for later',()=>{set({shelf:state.shelf.includes(i)?state.shelf.filter(j=>j!==i):[...state.shelf,i]});bookCard(name)}],['back','Browse other titles',shelf],['myShelf','My reading shelf',myShelf]])
}
function myShelf(){
 show('Reading list','My shelf',state.shelf.length?state.shelf.map(i=>p(books[i])).join(''):hint('Add books from their shelf cards.'),[['all','Back to the bookcase',shelf,true],['quiet','Take the armchair',reading]])
}
function dog(){
 if(!got('found'))return show('Under the counter','He opens one eye.',p('There’s a scrap of red cord at his neck. He puts a paw on it and looks pointedly at the bookcase.'),[['lookShelf','Check the shelves',shelf,true],done])
 tag('ticket')
 show('Left luggage　 /　 One way','A ticket for two.',
 p('A folded train ticket is tied to his collar. He gives it up for half a biscuit.')+
 '<div class="classTicket"><div>03 NOV　·　07:40<b>Platform 0</b>Valida H.　/　Seat 3<br>Companion　1 dog</div><aside>NO RETURN</aside></div>'+
 p('On the back, in your handwriting, a line about the lift.')+pen('Earliest first. Ignore the floor numbers.'),
 [complete()?['lockNow','Try the fifth button',lock,true]:jam(true),['serve','Open the shop',customer],['rest','Let him sleep',dismiss]])
}
function customer(){
 const n=(state.customers||0)%cases.length,c=cases[n]
 show('The till　 /　 '+(state.customers||0)+' sold','A customer comes in.',em('“'+c[0]+'”')+hint('Which title do you hand over?'),[
 ...books.slice(0,4).map((name,i)=>['sell'+i,name,()=>sell(i===c[1],c[2],i)]),['deco','Change the window display',flowers],['saved','My reading shelf',myShelf]
 ])
}
function sell(ok,msg,i){
 if(ok)set({customers:(state.customers||0)+1})
 show('The till',ok?'Wrapped in brown paper.':'“Almost.”',p(ok?msg:'The customer checks the back of the book and hands it back.')+(ok?'<div class="receipt"><b>THE BOOKSHOP</b><br>Sale '+String(state.customers).padStart(3,'0')+'　/　'+clockTime()+'<hr>1 × '+books[i]+'<hr>PAID IN FULL</div>':''),
 [['more',ok?'Next customer':'Try another title',customer,true],['rest','Close the till',dismiss]])
}
function flowers(){
 show('Front window','In the window',p('Pick a display for the shop. The dog has been banned from helping.'),[
  ...[['plain','Just the tulips'],['lights','Amber string lights'],['stars','Paper stars']].map(([id,name])=>[id,name,()=>{set({decor:id});dismiss()}]),['tuneRadio','Radio & weather',radio]
 ],'dark')
}
function decorate(){
 if(!state.decor||state.decor==='plain')return
 $('fx').innerHTML='<svg viewBox="0 0 500 800" width="100%" height="100%" preserveAspectRatio="none"><path d="M48 98Q240 240 465 71" fill="none" stroke="#271703" stroke-width="2"/>'+repeat(14,i=>{
 const t=i/13,x=48+384*t+33*t*t,y=98+284*t-311*t*t
 return state.decor==='stars'?'<path d="M'+x+' '+y+'v25" stroke="#c09962"/><text x="'+x+'" y="'+(y+34)+'" fill="#f8dca3" text-anchor="middle" font-size="22">✦</text>':'<circle cx="'+x+'" cy="'+(y+4)+'" r="5" fill="#fff2a8" style="filter:drop-shadow(0 0 6px #ff9300)"/>'
 })+'</svg>'
}
// Four physical pieces, in station order. The lock can also be turned with arrow keys.
function lock(){
 if(!complete()){
  foley('thud')
  return show('Floor 5','The button springs back.',p(got('crossing')?'You run a finger under the rim. Four small wheels. Each one has a slot for a piece of metal.':'A single light comes on beside the first floor.'),[got('crossing')&&['pocket','Empty your pockets　'+left()+'/4',pocket,true],['hint','Where next?',guide],['exit','Back',dismiss]],'dark')
 }
 if(got('seal'))return got('platform')?travel(5):travel(6)
 show('Service panel','Four wheels.',
 p('Each object carries a time and a digit.')+'<div class="brief">'+scraps.map(([i,id,what,time,n])=>'<div style="display:flex;justify-content:space-between;gap:7px;margin:7px 0;font-size:14px"><span>'+what+'</span><span>'+time+'　'+n+'</span></div>').join('')+'</div>'+
 pen('Earliest first. Ignore the floor numbers.').replace('class="pen"','class="pen" style="color:#ecca8c"')+
 '<div class="hrow">'+repeat(4,i=>'<button class="digit" id="d'+i+'" aria-label="Wheel '+(i+1)+', 0">0</button>')+'</div>'+hint('Tap to turn a wheel, or swipe it up or down.')+'<div id="error" role="status"></div>',[
  ['turn','Turn the key',()=>{
   const code=repeat(4,i=>$('d'+i).textContent)
   if(code===lockCode){tag('seal');foley('thud');travel(6)}
   else{
    const ok=Array.from(code).filter((ch,i)=>ch===lockCode[i]).length
    $('error').innerHTML=note((ok?ok+' of 4 in place.':'The lock holds.')+' Start at 07:38. The train ticket comes before the camera.')
    $('turn').scrollIntoView({block:'nearest'})
   }
  },true]
 ],'dark')
 for(let i=0;i<4;i++){
  let el=$('d'+i)
  function change(n){
   el.textContent=(+el.textContent+n+10)%10;el.setAttribute('aria-label','Wheel '+(i+1)+', '+el.textContent);foley('click')
  }
  el.style.touchAction='none';track(el,()=>{},(x,y)=>change(y>12?-1:1))
  el.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();change(e.key==='ArrowUp'?1:-1)}}
 }
}
function rail(){
 show('Baku　 /　 Station time','No departures.',still(3)+'<div class="timetable"><div>07:43　<span>Hamburg</span></div><div>07:43　<span>Baku</span></div></div>'+p('The rails stop at the edge of the water. The tannoy calls a train for Hamburg in your voice.'),[
 ['woman','Approach the passenger',platformStory,true],['lift','Go back',go(0)]
 ],'dark')
}
function platformStory(){
 show('Platform Zero　 /　 07:43','She turns around.',still(3)+
 p('The woman has your face. Up close, the coat is too small for her.')+
 em('“Have they blamed Leyla yet?”')+
 p(state.won?'You tell her Leyla walked free. She lets go of the satchel.':'You tell her the verdict. She takes a moment before she speaks again.'),
 [['explain','Ask about the missing page',confession,true],['appeal','Go back to court',go(3)]],'dark')
}
function confession(){
 show('Register 47','Two signatures.','<button class="railPrint" id="turnPhoto" aria-label="Turn the photograph over">'+still(2)+'<span class="caption">Turn it over ↻</span></button>'+
 p('She puts a finger on the woman on the left.')+
 em('“I’m the one on the left. On Thursday I woke up on the right.”')+
 p('She borrowed Leyla’s coat, took the register page and followed its list of crossings back to the station. Both of you had signed it at 07:43.')+
 p('Someone has added one more line in blue pen.')+pen('Room 5. Bring a red pen.'),
 [['page','Unfold the page',lastPage,true]])
 let reversed=false
 bind('turnPhoto',()=>{
  reversed=!reversed;foley('paper')
  $('turnPhoto').innerHTML=reversed?'<span class="crease"><i>03 NOV　 /　 07:47</i>Left　 Valida<br>Right　 Valida<i>Station　·　 Archive 47</i></span><span class="caption">Turn back ↻</span>':still(2)+'<span class="caption">Turn it over ↻</span>'
 })
}
function lastPage(){
 show('Register 47　 /　 Crossings','Room for one more.',
 slip('07:38　 KEY ISSUED<br>07:40　 TICKET PUNCHED<br>07:43　 TWO PASSENGERS<br>07:47　 ONE EXIT')+
 p('The ticket can take one of you home. Returning the original page will clear the register. Keeping it will let the other Valida take your seat.')+
 (state.won?p('There is a third option. The court released the duplicate with Leyla’s belongings. Both sheets carry a valid signature.'):note('The second sheet is still in evidence. An acquittal would release it.'))+
 (state.offer?hint('In Hamburg, you chose '+state.offer.toLowerCase()+'.'):''),
 [
 ['returnPage','Return the original and take the train',()=>route(0)],
 ['give','Give her your seat',()=>route(1)],
 state.won?['both','Use both signed copies',()=>route(2)]:['appeal','Go back and appeal',go(3)]
 ])
}
function route(n){
 tag('platform')
 state.marks=state.marks.filter(id=>id!=='graded')
 set({final:n,route:names[n]})
 show('Departure　 /　 '+names[n],['One seat.','She takes your ticket.','Two keys.'][n],p([
 'She puts the coat back on its hook and takes the stairs. You hand in the original page. The fifth button finally works.',
 'You stay on the platform until her train disappears. A maintenance lift opens behind you. Someone has pressed five.',
 'You hand a copy to each conductor. Two trains pull in on the same track. In the reflection, both of you are holding a different key.'
 ][n])+p('Five floors up, a marker squeaks on a whiteboard.'),[
 ['bak','Open the classroom door',go(5),true],['change','Choose again',lastPage]
 ],'dark')
}
function whiteboard(){
 show('Star Colleges　 /　 English grammar','Third conditional',
 slip('If + past perfect,<br>would have + past participle.')+
 p('Someone has written an example below it.')+pen('If I had taken the stairs, I would have finished this lesson by now.'),[
 ['flip','Check the notebook',homework,true],['leave','Put the cap back on',dismiss]
 ],'lined')
}
function sticky(){
 show('On the glass','Three pink notes',
 '<div class="sticky"><span>ON THE BALL</span><span>IN A SPLIT SECOND</span><span>HIT THE BOOKS</span></div>'+
 p('The last one has been underlined so hard the marker went through to the glass.'),[
 ['flip','Check the notebook',homework,true],done])
}
function seat(){
 show('Desk 2　 /　 Lost property','Under the chair',
 p('One black pen. A pen that used to be black. A sweet wrapper folded into a square.')+
 pen('I was going to throw it away. I forgot.'),[['flip','Open the notebook',homework,true],done])
}
function homework(){
 const fixed=got('corrected')
 show('Sona　 /　 English grammar','Homework',
 '<p class="pen">If you hadn’t become an English teacher, I '+(fixed?'<span class="markup">would still be trying</span> <mark>would never have learned</mark> how to use the third conditional.':'<button class="present" id="fix">would still be trying</button> to understand the third conditional.')+'</p>'+
 (fixed?'<p class="redink">Mixed conditional. Do it again.</p>'+pen('okay okay. fixed it.'):'<p class="muted">Tap the highlighted words to mark the tense.</p>')+
 '<p class="pen" style="text-align:right">Sona</p>'+pen('P.S. 10/10 is an acceptable grade.')+
 '<div class="hrow"><label for="grade">Your mark</label><span class="redline" id="mark">'+(state.grade??10)+'/10</span></div><input id="grade" class="ruler" type="range" min="0" max="10" value="'+(state.grade??10)+'" aria-label="Grade out of ten">'+
 '<div id="margin" aria-live="polite"></div>',[
 ['sign','Hand it back',()=>{
  const n=+$('grade').value
  if(!state.endings.includes(state.final))state.endings.push(state.final)
  tag('graded');set({grade:n});foley('thud');ending()
 },true]
 ],'lined')
 bind('fix',()=>{state.grade=+$('grade').value;tag('corrected');homework()})
 $('grade').oninput=e=>{
  const n=Number(e.target.value)
  $('mark').textContent=n+'/10'
  $('margin').innerHTML=pen(n===10?'That was easy.':n===9?'Where did the one go?':n>5?'Can we discuss this?':'I’m taking the lift back down.')
 }
}
function ending(){
 const n=state.final
 if(n===null||n===undefined)return platformStory()
 const destination=state.offer==='Interview in Berlin'?'a publishing house in Berlin':state.offer?'your landlord in Hamburg':'the other Valida'
 const result=[
 'You turn the key in the classroom door. The next morning, every building has the right number of floors. A parcel from '+destination+' is waiting in the staff room. Inside is your copy of '+state.book+'.',
 'The other Valida gets home in time for class. You keep the bookshop open late. Someone slips a marked exercise through the letterbox just as you switch off the sign.',
 'One of you opens the classroom. The other opens the bookshop. Every Friday a book vanishes from the shelf and turns up on the first desk, open at the right page.'
 ][n]
 show('Ending 0'+(n+1)+'　 /　 03',''+names[n],still(n===2?2:n===1?3:0)+p(result)+
 p(state.won?'Leyla sends back the coat. The pen is still in the pocket.':'The sealed court file is still on your desk. There’s time to appeal.')+
 slip('HOMEWORK　 '+state.grade+' / 10<br>'+ (state.grade===10?'No complaints. For once.':state.grade===9?'One mark under appeal.':'Requesting a second opinion.'))+
 '<div class="cardfoot">For Teacher　·　Sona</div>',[
 ['keep','Keep the marked page',souvenir,true],['rest','Spend time in the bookshop',go(4)],['try','Try another route',go(6)],['other','Choices & endings',routes],back
 ])
}
async function souvenir(){
 const v=epoch
 await Promise.all(['34px Mono','64px Pen','italic 72px Display'].map(f=>document.fonts.load(f))).catch(()=>{})
 if(v!==epoch)return
 const c=document.createElement('canvas');c.width=1080;c.height=1440
 const g=c.getContext('2d')
 g.fillStyle='#fff6df';g.fillRect(0,0,1080,1440)
 g.fillStyle='#b4c7c6'
 for(let y=118;y<1440;y+=76)g.fillRect(0,y,1080,2)
 g.fillStyle='#cd7364';g.fillRect(86,0,2,1440)
 function line(t,y,f,ink='#14376c',x=122){
  g.fillStyle=ink;g.font=f;g.fillText(t,x,y,875)
 }
 line('STAR COLLEGES     /     BAKU',96,'33px Mono','#282421')
 line('If I Had…',269,'italic 110px Display','#242222')
 line('English grammar     •     Homework',398,'34px Mono','#282421')
 const lines=got('corrected')?['If you hadn’t become an English','teacher, I would never have learned','how to use the third conditional.']:['If you hadn’t become an English','teacher, I would still be trying','to understand the third conditional.']
 for(let i=0;i<lines.length;i++)line(lines[i],560+i*76,'64px Pen')
 if(got('corrected'))line('Second attempt.',788,'47px Pen','#a72b1f')
 line('Sona',926,'80px Pen','#14376c',770)
 line('P.S. 10/10 is an acceptable grade.',1080,'55px Pen')
 g.save();g.translate(731,1231);g.rotate(-.15)
 const col='#a72b1f'
 line(state.grade+'/10',20,'96px Pen',col,-93)
 g.beginPath();g.ellipse(0,-10,162,72,-.05,0,6.12);g.strokeStyle=col;g.lineWidth=5;g.stroke();g.restore()
 g.globalAlpha=.09;g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,0,1080,1440)
 const url=c.toDataURL('image/jpeg',.94)
 show('End paper','', '<img id="page" alt="The graded homework from Sona" style="display:block;width:min(100%,36vh);margin:auto;rotate:-2deg;box-shadow:2px 5px 15px #0006"><a class="act primary" id="save" download="If-I-Had-Homework.jpg">Save the page ↓</a>'+hint('You can also press and hold the picture to save it.'),[['return','Back to your ending',ending]],'dark')
 $('page').src=url;$('save').href=url
}
function piece(i){
 const drawings=[
  '<g transform="rotate(-34 51 40)" fill="#c19046" stroke="#653c18" stroke-width="1.5"><path d="M28 33h67v13h-8v8H75v-8h-6v4h-9V40H28Z"/><circle cx="25" cy="37" r="19"/><circle fill="#f3e6ce" cx="20" cy="37" r="8"/><path d="M45 36H91" stroke="#fbe6ac" stroke-width="2"/></g>',
  '<g transform="rotate(7 50 40)"><rect x="4" y="9" width="92" height="62" rx="2" fill="#2f271f"/>'+repeat(10,j=>'<rect x="'+(8+9*j)+'" y="12" width="4" height="5" fill="#eee0c4"/><rect x="'+(8+9*j)+'" y="63" width="4" height="5" fill="#eee0c4"/>')+'<path d="M9 21h38v38H9ZM53 21h38v38H53Z" fill="#4e645f"/><path d="M12 56 23 37 34 38 44 55M55 56 67 29 78 32 89 55" fill="#aca187"/></g>',
  '<g transform="rotate(-8 50 40)"><rect x="12" y="4" width="74" height="71" fill="#fffbeb" stroke="#cabcaa"/><rect x="16" y="8" width="66" height="51" fill="#938671"/><path d="M27 59 32 32h12l3 27M52 59 55 32h12l4 27" fill="#2c271f"/><circle cx="38" cy="26" r="7" fill="#2c271f"/><circle cx="61" cy="26" r="7" fill="#2c271f"/></g>',
  '<g transform="rotate(9 50 40)"><path d="M3 13h94v18q-11 8 0 16v18H3V47q11-8 0-16Z" fill="#e3b472" stroke="#b47739" stroke-width="2"/><rect x="15" y="22" width="53" height="34" fill="none" stroke="#9c6734"/><path d="M76 14v52" stroke="#9c6734" stroke-width="2" stroke-dasharray="4 4"/><text x="26" y="46" fill="#692e24" font-size="20" font-family="Mono">03</text></g>'
 ]
 return '<svg viewBox="0 0 100 80" aria-hidden="true">'+drawings[i-1]+'</svg>'
}
function confirmFile(open){
 show('Registry　 /　 Carbon copy','Authorise release',
  '<div class="briefcase"><div class="rule">CASE 47 <span>03 NOV</span></div>'+p(open?'Release the original footage.':'Seal the film. Release the log.')+'<button class="signature" id="ink" aria-label="Initial the report"><span class="signline">Draw a V here</span><canvas width="620" height="180" id="initials"></canvas></button><button class="signclear" id="clear">Clear</button></div>'+
  hint('Mark the fictional form or use the stamp below. The drawing stays on this screen and disappears when you leave.')+
  (state.file&&state.public!==open?note('Changing the filing reopens the case. Your unlocked endings will stay in the journal.'):''),[
   ['authorise','Use the office stamp',()=>submitFile(open),true],['rethink','Review the options',fileReport]
  ])
 const c=$('initials'),g=c.getContext('2d'),rect=()=>c.getBoundingClientRect()
 let prev=null
 const move=e=>{
  if(!prev)return
  const r=rect(),x=(e.clientX-r.x)/r.width*620,y=(e.clientY-r.y)/r.height*180
  g.lineWidth=5;g.lineCap='round';g.strokeStyle='#1d3862';g.beginPath();g.moveTo(prev.x??x,prev.y??y);g.lineTo(x+.1,y+.1);g.stroke();prev={x,y}
  $('authorise').firstElementChild.textContent='File with this mark'
  c.previousElementSibling.style.visibility='hidden'
 }
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);prev={};move(e)}
 c.onpointermove=move;c.onpointerup=c.onpointercancel=()=>prev=null
 bind('clear',()=>{g.clearRect(0,0,620,180);c.previousElementSibling.style.visibility='visible';$('authorise').firstElementChild.textContent='Use the office stamp'})
}

intro()
