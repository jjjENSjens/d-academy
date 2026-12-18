const {bank,topics,customerLines,storyPages,summaries}=window.academyData
delete window.academyData
const app=document.querySelector('main'),key='indefra-lock-v1',num=x=>x.toLocaleString('da-DK',{maximumFractionDigits:3})
let db={}, set=[], ix=0, score=0, miss=[], locked=false, topic=-1, warning='', choices=[]
const temporary='Fremskridt gemmes kun, mens siden er åben.'
const isRecord=v=>v && typeof v==='object' && !Array.isArray(v)
const reviewKey='indefra-review-v1'
let edits={},reviewWarning=''
try{
 const data=JSON.parse(localStorage.getItem(reviewKey)||'{}')
 if(!isRecord(data)||!Object.values(data).every(isRecord))throw Error()
 edits=data
}catch{reviewWarning='Kun midlertidigt gemt. Hent rettelser inden du lukker.'}
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const catalog=bank.map((x,index)=>({...x,index,archived:false}))
const note=x=>edits[x.code]||{}
const hidden=x=>note(x).hidden??x.archived
const active=()=>catalog.filter(x=>!hidden(x))
let profiles=['Min profil'],current=0
try{
 const p=JSON.parse(localStorage.getItem('indefra-profiles'))
 if(p?.names?.every?.(s=>typeof s==='string')&&p.names[p.current]){
  profiles=p.names;current=p.current
 }
}catch{}
const profileKey=()=>current?key+'-'+current:key
function readProfile(){
 db={};warning=''
 try{
  const saved=JSON.parse(localStorage.getItem(profileKey())??'{}')
  if(!isRecord(saved))throw Error()
  db=saved
 }catch{warning=temporary}
}
function switchProfile(i){
 try{localStorage.setItem('indefra-profiles',JSON.stringify({names:profiles,current:i}))}
 catch{window.alert('Browseren kan ikke gemme profiler.');return}
 current=i;readProfile();welcome()
}
function createProfile(name){
 name=name.trim()
 if(!name||profiles.some(n=>n.toLowerCase()===name.toLowerCase()))return window.alert('Vælg et nyt navn.')
 profiles.push(name);switchProfile(profiles.length-1)
}
function profileMenu(){
 view(header('Profiler')+'<h2>Hvem spiller?</h2><small>Dine fremskridt gemmes pr. profil i denne browser.</small>'+
 btn('Skift mit navn','identify()','plain')+profiles.map((n,i)=>btn(esc(n)+(current===i?' ✓':''),'switchProfile('+i+')')).join('')+
 '<form class="editor" onsubmit="event.preventDefault();createProfile(this.elements.nickname.value)"><input type="text" name="nickname" maxlength="24" placeholder="Navn på ny profil" required><button class="btn main">Opret profil</button></form>')
}
function suggestion(){
 const ranked=topics.map((l,i)=>{
  const seen=group(i).filter(x=>state(x).seen)
  return {i,l,weak:seen.filter(weak).length,n:seen.length}
 }).filter(r=>r.weak).sort((a,b)=>b.weak/(b.n+2)-a.weak/(a.n+2))
 const r=ranked[0]
 return r?btn('Øv nu · '+r.l+icon('go'),'start(1,'+r.i+')'):''
}
readProfile()
const count=n=>Number.isSafeInteger(n)&&n>=0?n:0
function state(x){
 const d=db[x.id]||{}
 return {errors:count(d.errors),seen:count(d.seen),weak:d.weak===true}
}
const weak=x=>state(x).weak, group=t=>active().filter(x=>x.t===t)
function shuffle(a){
 const b=[...a]
 for(let i=b.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[b[i],b[j]]=[b[j],b[i]]
 }
 return b
}
const colors=['#ec5839','#2669c9','#edae29','#219477','#a182d5','#e983a0','#3d9cb7','#6574af','#728e3d','#ab7344','#38705c','#c68e29','#864979','#3e83ac']
const paths={back:'M20 12H4M11 5l-7 7 7 7',go:'M4 12h16M13 5l7 7-7 7',close:'M5 5l14 14M19 5 5 19',stats:'M4 20v-6m8 6V4m8 16V9',retry:'M3 4v6h6M3 10a9 9 0 1 1 2 8',tick:'M4 12l5 5L20 6',chev:'M9 5l7 7-7 7'}
const icon=(name,size=21)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'
// The large sprout spans two rows and columns in the five-column sheet.
const artCells=[0,2,3,4,7,8,9,10,11,null,15,16,17,18,19,20,21,22,23,24]
function art(n,size=50,c=''){
 const cell=artCells[n]
 const zoom=n===0?'background-size:250% 250%;':''
 return '<span aria-hidden="true" class="drawing '+c+'" style="--diam:'+size+'px;'+zoom+'background-position:'+((cell%5)*25)+'% '+(Math.floor(cell/5)*25)+'%"></span>'
}
const mark=(i,size,c='')=>art(i+10,Math.max(28,size),c)
let introTimer=null
function renamePlayer(raw){
 const name=raw.trim()
 if(!name||profiles.some((n,i)=>i!==current&&name.toLowerCase()===n.toLowerCase()))return window.alert('Skriv et unikt navn.')
 profiles[current]=name
 try{localStorage.setItem('indefra-profiles',JSON.stringify({names:profiles,current}))}catch{warning=temporary}
 welcome()
}
function identify(){
 view('<div class="detail">'+art(0,164)+'<h2>Hvad hedder du?</h2><p>Dit navn og din skov gemmes i denne browser.</p></div>'+
 '<form class="editor" onsubmit="event.preventDefault();renamePlayer(this.elements.nickname.value)"><input type="text" name="nickname" autocomplete="given-name" maxlength="24" placeholder="Dit navn" aria-label="Dit navn" required><button class="btn main">Kom i gang</button></form>'+btn('Fortsæt som gæst',"renamePlayer(\'Gæst\')",'plain'))
}
// Fortællingen har sit eget ur. Den læser profilen uden at registrere svar.
const storyLength=24.5
if(window.addEventListener)window.addEventListener('hashchange',()=>{if(window.location.hash==='#intro'&&!match&&profiles[current]!=='Min profil'&&app.querySelector('.poster'))playStory()})
let story=null
const storyKey=()=>profileKey()+'-story-1'
function storySeen(){
 try{return localStorage.getItem(storyKey())==='yes'}catch{return false}
}
const clampStory=v=>Math.min(1,Math.max(0,v))
function easeStory(v){v=clampStory(v);return v*v*(3-2*v)}
function storyFrame(t){
 let i=storyPages.length-1
 while(i&&t<storyPages[i][0])i--
 return i
}
function inkTree(seed,height){
 let z=seed+87
 function rand(){z=z*16807%2147483647;return z/2147483647}
 const path=(d,c,w)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none"/>'
 const n=Math.round(height/11),k=height/150
 let out='<path fill="#cb9b55" stroke="#483f29" stroke-width="1.2" d="M-5 1 Q-2 -18 0 -'+height+' Q2 -19 5 1Z"/>'
 for(let i=0;i<5;i++)out+=path('M'+(rand()*7-3.5)+' 0 L0 '+(-height*rand()),'#614b32',.6)
 for(let j=1;j<=n;j++)for(const side of [-1,1]){
  const f=j/n,len=side*height*(.06+.29*f)*(.72+rand()*.36),y=height*(f*.8-.98)+rand()*3
  const p=u=>[len*u,y+Math.abs(len)*(.36*u*u-.22*u+.17*f*u)-Math.sin(3*u)*2]
  let stem='M'+p(0),needles=['','','']
  for(let m=1;m<=14;m++){
   const u=m/14,[x,b]=p(u)
   stem+=' L'+x+','+b
   const dy=(rand()*7+4)*(.6+k*.4)*(1-u*.4),dx=side*(2+rand()*5)
   for(let v=-1;v<=1;v+=2){
    const end=[x+dx,b+dy*v-2]
    needles[v===1?0:1]+='M'+x+','+b+' L'+end
    for(let a=1;a<4;a++){
     const px=x+dx*a/4,py=b+(end[1]-b)*a/4
     needles[Math.floor(rand()*3)]+='M'+px+','+py+' l'+side*(1+rand()*3)+','+(v*rand()*4-1)
    }
   }
  }
  out+=path(stem,'#443f26',1.6)+needles.map((d,i)=>path(d,['#164832','#407438','#87913a'][i],[1.45,1.3,.8][i])).join('')
 }
 return out
}
function storyDrawing(){
 const trees=[[33,159,78],[300,161,96],[75,172,102],[258,178,78],[112,159,61],[222,150,62],[25,210,63],[322,211,51],[97,216,44]]
 return `<svg id="storyScene" viewBox="0 0 350 248" aria-hidden="true" fill="none" stroke="#303c2b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
 <defs>
 <filter id="pencil" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency=".39" numOctaves="2" seed="3" result="grain"/><feDisplacementMap in="SourceGraphic" in2="grain" scale="1.7"/></filter>
 </defs>
 <g filter="url(#pencil)">
 <circle cx="266" cy="63" r="28" fill="#efcf72" stroke="#d7a348"/>
 <path stroke="#b09b5b" stroke-width="1" d="M266 23v-9m-29 20-7-8m-4 35-12-2m89 3 12-1m-21-26 8-7m-65 63-7 6m62-5 7 6"/>
 <path stroke="#84935a" stroke-width="1.2" d="M6 156 Q77 126 186 157 T342 142 M9 192 Q136 147 332 196 M18 216 Q101 191 201 213 T337 217"/>
 <path stroke="#b79145" stroke-width="2.1" pathLength="100" id="trail" d="M171 202 C225 180 323 212 264 224 S159 212 140 245"/>
 ${trees.map(([x,y,h],i)=>'<g transform="translate('+x+' '+y+')"><g id="fir'+i+'">'+inkTree(i,h)+'</g></g>').join('')}
 <g transform="translate(170 200)">
 <path d="M-50 4q48-8 92-1m-80 5 41-3m10 3 17-2" stroke="#b7984a"/>
 <g id="mainFir">${inkTree(10,169)}</g>
 <g id="shoot"><path fill="#a0ab47" d="M0 0Q-1-26-18-27Q-30-27-33-14Q-19-20-13-15Q-2-10 0 0Q2-38 28-40Q32-22 16-23Q5-24 0 0Z"/><path stroke="#367738" d="M0 0Q0-29 24-37M0 0Q-8-28-28-19"/></g>
 </g>
 <g id="bird"><path fill="#eed08e" d="M-3-7Q13-21 25-7L32-4L24-2Q15 16-6 10L-31 16L-19 6L-34 2L-15 0Z"/>
 <path d="M-16 5Q-4 6 10 0M16-8l1 .2" stroke-width="2.6"/>
 <path d="M7 10l-6 7m-3-7-6 6"/>
 <g id="wing"><path d="M8 0Q-7-25-37-29L-29-21L-39-21L-27-13L-33-12Q-12 5 8 0Z" fill="#9aa765"/>
 <path stroke="#395c37" d="M2-1L-30-24M-4-1L-32-18M-9-1L-27-10M1-4L-18-21"/></g></g>
 <g id="seed"><path fill="#ab6732" d="M0-6Q-10 4 0 6Q9 3 0-6Z"/><path fill="#f3d7a4" d="M0-4Q-4-24 10-19L2-3Z"/></g>
 <g id="reply"><path d="M91 46Q92 37 112 37L219 37Q246 35 242 71L239 88Q238 99 216 98L181 98L167 115L163 98L113 99Q90 99 91 79Z" fill="#fffdf5"/>
 <text id="replyText" x="166" y="81" font-size="37" text-anchor="middle" fill="#244734" stroke="none" font-family="Atlas, sans-serif">?</text></g>
 </g></svg>`
}
function drawStory(t){
 const s=story
 if(!s)return
 const page=storyFrame(t),id=n=>document.getElementById(n)
 if(page!==s.page){
  s.page=page
  id('storyText').innerHTML='<small><span class="magister">Dinesen Academy</span>　'+(page+1)+' / 5</small><h2>'+storyPages[page][1]+'</h2><p>'+storyPages[page][2]+'</p>'
  id('storyNext').textContent=page===4?'Til menuen':'Næste'
  id('storyPrev').disabled=!page
 }
 id('storyMeter').value=t
 if(s.reduced)t=([2.4,8.5,13.4,18.9,24])[page]
 const attr=(name,k,v)=>id(name).setAttribute(k,v)
 const move=(name,v)=>attr(name,'transform',v)
 const show=(name,v)=>attr(name,'opacity',clampStory(v))
 const fly=clampStory(t/3.6),drop=easeStory((t-1.6)/2)
 move('bird','translate('+(-48+424*fly)+' '+(72-26*Math.sin(fly*Math.PI))+')')
 move('wing','rotate('+(8+Math.sin(t*12)*26)+')')
 show('bird',(3.6-t)*4)
 move('seed','translate('+(t<1.6?-18+424*fly:170+Math.sin(drop*7)*12)+' '+(t<1.6?73-26*Math.sin(fly*Math.PI):47+148*drop)+') rotate('+(drop*310)+')')
 show('seed',(4-t)*3)
 show('reply',Math.min((t-4)*3,(9.3-t)*3))
 const words=t<7.2?'?':'27 °C'
 if(id('replyText').textContent!==words)id('replyText').textContent=words
 move('shoot','scale('+easeStory((t-3.3)/1.4)+')')
 show('shoot',(10.6-t)*1.5)
 const growth=easeStory((t-9.2)/3.7)
 move('mainFir','scale('+(.1+.9*growth)+')')
 show('mainFir',(t-9.2)*2)
 attr('trail','stroke-dasharray',100*easeStory((t-13.6)/3.4)+' 101')

 for(let i=0;i<9;i++){
  const g=easeStory((t-13.6-i*.61)/1.2)
  move('fir'+i,'scale('+g+')')
 }
}
function stopStory(){
 if(story?.frame!=null)cancelAnimationFrame(story.frame)
 story=null
}
function storyTick(now){
 if(!story||story.paused)return
 const s=story
 if(s.last!=null&&!document.hidden)s.time+=Math.min(.15,(now-s.last)/1000)
 s.last=now
 if(s.time>=storyLength)return finishStory()
 drawStory(s.time)
 s.frame=requestAnimationFrame(storyTick)
}
function storyPause(){
 const s=story
 if(!s)return
 s.paused=!s.paused
 document.getElementById('storyPause').textContent=s.paused?'Afspil':'Pause'
 if(s.paused)cancelAnimationFrame(s.frame)
 else{s.last=null;s.frame=requestAnimationFrame(storyTick)}
}
function storyStep(dir){
 const next=Math.max(0,story.page+dir)
 if(next===storyPages.length)return finishStory()
 story.time=storyPages[next][0];story.last=null
 drawStory(story.time)
}
function finishStory(){
 stopStory()
 if(window.location?.hash==='#intro'&&window.location.protocol.startsWith('http'))window.history.replaceState(null,'',window.location.pathname+window.location.search)
 try{localStorage.setItem(storyKey(),'yes')}catch{}
 home()
}
function playStory(){
 stopStory()
 const reduced=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 const {trees,at}=forestStats()
 story={page:-1,paused:reduced,reduced,time:0,last:null}
 view('<header>'+btn('Spring over','finishStory()','plain')+'<button id="storyPause" onclick="storyPause()" class="plain">'+(reduced?'Afspil':'Pause')+'</button></header>'+
 '<div class="tale"><div class="byline">'+art(at,48)+'<span>Hej, '+esc(profiles[current])+'<small>'+(at?stages[at]:sproutLabel)+' · '+treeCount(trees)+'</small></span></div>'+storyDrawing()+
 '<div id="storyText" aria-live="polite"></div></div><progress id="storyMeter" max="'+storyLength+'" value="0" aria-label="Intro"></progress>'+
 '<div class="row"><button id="storyPrev" class="plain" onclick="storyStep(-1)">Forrige</button><button id="storyNext" class="plain" onclick="storyStep(1)">Næste</button></div>')
 if(typeof requestAnimationFrame!=='function')return
 drawStory(0)
 if(!reduced)story.frame=requestAnimationFrame(storyTick)
}

