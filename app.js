const app=document.querySelector('main'),key='indefra-lock-v1',num=x=>x.toLocaleString('da-DK',{maximumFractionDigits:3})
let db={}, set=[], ix=0, score=0, miss=[], locked=false, topic=-1, warning='', choices=[]
const temporary='Fremskridt gemmes kun, mens siden er åben.'
const isRecord=v=>v && typeof v==='object' && !Array.isArray(v)
try{
 const saved=JSON.parse(localStorage.getItem(key)??'{}')
 if(!isRecord(saved))throw Error()
 db=saved
}catch{warning=temporary}
const count=n=>Number.isSafeInteger(n)&&n>=0?n:0
function state(x){
 const d=db[x.id]||{}
 return {wins:Math.min(count(d.wins),3),errors:count(d.errors),seen:count(d.seen),weak:d.weak===true}
}
const weak=x=>state(x).weak, group=t=>bank.filter(x=>x.t===t)
function shuffle(a){
 const b=[...a]
 for(let i=b.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[b[i],b[j]]=[b[j],b[i]]
 }
 return b
}
const level=t=>Math.floor(9*group(t).reduce((s,x)=>s+state(x).wins,0)/(3*group(t).length))+1
const colors=['#ec5839','#2669c9','#edae29','#219477','#a182d5','#e983a0','#3d9cb7','#6574af','#728e3d','#ab7344','#38705c']
const shapes=[
 '<circle cx="12" cy="12" r="10.6"/>',
 '<rect x="2" y="2" width="20" height="20" rx="3"/>',
 '<path d="M12 1 24 22H0Z"/>',
 '<path d="M2 12A10 10 0 0 1 12 2H22V12A10 10 0 0 1 12 22H2Z"/>',
 '<path d="M12 0 24 12 12 24 0 12Z"/>',
 '<path d="M8 1H16V8H23V16H16V23H8V16H1V8H8Z"/>',
 '<path d="M1 20V12A11 11 0 0 1 23 12V20Z"/>',
 '<path d="M1 4h22v4H1zm0 6h22v4H1zm0 6h22v4H1z"/>',
 '<path d="M12 1C9 6 3 12 3 15a9 9 0 0 0 18 0C21 12 15 6 12 1Z"/>',
 '<path d="M1 2h22v16H10l-7 5v-5H1Z"/>',
 '<path d="M12 0l10 4v7q0 8-10 13Q2 19 2 11V4Z"/>']
