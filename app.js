// d-academy · Quiz og fremskridt
window.academyData.storyPages=[[0,"Et lille frø","En fugl flyver over skoven ved Jels. Fra næbbet falder et lille douglasfrø."],[4,"Det første spørgsmål","Hjælp træet med at gro ved at svare rigtigt på spørgsmål om Dinesen."],[9,"Det spirer","Rigtigt! Du har plantet dit første træ."],[13.5,"Skoven vokser","Hvert rigtigt svar giver endnu et træ til din skov."],[19,"Hvad vil du prøve?","Vælg et emne, tag en hurtig quiz eller spil en duel. Du kan spille med eller uden svarmuligheder."]];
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
const founding=bank.find(x=>x.code==='H001')
// Et guidet svar giver højst ét træ pr. profil og påvirker ikke træningsstatistikken.
function answerIntro(){
 const s=story
 if(!s||s.page!==1)return
 if(!forestStats().trees){
  db.introTree=true
  if(!warning)try{localStorage.setItem(profileKey(),JSON.stringify(db))}catch{warning=temporary}
 }
 storyStep(1,true)
}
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
// Træets konturer i tegningens eget koordinatsystem.
function oldTree(){
 let n=77
 const rnd=()=>((n=n*16807%2147483647)/2147483647)
 let hair='',bark=''
 for(let i=0;i<78;i++){
  const a=1.98+3.99*rnd(),x=255+115*Math.cos(a),y=317+103*Math.sin(a)
  if(x>210&&y>326)continue
  const dx=Math.cos(a)*(.4+rnd())*37,dy=Math.sin(a)*(.6+rnd())*31
  hair+='<path d="M'+[x,y]+' l'+[dx,dy]+' l'+[dx*.6+20*rnd()-10,dy-9]+' l'+[dx*.6,dy*.4+7]+'" stroke-width="'+(2+rnd()*5)+'" opacity="'+(.32+rnd()*.65)+'"/>'
 }
 for(let i=0;i<42;i++){
  const x=168+rnd()*136,l=30+rnd()*144
  bark+='<path d="M'+[x,602+rnd()*6]+' q'+[rnd()*29-7,-l*.5,233*.13-x*.13,-l]+'" stroke="'+(i%3?'#142d24':'#9acb8b')+'" stroke-width="'+(2+rnd()*8)+'" opacity=".34"/>'
 }
 return `<g transform="translate(-250 -615)" stroke="#101f19" stroke-width="5">
 <path fill="#426d52" d="M192 248Q264 165 233 48Q254 22 277 35Q285 157 265 207Q322 135 314 47Q331 32 355 46L353 128L318 246Z"/>
 <path stroke="#20382c" stroke-width="13" d="M239 54Q272 169 214 223M271 52L264 139L245 211M332 58L328 115L291 206M347 67L342 125L310 201"/>
 <path stroke="#9cca8b" stroke-width="4" d="M251 55L256 125L231 207M276 42L270 136M320 58Q330 118 278 214M350 68L339 150"/>
 <path fill="#577f5d" d="M158 591Q200 450 140 384Q95 303 159 239L208 211L222 228L241 202L278 216L296 229L321 211Q375 220 372 297Q370 390 315 433Q295 464 313 611L237 618L201 605L181 612Z"/>
 <path fill="#234533" stroke="none" d="M177 607Q215 461 145 374L178 398L207 496L197 594L219 610L236 471L242 612L258 594L281 435L269 608L231 615Z"/>
 ${bark}
 <path d="M153 583Q201 448 122 355M176 612Q212 509 178 421M203 600L214 486L222 593M262 610L277 451M309 605Q279 387 349 397M306 466l30-23 23 10m-29-8 9-16 32 12" />
 <g id="twigHair">${hair}<path stroke-width="7" d="M165 364l-61 16-23 31M156 333l-71-47-51 28M154 250l-51-51-25 8-11-34-22 8M173 224l-43-64-7-40m9 37 25-42M338 233l26-38 7-25M365 270l27-14 15 11"/></g>
 <g fill="#89b77b"><path d="M232 45Q249 19 278 34Q273 54 241 51Z M313 47Q335 26 355 44Q346 62 321 54Z"/>
 <path stroke-width="2" d="M243 47q-1-12 25-10q4 8-18 10M323 48q8-11 24-4q-5 8-20 6"/></g>
 <g id="treeEyes" fill="#85b47b"><path d="M209 292Q202 250 242 249Q274 249 269 290Q259 327 216 303Z M282 280Q283 245 318 251Q345 260 332 292Q302 313 285 290Z"/>
 <g id="treeGaze" fill="#070e0a" stroke="none"><circle cx="238" cy="280" r="15"/><circle cx="307" cy="278" r="14"/></g></g>
 <path id="sleepEyes" d="M211 277q26 26 56 1M284 276q22 24 48-1"/>
 <g id="treeSmile"><path fill="#080d09" d="M201 324Q242 392 322 357Q301 443 219 390Q199 368 201 324Z"/>
 <path fill="#89ba7d" d="M224 359l13 6-35 52-12-11Z M239 366l12 6-26 57-16-7Z M282 370l14-4 2 62-16 2Z M302 364l12-5 6 49-13 3Z"/></g>
 <g id="treeNose"><path fill="#477455" d="M273 299Q353 289 383 392L346 398Q331 343 268 344L258 332"/>
 <path d="M266 314L308 317Q352 323 371 391M268 326L310 330L344 355" stroke-width="8" opacity=".67"/>
 <path stroke="#91be83" d="M282 304Q355 298 379 391M279 339Q332 337 348 386"/>
 <ellipse cx="363" cy="393" rx="21" ry="9" fill="#90be81" transform="rotate(-8 363 393)"/></g></g>`
}
function storyDrawing(){
 const trees=[[14,161,96],[52,153,129],[307,159,137],[268,173,104],[128,157,83],[344,171,97],[32,215,75],[309,217,58],[147,219,47]]
 const pine=h=>`<g transform="scale(${h/100})" stroke-width="1.8"><path fill="#447856" d="M0-102L-12-74L-5-77L-21-54L-10-57L-28-32L-13-36L-32-11L-3-18L-3 0H3L3-18L31-9L14-34L25-30L10-57L20-53L5-78L11-73Z"/><path d="M0 0L-1-95M-23-18L0-33L23-17M-18-39L0-53L18-38M-11-60L0-71L13-60"/><path stroke="#94bf83" d="M-23-24L-7-36M-14-45L-4-55M-6-69L0-84M4-46L15-35"/></g>`
 return `<svg id="storyScene" viewBox="0 0 350 248" aria-hidden="true" fill="none" stroke="#132e22" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
 <defs>
 <filter id="ink"><feTurbulence type="fractalNoise" baseFrequency=".35" numOctaves="2" result="fibres"/><feDisplacementMap in="SourceGraphic" in2="fibres" scale="1.45"/></filter>
 <filter id="paperGrain"><feTurbulence type="fractalNoise" baseFrequency=".68" numOctaves="3" stitchTiles="stitch"/></filter>
 </defs>
 <path fill="#89bf80" stroke="none" d="M2 5L348 2L347 244L4 246Z"/>
 <g filter="url(#ink)">
 <circle cx="277" cy="46" r="27" stroke="none" fill="#e1df9d"/>
 <path stroke="#3b734e" d="M4 151Q90 119 172 149T346 127M6 169Q89 147 200 162T346 151M4 225Q86 205 171 217T346 214"/>
 <g opacity=".43">${[10,36,61,92,122,236,255,288,319,333].map((x,i)=>'<g transform="translate('+x+' 157)">'+pine(29+(i*17)%42)+'</g>').join('')}</g>
 ${trees.map(([x,y,h],i)=>'<g transform="translate('+x+' '+y+')"><g id="fir'+i+'">'+pine(h)+'</g></g>').join('')}
 <path id="trail" stroke="#d4df9b" stroke-width="4" pathLength="100" d="M214 206C302 196 310 219 213 225Q155 230 166 243"/>
 <path stroke="#3d6947" d="M29 211l98-3-43 7 62-3M171 207l89-3-51 7 42-1M171 204l-8-10 12 7 3-15m70 15 7-11-3 11 15-6"/>
 <g transform="translate(88 209)"><g id="witness">${oldTree()}</g></g>
 <g transform="translate(209 205)"><g id="mainFir">${pine(169)}</g>
 <g id="shoot"><path fill="#b9d180" d="M-3 0Q-1-100-61-65Q-45-127-3-79Q8-124 51-122Q36-87 18-88Q3-75 3 0Z"/>
 <path d="M0-1Q-1-98-53-74M0-59Q9-102 44-117M-31-85L-42-92M18-98L23-111"/>
 <path fill="#d5aa5a" d="M29-119Q53-139 54-114Q46-123 29-119Z"/></g></g>
 <g id="bird"><path fill="#eed08e" d="M-3-7Q13-21 25-7L32-4L24-2Q15 16-6 10L-31 16L-19 6L-34 2L-15 0Z"/>
 <path d="M-16 5Q-4 6 10 0M16-8l1 .2" stroke-width="2.6"/>
 <path d="M7 10l-6 7m-3-7-6 6"/>
 <g id="wing"><path d="M8 0Q-7-25-37-29L-29-21L-39-21L-27-13L-33-12Q-12 5 8 0Z" fill="#9aa765"/>
 <path stroke="#395c37" d="M2-1L-30-24M-4-1L-32-18M-9-1L-27-10M1-4L-18-21"/></g></g>
 <g id="seed"><path fill="#ab6732" d="M0-6Q-10 4 0 6Q9 3 0-6Z"/><path fill="#f3d7a4" d="M0-4Q-4-24 10-19L2-3Z"/></g>
 </g><rect x="4" y="5" width="342" height="238" filter="url(#paperGrain)" opacity=".18" stroke="none"/></svg>`
}
function drawStory(t){
 const s=story
 if(!s)return
 const page=storyFrame(t),id=n=>document.getElementById(n)
 if(page!==s.page){
  s.page=page
  const challenge=page===1
  id('storyHello').hidden=page!==0
  if(s.hintTimer!=null)clearTimeout(s.hintTimer)
  const body=challenge?'<div class="practice"><p>'+storyPages[1][2]+'</p><h2 class="question">'+esc(founding.q)+'</h2>'+
   btn('<i aria-hidden="true">A</i>'+esc(founding.a),'answerIntro()','choice','A '+esc(founding.a))+
   '<div id="practiceHint" role="status"></div></div>':
   '<h2>'+storyPages[page][1]+'</h2><p>'+storyPages[page][2]+'</p>'
  id('storyText').innerHTML=body
  if(challenge)s.hintTimer=setTimeout(()=>{
   if(story===s&&s.page===1)id('practiceHint').textContent='Tryk på det rigtige svar for at komme videre.'
  },6000)
  id('storyScene').classList.toggle('challenge',challenge)
  id('storyNext').style.visibility=challenge?'hidden':''
  id('storyNext').textContent=page===4?(installMode()?'Gem som app':'Gå til Dinesen Academy'):'Næste'
  id('storyPrev').disabled=!page
 }
 id('storyMeter').value=page+1
 if(s.reduced||s.paused)t=([2.15,8.5,12,18.9,24])[page]
 const attr=(name,k,v)=>id(name).setAttribute(k,v)
 const move=(name,v)=>attr(name,'transform',v)
 const show=(name,v)=>attr(name,'opacity',clampStory(v))
 const u=t-storyPages[page][0],sin=Math.sin
 const fall=easeStory((t-1.6)/1.95),rise=easeStory((t-9)/1.95)
 const landing=easeStory(u/2.5),finale=page===4
 const lean=[-2+fall*8,6+6*easeStory(u/1.3),12-13*rise,-1+2*sin(u*3),-2*landing][page]
 const lookY=[-9+fall*18,9,9-12*rise,-4+4*sin(3*u),-10][page]
 const lookX=finale?10-8*landing:page===3?9*sin(u*2.7):10
 move('witness','rotate('+lean+') scale(.305)')
 move('treeGaze','translate('+lookX+' '+lookY+')')
 const shut=(u>1.3&&u<1.46)||(u>3.1&&u<3.27)
 show('treeEyes',shut?0:1);show('sleepEyes',shut?1:0)
 move('treeNose','rotate('+(3*sin(6*u)+3*sin(3*u))+' 272 319)')
 move('twigHair','rotate('+(sin(4*u)*2.3)+' 255 314)')
 move('treeSmile','translate(0 '+(3*sin(4*u))+')')
 const fly=clampStory(t/3.6),bx=-42+493*fly,by=79-35*sin(fly*Math.PI)
 const perchX=106,perchY=23
 move('bird',finale?'translate('+(390+(perchX-390)*landing)+' '+(perchY+66*(1-landing)+8*sin(landing*Math.PI))+') scale(-.71 .71)':'translate('+bx+' '+by+') scale(.85)')
 move('wing','rotate('+(finale?(8+sin(t*16)*31)*(1-easeStory((landing-.7)/.3))-36*easeStory((landing-.7)/.3):8+sin(t*16)*31)+')')
 show('bird',finale?1:(3.4-t)*5)
 move('seed','translate('+(t<1.6?bx+26:203+6*fall+sin(fall*9.425)*13)+' '+(t<1.6?by-1:44+156*fall)+') rotate('+(fall*310)+')')
 show('seed',(9.6-t)*2)
 move('shoot','rotate('+(sin(u*4)*4)+' 0 0) scale('+rise+')')
 show('shoot',(14.2-t)*1.6)
 const growth=easeStory((t-13.5)/1.65)
 move('mainFir','scale('+growth+')')
 attr('trail','stroke-dasharray',100*easeStory((t-13.6)/3.4)+' 101')
 for(let i=0;i<9;i++){
  const g=easeStory((t-13.6-i*.51)/1.05)
  move('fir'+i,'rotate('+(2.2*sin(2*t+i))+') scale('+g+')')
 }

}
function stopStory(){
 if(story?.hintTimer!=null)clearTimeout(story.hintTimer)
 if(story?.frame!=null)cancelAnimationFrame(story.frame)
 story=null
}
function storyTick(now){
 if(!story||story.paused)return
 const s=story
 if(s.last!=null&&!document.hidden)s.time+=Math.min(.15,(now-s.last)/1000)
 s.last=now
 const end=(storyPages[s.page+1]?.[0]??storyLength)-.001
 s.time=Math.min(s.time,end)
 drawStory(s.time)
 s.frame=s.time<end?requestAnimationFrame(storyTick):null
}
function storyStep(dir,answered=false){
 const s=story
 if(!s||(s.page===1&&dir>0&&!answered))return
 const next=Math.max(0,s.page+dir)
 if(next===storyPages.length)return installMode()?installGuide():finishStory()
 if(s.frame!=null)cancelAnimationFrame(s.frame)
 s.time=storyPages[next][0];s.last=null
 drawStory(s.time)
 if(!s.paused)s.frame=requestAnimationFrame(storyTick)
}
function installMode(){
 if(window.navigator?.standalone||window.matchMedia?.('(display-mode: standalone)').matches)return ''
 const ua=window.navigator?.userAgent||''
 if(/Android/i.test(ua))return 'Android'
 if(/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1))return /CriOS/.test(ua)?'Chrome':'Safari'
 return 'Safari'
}
function installGuide(browser=installMode()||'Safari'){
 stopStory()
 const android=browser==='Android'
 const share='<path d="M12 16V2m-5 5 5-5 5 5M7 10H4v12h16V10h-3"/>'
 const more='<path d="M12 5h.1M12 12h.1M12 19h.1" stroke-width="4"/>'
 const plus='<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 7v10M7 12h10"/>'
 const tick='<circle cx="12" cy="12" r="10"/><path d="m7 12 3 3 7-7"/>'
 const step=(symbol,title,detail)=>'<li><span><svg aria-hidden="true" viewBox="0 0 24 24">'+symbol+'</svg></span><div><strong>'+title+'</strong><p>'+detail+'</p></div></li>'
 const tabs=['Safari','Chrome'].map(b=>'<button aria-pressed="'+(browser===b)+'" onclick="installGuide(\''+b+'\')">'+b+'</button>').join('')
 view(`<header>${btn('Spring over','finishStory()','plain')}<small>${android?'Android · Chrome':'iPhone'}</small></header>
 <div class="installGuide">
 <div class="appTile" aria-hidden="true">${art(1,84)}</div>
 <h2 class="magister">Gem spillet som app</h2>
 ${android?'':'<div class="browserTabs">'+tabs+'</div>'}
 <ol>
 ${step(android?more:share,android?'Åbn menuen':'Tryk på Del',android?'Tryk på de tre prikker øverst til højre i Chrome.':browser==='Chrome'?'Find firkanten med pilen til højre i adresselinjen.':'Find firkanten med pilen. Tryk først på …, hvis du ikke kan se den.')}
 ${step(plus,android?'Føj til startskærm':'Føj til hjemmeskærm',android?'Vælg punktet i menuen og derefter Installér.':'Rul ned i listen og tryk på punktet med plusset. Det kan også hedde Føj til startskærm.')}
 ${step(tick,android?'Bekræft installationen':'Tryk på Tilføj',android?'Åbn spillet fra træet på startskærmen.':'Slå først <b>Åbn som webapp</b> til, hvis du ser valget. Find så træet på hjemmeskærmen.')}
 </ol>
 <small>Første gang du åbner appen, skal du måske indtaste koden igen. Spil fra ikonet hver gang, så din skov vokser samme sted.</small>
 </div>${btn('Gå til Dinesen Academy '+icon('go'),'finishStory()','btn main')}`)
}
function finishStory(){
 stopStory()
 if(profiles[current]==='Min profil')return identify()
 if(window.location?.hash==='#intro'&&window.location.protocol.startsWith('http'))window.history.replaceState(null,'',window.location.pathname+window.location.search)
 try{localStorage.setItem(storyKey(),'yes')}catch{}
 home()
}
function playStory(){
 stopStory()
 const reduced=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 story={page:-1,paused:reduced,reduced,time:0,last:null}
 view('<header>'+btn('Spring over','finishStory()','plain')+'</header>'+
 '<div class="tale"><div id="storyHello" class="byline magister">Hej '+esc(profiles[current])+'</div>'+storyDrawing()+
 '<div id="storyText" aria-live="polite"></div></div><progress id="storyMeter" max="'+storyPages.length+'" value="0" aria-label="Intro"></progress>'+
 '<div class="row"><button id="storyPrev" class="plain" onclick="storyStep(-1)">Forrige</button><button id="storyNext" class="plain" onclick="storyStep(1)">Næste</button></div>')
 if(typeof requestAnimationFrame!=='function')return
 drawStory(0)
 if(!reduced)story.frame=requestAnimationFrame(storyTick)
}