function welcome(){
 if(profiles[current]==='Min profil')return identify()
 if(window.location?.hash==='#intro'||!storySeen())return playStory()
 const stats=forestStats()
 view('<div class="welcome"><small class="magister">Dinesen Academy</small><h2>Hej, '+esc(profiles[current])+'</h2>'+grove(stats)+'<h3>'+(stats.trees?treeCount(stats.trees):sproutLabel)+'</h3><p>Hvert rigtigt svar planter et træ i din skov.</p>'+btn('Gå til menuen '+icon('go',16),'home()','plain')+'</div>')
 if(typeof setTimeout==='function'){
  introTimer=setTimeout(()=>{
   const el=app.querySelector('.welcome')
   if(!el)return
   el.classList.add('out')
   introTimer=setTimeout(home,window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?0:450)
  },2800)
 }
}
const btn=(label,fn,c='btn',aria='')=>'<button type="button" class="'+c+'" onclick="'+fn+'" '+(aria?'aria-label="'+aria+'"':'')+'>'+label+'</button>'
const action=(label,fn,primary=true)=>btn(label+icon('go'),fn,primary?'btn main':'btn')
const header=(label,fn='home()')=>'<header>'+btn(icon('back'),' '+fn,'round','Tilbage')+'<span>'+label+'</span></header>'
function view(html,t=0){
 app.innerHTML='<section class="screen" style="--tone:'+colors[t]+'">'+html+(warning?'<small>'+warning+'</small>':'')+'</section>'
 const canvas=app.querySelector('.canopy')
 if(canvas)drawGrove(canvas)
 window.scrollTo(0,0)
 const heading=app.querySelector('.status')||app.querySelector('h1, h2')
 if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
}
let match=null,clock=null,recall=false
function stopClock(){
 if(clock!==null)clearInterval(clock)
 clock=null
}
const answerMode=mode=>mode?'Uden svarmuligheder':'Med svarmuligheder'
function questionText(x,withoutOptions){
 return withoutOptions?x.q.replace('Hvilken af disse træsorter','Hvilken træsort'):x.q
}
function duelMenu(){
 stopClock()
 match=null
 const how=recall?'Skriv et kort svar, og tryk på »Send svar«, før tiden løber ud. Når begge har spillet, vurderer I sammen de svar, der er formuleret anderledes end facit.':'Vælg et svar inden tiden løber ud. I ser først facit, når begge har spillet.'
 view(header('Duel')+'<h2>To om én skærm</h2><b>'+answerMode(recall)+'</b><p>I får de samme 25 spørgsmål i forskellig rækkefølge. Giv skærmen videre efter første tur.</p><p>'+how+'</p><small>20 sekunder pr. spørgsmål. Et rigtigt svar giver 100 point og op til 20 ekstra for fart. Forkert svar eller udløbet tid giver 0.</small>'+
 (active().length<25?'<p>Der skal være mindst 25 spørgsmål til en duel.</p>':
 `<form class="editor" onsubmit="event.preventDefault();setupDuel(this.elements.one.value,this.elements.two.value)">
 <datalist id="duelProfiles">${profiles.map(name=>'<option value="'+esc(name)+'"></option>').join('')}</datalist>
 <label>Spiller 1<input name="one" list="duelProfiles" type="text" maxlength="24" value="${esc(profiles[current])}" placeholder="Spiller 1"></label>
 <label>Spiller 2<input name="two" list="duelProfiles" type="text" maxlength="24" placeholder="Spiller 2"></label>
 <small>Brug jeres profilnavne for at plante træer i hver jeres skov. Gæster kan også spille.</small>
 <button class="btn main">Gør klar</button></form>`))
}
function setupDuel(a,b){
 const names=[a.trim()||'Spiller 1',b.trim()||'Spiller 2']
 if(names[0].toLowerCase()===names[1].toLowerCase())names[1]+=' (2)'
 const decks=topics.map((_,t)=>shuffle(group(t)))
 const cards=[]
 while(cards.length<25&&decks.some(d=>d.length)){
  for(const d of shuffle(decks))if(d.length&&cards.length<25)cards.push(d.pop())
 }
 if(cards.length<25)return duelMenu()
 match={names,cards,p:0,turn:0,results:[[],[]],points:[0,0],recall,review:[],planted:false}
 ready()
}
function ready(){
 const m=match
 m.deck=shuffle(m.cards)
 view(header('Duel · '+(m.p+1)+' af 2','exitDuel()')+'<div class="detail">'+mark(m.p,108)+'<small>'+(m.p?'Giv skærmen videre til':'Første spiller')+'</small><h2>'+esc(m.names[m.p])+'</h2><p>25 spørgsmål · 20 sekunder pr. svar</p><small>'+answerMode(m.recall)+'</small></div>'+action('Start min tur','duelAsk()'),m.p)
}
function exitDuel(){
 if(window.confirm('Afslut duellen og kassér begge spilleres point?'))home()
}
function duelAsk(){
 stopClock()
 const m=match,j=m.results[m.p].length,x=m.deck[j]
 const token=++m.turn
 m.options=m.recall?[]:shuffle(x.opts)
 const input=m.recall?
 '<form class="editor" onsubmit="event.preventDefault();duelAnswer('+token+',0,this.elements.response.value)"><input id="duelResponse" name="response" type="text" enterkeyhint="send" autocomplete="off" autocorrect="off" maxlength="220" aria-label="Dit svar" placeholder="Skriv et kort svar" required><button type="submit" class="btn main">Send svar'+icon('go')+'</button></form>':
 '<div class="stack">'+m.options.map((v,i)=>btn('<i>'+'ABCDE'[i]+'</i>'+esc(v),'duelAnswer('+token+','+i+')','choice')).join('')+'</div>'
 view('<header>'+mark(m.p)+'<b class="player">'+esc(m.names[m.p])+'</b><small>'+(j+1)+' / 25</small>'+btn(icon('close'),'exitDuel()','round','Afslut duel')+'</header>'+
 '<div class="timer"><progress max="20000" value="20000" id="timebar"></progress><b id="seconds">20 s</b></div><small>'+topics[x.t]+' · '+x.tag+'</small><h2 class="question">'+questionText(x,m.recall)+'</h2>'+input+btn('Pas','duelAnswer('+token+',-1)','plain'),x.t)
 if(m.recall)app.querySelector('#duelResponse')?.focus({preventScroll:true})
 m.deadline=performance.now()+20000
 clock=setInterval(()=>{
  if(m!==match||token!==m.turn)return
  const ms=m.deadline-performance.now()
  if(ms<=0)return duelAnswer(token,-1)
  document.querySelector('#timebar').value=ms
  document.querySelector('#seconds').textContent=Math.ceil(ms/1000)+' s'
 },100)
}
const normalizeReply=v=>v.trim().toLowerCase().replace(/\s+/g,' ').replace(/\s*%/g,'%').replace(/[.!]$/,'')
function duelAnswer(token,i,typed=''){
 const m=match
 if(!m||m.turn!==token||clock===null)return
 stopClock()
 const left=Math.max(0,m.deadline-performance.now()),r=m.results[m.p],x=m.deck[r.length]
 const v=left<=0||i<0?null:m.recall?(typed.trim()||null):(m.options[i]??null)
 const pointsIfRight=100+Math.ceil(left/1000)
 const ok=m.recall?v!==null&&normalizeReply(v)===normalizeReply(x.a):v===x.a
 const result={x,v,points:ok?pointsIfRight:0,pointsIfRight}
 r.push(result)
 if(m.recall&&v!==null&&!ok)m.review.push(result)
 if(r.length<25)return duelAsk()
 if(!m.p){m.p=1;return ready()}
 if(m.review.length){
  m.review=shuffle(m.review)
  return checkDuel(0)
 }
 duelResult()
}
function checkDuel(index){
 const m=match
 m.check=index
 const {x,v}=m.review[index]
 view(header('Vurdér sammen · '+(index+1)+' af '+m.review.length,index?'checkDuel('+(index-1)+')':'exitDuel()')+
 '<small>Svar, der matcher facit, er allerede talt med. Godkend andre formuleringer med samme betydning.</small>'+
 '<h2 class="question">'+esc(questionText(x,true))+'</h2><small>Spillerens svar</small><p class="typed duelText">'+esc(v)+'</p><small>Facit</small><p class="solution duelText">'+esc(x.a)+'</p>'+
 '<div class="grow"></div>'+btn('Godkend svar'+icon('tick'),'judgeDuel('+index+',true)','btn main')+btn('Forkert svar'+icon('close'),'judgeDuel('+index+',false)'),x.t)
}
function judgeDuel(index,correct){
 const m=match
 if(!m||m.check!==index||m.planted)return
 const answer=m.review[index]
 answer.points=correct?answer.pointsIfRight:0
 if(index+1<m.review.length)return checkDuel(index+1)
 duelResult()
}
function duelResult(){
 const m=match
 m.points=m.results.map(r=>r.reduce((sum,y)=>sum+y.points,0))
 const [a,b]=m.points
 const winner=a===b?'Uafgjort':esc(m.names[+(b>a)])+' vandt'
 const wins=m.results.map(r=>r.filter(y=>y.points).length)
 const players=m.names.map(n=>profiles.findIndex(p=>p.toLowerCase()===n.toLowerCase()))
 if(!m.planted){
  m.planted=true
  // Only award the players' own trees. Keep their solo practice history separate.
  const stored=readDuelTrees()
  duelTrees=stored||duelTrees||{}
  players.forEach((id,i)=>{if(id>=0)duelTrees[id]=count(duelTrees[id])+wins[i]})
  try{
   if(stored)localStorage.setItem(duelKey,JSON.stringify(duelTrees))
   else m.unsaved=true
  }catch{m.unsaved=true}
 }
 view(header('Resultat')+'<h2>'+winner+'</h2>'+m.names.map((name,i)=>'<div class="scoreline"><b>'+esc(name)+'</b><strong>'+m.points[i]+' point</strong><small>'+wins[i]+' af 25 rigtige'+(players[i]>=0?' · +'+treeCount(wins[i]):'')+'</small></div>').join('')+
 (m.unsaved?'<small>Træerne kunne ikke gemmes i browseren.</small>':'')+
 action('Revanche','setupDuel(...match.names)')+btn('Til forsiden','home()')+'<details><summary>Se svar og facit</summary>'+
 m.cards.map(x=>'<article><b>'+esc(questionText(x,m.recall))+'</b><div class="solution">'+esc(x.a)+'</div>'+m.results.map((r,i)=>{
  const reply=r.find(y=>y.x===x)
  return '<small class="typed">'+esc(m.names[i])+' · '+esc(reply.v??'Pas')+' · '+reply.points+' point</small>'
 }).join('')+'</article>').join('')+'</details>')
}
function modeSwitch(){
 return '<div class="modes" role="group" aria-label="Svarform i quiz og duel">'+[false,true].map(value=>'<button type="button" aria-pressed="'+(value===recall)+'" onclick="setMode('+value+')">'+answerMode(value)+'</button>').join('')+'</div>'
}
function setMode(mode){
 recall=mode
 app.querySelectorAll?.('.modes button').forEach((el,i)=>el.setAttribute('aria-pressed',String(!!i===mode)))
}
function reveal(){
 const x=set[ix],draft=document.querySelector('#draft').value.trim()
 view(title(x)+(draft?'<small>Dit svar</small><p class="typed">'+esc(draft)+'</p>':'')+'<small>Facit</small><h2 class="result">'+esc(x.a)+'</h2>'+btn('Jeg kunne det','answer(set[ix].a)','btn main')+btn('Øv igen','answer(null)'),x.t)
}
function home(){
 stopStory()
 if(introTimer!==null){clearTimeout(introTimer);introTimer=null}
 stopClock();match=null
 const n=active().filter(weak).length,stats=forestStats()
 view('<header class="mast"><div class="identity">'+art(7,31)+'Dinesen Academy</div>'+btn(icon('stats',17)+'Fremskridt','progress()','plain')+'</header>'+
 '<div class="poster">'+grove(stats)+'<h1>'+(stats.trees?treeCount(stats.trees):sproutLabel)+'</h1><p>Hvert rigtigt svar planter et træ i din skov.</p></div><div class="stack playMenu">'+
 btn('<svg class="play" width="18" height="20" viewBox="0 0 18 20" fill="currentColor"><path d="M1 1Q1 0 3 1L17 9Q18 10 17 11L3 19Q1 20 1 18Z"/></svg> Hurtig quiz <span class="count">10 spørgsmål</span>','start(0)','btn main')+
 btn('Emner'+icon('go'),'menu()')+(active().some(x=>customerLines[x.code])?btn('Kundens spørgsmål'+icon('go'),'customers()'):'') +btn('Duel · 2 spillere'+icon('go'),'duelMenu()')+modeSwitch()+
 (n?btn(icon('retry',17)+'Træn fejl ('+n+')','start(2)','plain'):'')+
 '<div class="foot">'+btn('Se intro','playStory()','plain')+btn('Lås','lockApp()','plain','Lås appen')+btn(esc(profiles[current]),'profileMenu()','plain')+'</div></div>')
}
function rows(st=false){
 return '<div>'+topics.map((l,i)=>{
 let g=group(i),n=g.filter(x=>state(x).seen&&!weak(x)).length
 if(!g.length)return ''
 const label=g.length+' spørgsmål'
 return btn(mark(i,56)+'<span style="--tone:'+colors[i]+'"><b>'+l+'</b></span><small>'+(st?n+' / '+g.length+' rigtige':label)+'</small>'+icon('chev',16),'chapter('+i+','+st+')','topic')
 }).join('')+'</div>'
}
function menu(){view(header('Emner')+'<h2>Hvad vil du øve?</h2><small>Fem spørgsmål pr. runde · '+(recall?'Uden':'Med')+' svarmuligheder</small>'+rows())}
const sproutLabel='<span class="magister">Spire</span>'
const stages=['Spire','Dit første træ','Lille douglas','Ung douglas','Kronen breder sig','Høj douglas','Fuldvoksen douglas']
const milestones=[0,1,5,12,25,55,100]
const treeCount=n=>num(n)+(n===1?' træ':' træer')
const duelKey='indefra-duel-trees-v1'
function readDuelTrees(){
 try{
  const data=JSON.parse(localStorage.getItem(duelKey)||'{}')
  if(isRecord(data))return data
 }catch{}
 return null
}
let duelTrees=readDuelTrees()
function forestStats(){
 const cards=active()
 // A later mistake increases seen and errors equally. A repeat win always adds a tree.
 const solo=catalog.reduce((sum,x)=>{
  const d=state(x)
  return sum+Math.max(0,d.seen-d.errors)
 },0)
 const duel=count(duelTrees?.[current])
 const trees=solo+duel
 const at=milestones.filter(target=>target<=trees).length-1
 const known=cards.filter(x=>state(x).seen>state(x).errors).length
 return {trees,solo,duel,at,known,total:cards.length}
}
function grove(stats){
 const {trees,at}=stats
 // Each drawing has different whitespace above and below the figure.
 const scale=at===0?42:40
 return '<span class="meadow" aria-hidden="true"><canvas class="canopy" data-trees="'+trees+'" width="900" height="360"></canvas>'+
 '<span class="sapling" style="--sprite:'+scale+'%;--baseline:'+(at===0?89:93)+'%">'+art(at,200)+'</span></span>'
}
function drawGrove(canvas){
 const trees=Number(canvas.dataset.trees)
 const c=canvas.getContext('2d')
 const ratio=Math.max(2,window.devicePixelRatio||1)
 canvas.width=Math.round(450*ratio);canvas.height=Math.round(180*ratio)
 c.scale(ratio,ratio)
 c.lineCap=c.lineJoin='round'
 let seed=8731
 const random=()=>{seed=seed*16807%2147483647;return seed/2147483647}
 function stroke(x,y,u,v,col,w){
  c.strokeStyle=col;c.lineWidth=w
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
 }
 // Pencil strokes along the ground, with a clearing around the central drawing.
 const edge=trees?10:84
 for(let i=0;i<270;i++){
  const x=edge+random()*(450-2*edge),dist=Math.abs(225-x)
  const y=164-10*(dist/220)**2+Math.sin(x*.038)*1.5+random()*5
  c.globalAlpha=.22+random()*.42
  stroke(x,y,x+random()*9-4,y-random()*(random()<.8?2:6),i%3?'#a1a353':'#967747',.55+random()*.6)
 }
 function pine({x,y,h,tint,index}){
  seed=109+index*59
  const ink=['#375845','#426246','#596b35','#50674e'][tint]
  const light=['#7b9753','#9e9d55','#a1b268','#b8a652'][tint]
  const lean=(random()-.5)*h*.09
  const shade=y/170
  c.globalAlpha=shade*.85
  stroke(x,y,x+lean,y-h,'#664328',Math.max(.5,h*.029))
  stroke(x-.4,y,x+lean,y-h*.85,'#d4a450',h*.009)
  const whorls=Math.ceil(4+h/12)
  for(let j=1;j<=whorls;j++){
   const k=j/whorls
   const base=y-h*(1-.82*k)
   for(const sign of [-1,1]){
    const len=h*(.04+k*.216)*(.6+random()*.54)
    const sx=x+lean*(1-.82*k)
    const bend=(random()*.11+.23*k-.2)*h
    const px=u=>sx+sign*len*u
    const py=u=>base+bend*u-len*.38*u*u
    const steps=Math.ceil(4+h/14)
    for(let n=0;n<steps;n++){
     const a=n/steps,b=(n+1)/steps
     stroke(px(a),py(a),px(b),py(b),ink,h*.013)
     const dy=h*(.024+random()*.04)
     const dx=sign*h*(.012+random()*.028)
     stroke(px(a),py(a),px(a)+dx,py(a)-dy,random()<.43?light:ink,h*.014)
     stroke(px(b),py(b),px(b)+dx,py(b)+dy*(.46+k),ink,h*.013)
    }
   }
  }
 }
 // Alternate sides. Distant trees grow in behind the foreground ones.
 const plots=[]
 const visible=Math.min(Math.max(0,trees-1),64)
 for(let i=0;i<visible;i++){
  const j=Math.floor(i/2),side=i%2?1:-1
  const depth=i<6?.9-i*.082:random()*.95
  const distance=86+((j*.618+.26+i%2*.134)%1)*114
  const y=114+depth*44+random()*6
  const h=(39+depth*41+random()*32)*(i<14?1:.78)
  plots.push({x:225+side*distance,y,h,tint:Math.floor(random()*4),index:i})
 }
 // Paint the deeper woods as smaller pencil silhouettes. As the woods get
 // denser, keep the latest trees in view without drawing hidden layers forever.
 const far=Math.max(0,trees-1-visible)
 for(let i=Math.max(0,far-1100);i<far;i++){
  seed=48793+7919*(i%100003)
  const side=i%2?-1:1,dist=68+random()*146
  const x=225+side*dist
  const y=114-32*Math.min(1,i/430)-19*Math.sin(dist*.037+side)+random()*21
  const h=21+random()*37
  c.globalAlpha=.16+random()*.24
  const col=i%3?'#71856b':'#9ba574'
  stroke(x,y,x,y-h,col,.8)
  for(let n=0;n<6;n++){
   const k=n/6,sy=y-h*(.9-.76*k)
   const w=h*(.035+k*.19)*(.65+.4*random())
   stroke(x-w,sy+3,x,sy-2,col,h*.057)
   stroke(x,sy-2,x+w,sy+3,col,h*.061)
  }
 }
 plots.sort((a,b)=>a.y-b.y).forEach(pine)
}
function progress(){
 const stats=forestStats(),{trees,known,total,duel}=stats
 const cards=active(),n=cards.filter(weak).length
 view(header('Fremskridt')+'<div class="forestSummary">'+grove(stats)+'<h2>'+(trees?treeCount(trees):sproutLabel)+'</h2>'+
 '<p>Hvert rigtigt svar planter et træ. Det gælder også, når du øver det samme spørgsmål igen.</p>'+
 (duel?'<small>Heraf '+treeCount(duel)+' fra dueller</small>':'')+'</div>'+
 '<div class="treestats"><div><b>'+known+'</b><small>lært i alt</small></div><div><b>'+cards.filter(x=>state(x).seen).length+'</b><small>set af '+total+'</small></div><div><b>'+n+'</b><small>til øvelse</small></div></div>'+
 (n?action('Træn fejl ('+n+')','start(2)'):'')+suggestion()+'<h3>Seneste svar i din træning</h3><small>'+cards.filter(x=>state(x).seen&&!weak(x)).length+' af '+total+' rigtige</small>'+rows(true)+(warning?'':'<small>Fremskridt gemmes i denne browser på denne adresse.</small>'))
}
function customers(){
 const pool=shuffle(active().filter(x=>customerLines[x.code])).sort((a,b)=>state(a).seen-state(b).seen)
 begin(pool.slice(0,5).map(x=>({...x,customer:true,q:customerLines[x.code]})),-1)
}
function quote(x){
 if(!x.customer)return '<small>'+x.tag+'</small><h2 class="question">'+questionText(x,recall)+'</h2>'
 const role=['D1785','D1786','D1636'].includes(x.code)?'Arkitekt':'Kunde'
 return '<div class="client"><small>'+role+' · '+x.tag+'</small><h2 class="question">»'+x.q+'«</h2></div><small>Hvad svarer du?</small>'
}
function chapter(i,st=false){
 const g=group(i),n=g.filter(weak).length
 view(header(st?'Fremskridt':'Emner',st?'progress()':'menu()')+'<div class="detail">'+mark(i,156,'bigicon')+'<h2>'+topics[i]+'</h2><p>'+summaries[i]+'</p><small>'+g.filter(x=>state(x).seen).length+' af '+g.length+' set · '+(recall?'Uden':'Med')+' svarmuligheder</small></div>'+
 action('Start runde','start(1,'+i+')')+
 (n?btn('Træn fejl ('+n+')','start(2,'+i+')','plain'):''),i)
}
// Roter emnerne i hurtig quiz. Giv plads til nye kort, selv ved mange fejl.
function selectQuestions(mode,t){
 const source=t<0?active():group(t)
 if(mode===2)return shuffle(source.filter(weak))
 const pool=shuffle(source)
 const size=t<0?10:5
 const ranking=new Map(pool.map(x=>[x,state(x)]))
 pool.sort((a,b)=>ranking.get(a).seen-ranking.get(b).seen)
 const selected=[],available=pool.filter(x=>!weak(x))
 function pick(x){if(x&&!selected.includes(x)&&selected.length<size)selected.push(x)}
 const errors=pool.filter(weak)
 for(const x of errors){if(selected.length>=(t<0?3:2))break;if(t>=0||!selected.some(y=>y.t===x.t))pick(x)}
 if(t<0){
  for(const i of shuffle(topics.map((_,i)=>i))){
   if(!selected.some(x=>x.t===i))pick(available.find(x=>x.t===i)||errors.find(x=>x.t===i))
  }
 }
 // Undgå at en forklaring giver facit til næste spørgsmål i samme lektion.
 const families=new Set(selected.map(x=>x.family).filter(Boolean))
 for(const x of available){
  if(x.family&&families.has(x.family))continue
  pick(x)
  if(x.family)families.add(x.family)
 }
 for(const x of available)pick(x)
 for(const x of errors)pick(x)
 return shuffle(selected)
}
function start(mode,t=-1){
 begin(selectQuestions(mode,t),t)
}
function begin(cards,t){
 if(!cards.length)return home()
 topic=t;set=cards;score=ix=0;miss=[]
 ask()
}
function title(x){
 const track=set.length<=10?set.map((q,j)=>'<i class="'+(j===ix?'now':j<ix?'past':'')+'" style="--tone:'+colors[q.t]+'"></i>').join(''):
 '<progress value="'+(ix+Number(locked))+'" max="'+set.length+'" aria-label="Besvaret"></progress>'
 return '<header><div class="row">'+mark(x.t,33)+topics[x.t]+'</div><small style="margin-left:auto">'+(ix+1)+' / '+set.length+'</small>'+btn(icon('close',17),'leave()','round','Afslut runden')+'</header><div class="track">'+track+'</div>'+quote(x)
}
function leave(){
 if((ix||locked)&&!window.confirm('Afslut runden? Besvarede spørgsmål tæller stadig med i dine fremskridt.'))return
 if(topic<0)home()
 else chapter(topic)
}
function ask(){
 locked=false
 const x=set[ix]
 if(recall)return view(title(x)+'<small>Svar højt eller skriv dit svar. Sammenlign selv med facit.</small><textarea rows="3" id="draft" placeholder="Dit svar (valgfrit)"></textarea>'+action('Vis facit','reveal()')+btn('Ved ikke','answer(null)','plain'),x.t)
 choices=shuffle(x.opts)
 const answers='<div class="stack">'+choices.map((l,i)=>btn('<i aria-hidden="true">'+'ABCDE'[i]+'</i>'+l,'answer(choices['+i+'])','choice')).join('')+'</div>'
 view(title(x)+'<div class="grow"></div>'+answers+btn('Ved ikke','answer(null)','plain'),x.t)
}
const format=(x,v)=>v===null?'Ved ikke':v
const feedback=(x,v)=>'<h2 class="result">'+format(x,x.a)+'</h2>'+(v===x.a?'':'<p>Dit svar · '+format(x,v)+'</p>')+(x.h===x.a||x.h===x.a+'.'?'':'<p>'+x.h+'</p>')+'<small>'+x.code+' · Kilde · '+x.src+'</small>'
const correct=(x,v)=>v===x.a
function answer(v){
 if(locked||!set[ix])return
 locked=true
 const x=set[ix],ok=correct(x,v),d=state(x)
 d.seen++;d.weak=!ok
 if(ok)score++
 else{miss.push([x,v]);d.errors++}
 db[x.id]=d
 if(!warning){
  try{localStorage.setItem(profileKey(),JSON.stringify(db))}catch{warning=temporary}
 }
 const status=ok?'Helt rigtigt':'Til repetition'
 const mastery=ok?'+1 træ':'Besvaret '+d.seen+' '+(d.seen===1?'gang':'gange')
 view(title(x)+'<div class="grow"></div><div class="status '+(ok?'good':'wrong')+'">'+icon(ok?'tick':'retry')+status+'<small>'+mastery+'</small></div>'+feedback(x,v)+action(ix===set.length-1?'Se resultat':'Næste','nextQ()'),x.t)
}
function nextQ(){
 if(!locked||ix>=set.length)return
 if(++ix<set.length)return ask()
 const review=miss.length?'<details><summary>Gennemgå fejl</summary>'+miss.map(([x,v])=>'<article><small>'+x.tag+'</small><b>'+questionText(x,recall)+'</b>'+feedback(x,v)+'</article>').join('')+'</details>':''
 const marks=set.length<=10?'<div class="summary" aria-hidden="true">'+set.map(x=>'<span style="opacity:'+(miss.some(m=>m[0]===x)?.2:1)+'">'+mark(x.t,22)+'</span>').join('')+'</div>':''
 const remaining=miss.filter(([x])=>!hidden(x)).length
 const next=set[0]?.customer?action('Nye kundespørgsmål','customers()',!miss.length):topic>=0&&!group(topic).length?action('Til emner','menu()'):topic>=0?action('Næste runde','start(1,'+topic+')',!miss.length):action('Ny hurtig quiz','start(0)',!miss.length)
 const stats=forestStats()
 const news=score?btn(art(stats.at,51)+'<span>Du har plantet '+treeCount(score)+'<small>'+treeCount(stats.trees)+' i alt</small></span>'+icon('go'),'progress()','btn growthnews'):''
 view(header('Dit resultat',topic>=0?'menu()':'home()')+'<div class="detail">'+marks+'<h2 class="score">'+score+'<span> / '+set.length+'</span></h2><p>'+(miss.length?'Rigtige svar':'Alle rigtige')+'</p>'+(topic>=0?'<small>'+topics[topic]+'</small>':'')+'</div>'+news+(remaining?action('Træn fejl ('+remaining+')','retry()'):'')+next+review,topic>=0?topic:0)
}
function retry(){begin(shuffle(miss.map(m=>m[0]).filter(x=>!hidden(x))),topic)}
welcome()