const paths={back:'M20 12H4M11 5l-7 7 7 7',go:'M4 12h16M13 5l7 7-7 7',close:'M5 5l14 14M19 5 5 19',stats:'M4 20v-6m8 6V4m8 16V9',retry:'M3 4v6h6M3 10a9 9 0 1 1 2 8',tick:'M4 12l5 5L20 6',chev:'M9 5l7 7-7 7'}
const icon=(name,size=21)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'
const mark=(i,size=26,c='')=>'<svg aria-hidden="true" class="'+c+'" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="'+colors[i]+'">'+shapes[i]+'</svg>'
const btn=(label,fn,c='btn',aria='')=>'<button type="button" class="'+c+'" onclick="'+fn+'" '+(aria?'aria-label="'+aria+'"':'')+'>'+label+'</button>'
const action=(label,fn,primary=true)=>btn(label+icon('go'),fn,primary?'btn main':'btn')
const header=(label,fn='home()')=>'<header>'+btn(icon('back'),' '+fn,'round','Tilbage')+'<span>'+label+'</span></header>'
function view(html,t=0){
 app.innerHTML='<section class="screen" style="--tone:'+colors[t]+'">'+html+(warning?'<small>'+warning+'</small>':'')+'</section>'
 window.scrollTo(0,0)
 const heading=app.querySelector('.status')||app.querySelector('h1, h2')
 if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
}
// Each ring traces a different growth year around an offset centre.
function rings(){
 let svg='<svg class="art" viewBox="0 0 340 260" aria-hidden="true">'
 for(let i=0;i<7;i++){
  const r=120-i*17, pts=[]
  for(let k=0;k<160;k++){
   let a=k*Math.PI/80,rad=r*(1+.048*Math.sin(3*a+i*.14)+.024*Math.sin(5*a+.6)+.012*Math.cos(8*a+i*.4))
   pts.push([(169+i*1.6+1.19*rad*Math.cos(a)).toFixed(1),(132-i*.7+.944*rad*Math.sin(a)).toFixed(1)])
  }
  let [x,y]=pts[[138,60,106,13,78,125,32][i]]
  svg+='<g style="animation-delay:'+i*36+'ms"><path d="M'+pts.join('L')+'Z" fill="none" stroke="'+colors[i]+'" stroke-width="9"/><circle cx="'+x+'" cy="'+y+'" r="7.5" stroke="'+colors[i]+'" stroke-width="4" fill="'+(level(i)>1?'#212421':'#f8f6ef')+'"/></g>'
 }
 return svg+'</svg>'
}
function home(){
 let n=bank.filter(weak).length
 view('<header><div class="identity">'+mark(0,17)+btn('Lås','lockApp()','plain','Lås appen')+'</div>'+btn(icon('stats',18)+'Fremskridt','progress()','plain')+'</header>'+
 '<div class="poster">'+rings()+'<h1>Indefra</h1></div><div class="stack">'+
 btn('<svg class="play" width="18" height="20" viewBox="0 0 18 20" fill="currentColor"><path d="M1 1Q1 0 3 1L17 9Q18 10 17 11L3 19Q1 20 1 18Z"/></svg> Hurtig quiz <span class="count">10 spørgsmål</span>','start(0)','btn main')+
 btn('Læringsforløb'+icon('go'),'menu()')+'<small class="center" data-offline>'+offlineText+'</small>'+'</div>'+(n?btn(icon('retry',17)+'Træn fejl ('+n+')','start(2)','plain'):''))
}
function rows(st=false){
 return '<div>'+topics.map((l,i)=>{
 let g=group(i),n=g.filter(x=>state(x).wins===3).length
 let dots='<div class="dots">'+Array.from({length:10},(_,k)=>'<i class="'+(k<level(i)?'done':'')+'"></i>').join('')+'</div>'
 return btn(mark(i,30)+'<span style="--tone:'+colors[i]+'"><b>'+l+'</b>'+dots+'</span><small>'+(st?n+' / '+g.length:'Niveau '+level(i))+'</small>'+icon('chev',16),'chapter('+i+','+st+')','topic')
 }).join('')+'</div>'
}
function menu(){view(header('Læringsforløb')+'<h2>Emner</h2><small>Fem spørgsmål pr. lektion</small>'+rows())}
function progress(){
 let n=bank.filter(weak).length
 view(header('Fremskridt')+'<h2>'+bank.filter(x=>state(x).wins===3).length+' af '+bank.length+' mestret</h2><small>Tre trin giver mestring. Rigtigt giver ét trin. Forkert eller »Ved ikke« koster ét trin, hvis du har et.</small>'+(n?action('Træn fejl ('+n+')','start(2)'):'')+rows(true)+(warning?'':'<small>Fremskridt gemmes i denne browser på denne adresse.</small>'))
}
function chapter(i,st=false){
 let g=group(i),n=g.filter(weak).length
 view(header('Niveau '+level(i),st?'progress()':'menu()')+'<div class="detail">'+mark(i,140,'bigicon')+'<h2>'+topics[i]+'</h2><p>'+['Produktion og levering i kalenderår samt årsresultater for FY24–FY26.','Dækningsbidrag, regnskab og eksempler på indtjening.','Solgte m² og fordelingen mellem produkter i FY26.','Fra skov og udvælgelse til knaster, fugt og bevægelse.','Dimensioner, sorteringer, HeartOak og opbygningen af Layers.','Modelberegninger med FY26-mix, råvarer og bidrag pr. m².','Danske listepriser fra juli 2026 og prisforskelle mellem løsninger.','Forberedelse, lægning, gulvvarme, mønstre, vægge og lofter.','Slibning, behandling, rengøring og udbedring af skader.','Modtagelse, levering, service og kundedialog.','FSC, PEFC, miljøvaredeklarationer og indeklima.'][i]+'</p><small>'+g.filter(x=>state(x).seen).length+' af '+g.length+' set · '+g.filter(x=>state(x).wins===3).length+' mestret</small></div>'+action('Start lektion','start(1,'+i+')')+(n?btn('Træn fejl ('+n+')','start(2,'+i+')','plain'):''),i)
}
// Roter emnerne i hurtig quiz. Giv plads til nye kort, selv ved mange fejl.
function selectQuestions(mode,t){
 const pool=shuffle(t<0?bank:group(t))
 if(mode===2)return pool.filter(weak)
 const size=t<0?10:5
 const ranking=new Map(pool.map(x=>[x,state(x)]))
 pool.sort((a,b)=>ranking.get(a).wins-ranking.get(b).wins||ranking.get(a).seen-ranking.get(b).seen)
 const selected=[],available=pool.filter(x=>!weak(x))
 function pick(x){if(x&&!selected.includes(x)&&selected.length<size)selected.push(x)}
 const errors=pool.filter(weak)
 for(const x of errors.slice(0,t<0?3:2))pick(x)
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
 return '<header><div class="row">'+mark(x.t,21)+topics[x.t]+'</div><small style="margin-left:auto">'+(ix+1)+' / '+set.length+'</small>'+btn(icon('close',17),'leave()','round','Afslut runden')+'</header><div class="track">'+track+'</div><small>'+x.tag+'</small><h2 class="question">'+x.q+'</h2>'
}
function leave(){
 if((ix||locked)&&!window.confirm('Afslut runden? Besvarede spørgsmål tæller stadig med i dine fremskridt.'))return
 if(topic<0)home()
 else chapter(topic)
}
function ask(){
 locked=false
 const x=set[ix]
 choices=x.opts?shuffle(x.opts):[]
 if(x.card){
  view(title(x)+'<div class="grow"></div><small>Svar med egne ord, og sammenlign med facit.</small>'+action('Vis svar','reveal()')+btn('Ved ikke','answer(null)','plain'),x.t)
  return
 }
 const answers=x.opts?'<div class="stack">'+choices.map((l,i)=>btn('<i aria-hidden="true">'+'ABCDE'[i]+'</i>'+l,'answer(choices['+i+'])','choice')).join('')+'</div>':
 '<form class="stack" onsubmit="submitNum(event)"><div class="field">'+(x.a<0||x.q.toLowerCase().includes('fortegn')?btn('±','flip(event)','round','Skift fortegn'):'')+'<input autocomplete="off" aria-label="Dit svar i '+x.unit+'" aria-describedby="hint msg" inputmode="decimal" enterkeyhint="done" placeholder="Dit tal" maxlength="24" required><span>'+x.unit+'</span></div><small id="hint">'+(x.tol?'Inden for ±'+Math.round(x.tol*100)+' % af facit':'Præcist svar')+' · Brug komma til decimaler</small><small id="msg" role="alert"></small><button type="submit" class="btn main">Svar'+icon('go')+'</button></form>'
 view(title(x)+'<div class="grow"></div>'+answers+btn('Ved ikke','answer(null)','plain'),x.t)
}
function reveal(){
 const x=set[ix]
 if(locked||!x?.card)return
 view(title(x)+'<div class="grow"></div><small>Facit</small><h2 class="result">'+x.a+'</h2><div class="stack">'+btn('Jeg kunne det','answer(set[ix].a)','btn main')+btn('Øv igen','answer(null)')+'</div>',x.t)
}
function flip(e){
 e.preventDefault()
 const f=document.querySelector('input')
 f.value=/^[-−]/.test(f.value)?f.value.slice(1):'-'+f.value.replace(/^\+/,'')
 f.focus()
}
function parseNum(raw,unit){
 let s=raw.trim().replace('−','-')
 // Dansk tusindtalsgruppering med mellemrum eller punktum. Milliontal kan have tre decimaler.
 if(/^[+-]?\d{1,3}([ \u00a0\u202f]\d{3})+([,.]\d+)?$/.test(s))s=s.replace(/\s/g,'')
 if(unit!=='mio. kr.'&&/^[+-]?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s))s=s.replaceAll('.','')
 if(!/^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(s))return NaN
 const n=Number(s.replace(',','.'))
 return Math.abs(n)<=Number.MAX_SAFE_INTEGER?n:NaN
}
function submitNum(e){
 e.preventDefault()
 if(locked)return
 const n=parseNum(document.querySelector('input').value,set[ix].unit)
 if(!Number.isFinite(n)){
  document.querySelector('#msg').textContent='Tjek tallet. Skriv fx 12,5 eller 1250.'
  return
 }
 answer(n)
}
const format=(x,v)=>v===null?'Ved ikke':(x.card||x.opts)?v:(v===x.a?num(v):v.toLocaleString('da-DK',{maximumFractionDigits:15}))+' '+x.unit
const feedback=(x,v)=>'<h2 class="result">'+format(x,x.a)+'</h2>'+(v===x.a||x.card?'':'<p>Dit svar · '+format(x,v)+'</p>')+(x.h===x.a?'':'<p>'+x.h+'</p>')+'<small>'+x.code+' · Kilde · '+x.src+'</small>'
const correct=(x,v)=>x.card||x.opts?v===x.a:Number.isFinite(v)&&(x.tol?Math.abs(v-x.a)<=Math.abs(x.a)*x.tol+1e-8:v===x.a)
function answer(v){
 if(locked||!set[ix])return
 locked=true
 const x=set[ix],ok=correct(x,v),d=state(x)
 d.seen++;d.weak=!ok
 d.wins=Math.max(0,Math.min(3,d.wins+(ok?1:-1)))
 if(ok)score++
 else{miss.push([x,v]);d.errors++}
 db[x.id]=d
 if(!warning){
  try{localStorage.setItem(key,JSON.stringify(db))}catch{warning=temporary}
 }
 const status=ok?(v===x.a?'Helt rigtigt':'Tæt nok'):'Til repetition'
 const mastery=d.wins===3?'Mestret':d.wins+' af 3 trin'
 view(title(x)+'<div class="grow"></div><div class="status '+(ok?'good':'wrong')+'">'+icon(ok?'tick':'retry')+status+'<small>'+mastery+'</small></div>'+feedback(x,v)+action(ix===set.length-1?'Se resultat':'Næste','nextQ()'),x.t)
}
function nextQ(){
 if(!locked||ix>=set.length)return
 if(++ix<set.length)return ask()
 const review=miss.length?'<details><summary>Gennemgå fejl</summary>'+miss.map(([x,v])=>'<article><small>'+x.tag+'</small><b>'+x.q+'</b>'+feedback(x,v)+'</article>').join('')+'</details>':''
 const marks=set.length<=10?'<div class="summary" aria-hidden="true">'+set.map(x=>'<span style="opacity:'+(miss.some(m=>m[0]===x)?.2:1)+'">'+mark(x.t,22)+'</span>').join('')+'</div>':''
 const next=topic>=0?action('Næste lektion','start(1,'+topic+')',!miss.length):action('Ny hurtig quiz','start(0)',!miss.length)
 view(header('Dit resultat',topic>=0?'menu()':'home()')+'<div class="detail">'+marks+'<h2 class="score">'+score+'<span> / '+set.length+'</span></h2><p>'+(miss.length?'Rigtige svar':'Alle rigtige')+'</p>'+(topic>=0?'<small>'+topics[topic]+' · Niveau '+level(topic)+'</small>':'')+'</div>'+(miss.length?action('Træn fejl ('+miss.length+')','retry()'):'')+next+review,topic>=0?topic:0)
}
function retry(){begin(shuffle(miss.map(m=>m[0])),topic)}
home()