function welcome(){
 if(window.location?.search==='?guide=1'){
  window.history.replaceState(null,'',window.location.pathname)
  return installGuide()
 }
 if(profiles[current]==='Min profil')return identify()
 if(window.location?.hash==='#intro'||!storySeen())return playStory()
 const stats=forestStats()
 view('<div class="welcome"><h2 class="magister">Hej '+esc(profiles[current])+'</h2>'+grove(stats)+'<h3>'+(stats.trees?treeCount(stats.trees):sproutLabel)+'</h3><p>Hvert rigtigt svar planter et træ i din skov.</p>'+btn('Gå til Dinesen Academy '+icon('go',16),'home()','plain')+'</div>')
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
const duelSeconds=withoutOptions=>withoutOptions?30:20
function duelMenu(){
 stopClock()
 match=null
 const how=recall?'Skriv et kort svar, og tryk på »Send svar«, før tiden løber ud. Når begge har spillet, vurderer I sammen de svar, der er formuleret anderledes end facit.':'Vælg et svar inden tiden løber ud. I ser først facit, når begge har spillet.'
 view(header('Duel')+'<h2>To om én skærm</h2><b>'+answerMode(recall)+'</b><p>I får de samme 25 spørgsmål i forskellig rækkefølge. Giv skærmen videre efter første tur.</p><p>'+how+'</p><small>'+duelSeconds(recall)+' sekunder pr. spørgsmål. Et rigtigt svar giver 100 point og op til 20 ekstra for fart. Forkert svar eller udløbet tid giver 0.</small>'+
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
 view(header('Duel · '+(m.p+1)+' af 2','exitDuel()')+'<div class="detail">'+mark(m.p,108)+'<small>'+(m.p?'Giv skærmen videre til':'Første spiller')+'</small><h2>'+esc(m.names[m.p])+'</h2><p>25 spørgsmål · '+duelSeconds(m.recall)+' sekunder pr. svar</p><small>'+answerMode(m.recall)+'</small></div>'+action('Start min tur','duelAsk()'),m.p)
}
function exitPrompt(duel){
 const dialog=document.createElement('dialog')
 dialog.className='exitPrompt'
 dialog.setAttribute('aria-labelledby','exitTitle')
 dialog.setAttribute('aria-describedby','exitNote')
 const text=duel?'Begge spilleres point går tabt.':'Dine besvarede spørgsmål tæller stadig med i dine fremskridt.'
 dialog.innerHTML='<form method="dialog"><h2 class="magister" id="exitTitle">Afslut '+(duel?'duellen':'runden')+'?</h2><p id="exitNote">'+text+'</p><button class="btn" autofocus value="resume">Spil videre</button><button class="btn" value="exit">Afslut '+(duel?'duellen':'runden')+'</button></form>'
 const timed=duel&&clock!==null?match:null
 if(timed)timed.pausedAt=performance.now()
 dialog.onclose=()=>{
  dialog.remove()
  if(timed){
   timed.deadline+=performance.now()-timed.pausedAt
   delete timed.pausedAt
  }
  if(dialog.returnValue==='exit')home()
 }
 app.appendChild(dialog)
 dialog.showModal()
}
function exitDuel(){exitPrompt(true)}
function duelAsk(){
 stopClock()
 const m=match,j=m.results[m.p].length,x=m.deck[j]
 const token=++m.turn,seconds=duelSeconds(m.recall)
 m.options=m.recall?[]:shuffle(x.opts)
 const input=m.recall?
 '<form class="editor" onsubmit="event.preventDefault();duelAnswer('+token+',0,this.elements.response.value)"><input id="duelResponse" name="response" type="text" enterkeyhint="send" autocomplete="off" autocorrect="off" maxlength="220" aria-label="Dit svar" placeholder="Skriv et kort svar" required><button type="submit" class="btn main">Send svar'+icon('go')+'</button></form>':
 '<div class="stack">'+m.options.map((v,i)=>btn('<i>'+'ABCDE'[i]+'</i>'+esc(v),'duelAnswer('+token+','+i+')','choice')).join('')+'</div>'
 view('<header>'+mark(m.p)+'<b class="player">'+esc(m.names[m.p])+'</b><small>'+(j+1)+' / 25</small>'+btn(icon('close'),'exitDuel()','round','Afslut duel')+'</header>'+
 '<div class="timer"><progress max="'+seconds*1000+'" value="'+seconds*1000+'" id="timebar"></progress><b id="seconds">'+seconds+' s</b></div><small>'+topics[x.t]+' · '+x.tag+'</small><h2 class="question">'+questionText(x,m.recall)+'</h2>'+input+btn('Pas','duelAnswer('+token+',-1)','plain'),x.t)
 if(m.recall)app.querySelector('#duelResponse')?.focus({preventScroll:true})
 m.deadline=performance.now()+seconds*1000
 clock=setInterval(()=>{
  if(m!==match||token!==m.turn||m.pausedAt!=null)return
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
 const pointsIfRight=100+Math.ceil(20*left/(1000*duelSeconds(m.recall)))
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
let writtenReply=''
function reveal(){
 const x=set[ix],draft=document.querySelector('#draft').value.trim()
 writtenReply=draft
 view(title(x)+(draft?'<p class="typed">Du svarede: '+esc(draft)+'</p>':'')+'<small>Facit</small><h2 class="result">'+esc(x.a)+'</h2>'+btn('Jeg kunne det','answer(set[ix].a)','btn main')+btn('Øv igen','answer(null)'),x.t)
}
const thoughts=[
 'Hvor mange træer skal der egentlig til for at lave en skov?',
 'Hvor mange douglastræer er der mon i Schwarzwald?',
 'Hvordan smager saften fra et douglastræ?',
 'Er træerne glade for at blive til Dinesen gulve?',
 'Kan man bygge et helt hus af ét eneste træ?'
]
let thoughtIndex=0
function nextThought(){
 const thought=thoughts[thoughtIndex]
 thoughtIndex=(thoughtIndex+1)%thoughts.length
 return thought
}
function home(){
 stopStory()
 stopClock();match=null
 const stats=forestStats()
 view('<header class="mast"><div class="identity">Dinesen Academy <span class="edition">v1.0</span></div>'+btn(icon('stats',17)+'Fremskridt','progress()','plain')+'</header>'+
 '<div class="poster">'+grove(stats,true)+'<div class="forestLabel"><h1>'+(stats.trees?'Du har plantet '+treeCount(stats.trees)+'.':sproutLabel)+'</h1>'+(stats.trees?'':'<p>Hvert rigtigt svar planter et træ i din skov.</p>')+'<span class="forestQuestion">'+nextThought()+'</span></div></div><div class="stack playMenu">'+
 btn('<svg class="play" width="18" height="20" viewBox="0 0 18 20" fill="currentColor"><path d="M1 1Q1 0 3 1L17 9Q18 10 17 11L3 19Q1 20 1 18Z"/></svg> Hurtig quiz <span class="count">10 spørgsmål</span>','start(0)','btn main quick')+
 btn('Vælg emne'+icon('go'),'menu()','btn subjects')+(active().some(x=>customerLines[x.code])?btn('Kundens spørgsmål'+icon('go'),'customers()','btn clientQuiz'):'') +btn('Duel · 2 spillere'+icon('go'),'duelMenu()','btn twoPlayers')+modeSwitch()+
 '<div class="foot">'+btn('Se intro igen','playStory()','plain')+(installMode()?btn('Gem som app','installGuide()','plain guideLink'):'')+btn(esc(profiles[current]),'profileMenu()','plain')+'</div></div>')
 const bubble=app.querySelector('.forestQuestion')
 bubble?.addEventListener('animationiteration',()=>{bubble.textContent=nextThought()})
}
function rows(st=false){
 return '<div>'+topics.map((l,i)=>{
 const g=group(i),n=g.filter(x=>state(x).seen>state(x).errors).length
 if(!g.length)return ''
 return btn(mark(i,56)+'<span style="--tone:'+colors[i]+'"><b>'+l+'</b></span><small>'+n+' af '+g.length+' rigtige'+'</small>'+icon('chev',16),'chapter('+i+','+st+')','topic')
 }).join('')+'</div>'
}
function menu(){view(header('Emner')+'<h2 class="magister">Hvad vil du øve?</h2><small>Fem spørgsmål pr. runde · '+(recall?'Uden':'Med')+' svarmuligheder</small>'+rows())}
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
 const trees=solo+duel+(db.introTree===true?1:0)
 const at=milestones.filter(target=>target<=trees).length-1
 const known=cards.filter(x=>state(x).seen>state(x).errors).length
 return {trees,solo,duel,at,known,total:cards.length}
}
// Øjnenes positioner i hvert af de syv originale motiver, i lokale billedpunkter.
function forestLife(at){
 const [x,y,u,v,r]=[[625,537,690,557,20],[166,308,194,298,9],[340,328,360,336,7],[313,356,331,361,6],[308,388,320,391,4],[324,401,334,405,4],[302,393,309,399,4]][at]
 const dim=at===0?1024:512
 const eye=(a,b)=>'<circle cx="'+a+'" cy="'+b+'" r="'+r+'" fill="#fffdf5"/><ellipse cx="'+a+'" cy="'+b+'" rx="'+r*.52+'" ry="'+r*.71+'" fill="#342b1b"/>'
 return '<svg class="awakening" viewBox="0 0 '+dim+' '+dim+'">'+eye(x,y)+eye(u,v)+'</svg>'
}
function grove(stats,live=false){
 const {trees,at}=stats
 // Each drawing has different whitespace above and below the figure.
 const scale=at===0?42:40
 return '<span class="meadow" aria-hidden="true"><canvas class="canopy" data-trees="'+trees+'" width="900" height="360"></canvas>'+
 '<span class="sapling" style="--sprite:'+scale+'%;--baseline:'+(at===0?89:93)+'%">'+art(at,200)+(live?forestLife(at):'')+'</span>'+
 (live?'<svg class="visitor" viewBox="0 0 70 52" stroke="#483b25" stroke-width="2" stroke-linejoin="round"><path fill="#efd29a" d="M2 41L18 29Q30 29 43 20Q53 9 61 19L68 22L61 24Q49 46 20 36L8 45L12 39Z"/><circle cx="55" cy="20" r="1"/><g class="feathers"><path fill="#98a366" d="M40 27Q33 10 5 4L13 12L4 10Q14 31 40 27Z"/><path fill="none" stroke-width="1" d="M12 9L35 25M9 14L29 24M15 21L23 24"/></g></svg>':'')+'</span>'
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
 return '<div class="client"><h2 class="question">»'+x.q+'«</h2></div><small>Hvad svarer du?</small>'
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
 if(ix||locked||app.querySelector('#draft')?.value.trim()||writtenReply)return exitPrompt(false)
 home()
}
function ask(){
 writtenReply=''
 locked=false
 const x=set[ix]
 if(recall)return view(title(x)+'<small>Svar højt eller skriv dit svar. Sammenlign selv med facit.</small><textarea rows="3" id="draft" placeholder="Dit svar (valgfrit)"></textarea>'+action('Vis facit','reveal()')+btn('Ved ikke','answer(null)','plain'),x.t)
 choices=shuffle(x.opts)
 const answers='<div class="stack">'+choices.map((l,i)=>btn('<i aria-hidden="true">'+'ABCDE'[i]+'</i>'+l,'answer(choices['+i+'])','choice')).join('')+'</div>'
 view(title(x)+'<div class="grow"></div>'+answers+btn('Ved ikke','answer(null)','plain'),x.t)
}
const format=(x,v)=>v===null?'Ved ikke':v
const feedback=(x,v)=>'<h2 class="result">'+format(x,x.a)+'</h2>'+(v===x.a?'':'<p>Du svarede: '+esc(format(x,v))+'</p>')+(x.h===x.a||x.h===x.a+'.'?'':'<p>'+x.h+'</p>')
const correct=(x,v)=>v===x.a
function answer(v){
 if(locked||!set[ix])return
 locked=true
 const x=set[ix],ok=correct(x,v),d=state(x)
 d.seen++;d.weak=!ok
 if(ok)score++
 else{miss.push([x,writtenReply||v]);d.errors++}
 db[x.id]=d
 if(!warning){
  try{localStorage.setItem(profileKey(),JSON.stringify(db))}catch{warning=temporary}
 }
 const status=ok?'Helt rigtigt':'Til repetition'
 const mastery=ok?'+1 træ':'Besvaret '+d.seen+' '+(d.seen===1?'gang':'gange')
 view(title(x)+'<div class="grow"></div><div class="status '+(ok?'good':'wrong')+'">'+icon(ok?'tick':'retry')+status+'<small>'+mastery+'</small></div>'+feedback(x,ok?v:writtenReply||v)+action(ix===set.length-1?'Se resultat':'Næste','nextQ()'),x.t)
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
