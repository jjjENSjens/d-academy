const mainScreen=document.querySelector('main')
let offlineText='Forbereder offlinebrug …'
function statusText(text){
 offlineText=text
 document.querySelectorAll('[data-offline]').forEach(el=>el.textContent=text)
}
if('serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>statusText('Klar til offlinebrug')).catch(()=>statusText('Offlinebrug er ikke klar.'))
}else statusText('Offlinebrug kræver HTTPS og en browser med offlineunderstøttelse.')
async function openBank(code,binary){
 const bytes=new Uint8Array(binary)
 const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(code.trim()),'PBKDF2',false,['deriveKey'])
 const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:bytes.slice(0,16),iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['decrypt'])
 const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(16,28)},key,bytes.slice(28))
 return JSON.parse(new TextDecoder().decode(raw))
}
function lockApp(){
 mainScreen.replaceChildren()
 location.reload()
}
function welcome(){
 mainScreen.innerHTML=`<section class="screen"><div class="poster"><img width="112" height="112" style="border-radius:26px" src="./icon180.png" alt=""><h1>Indefra</h1></div>
 <form class="stack" id="unlock"><input type="text" name="username" autocomplete="username" value="Indefra" hidden>
 <label for="pass">Adgangskode</label>
 <input id="pass" type="password" name="password" required autocapitalize="off" autocomplete="current-password" spellcheck="false" style="padding:16px;background:var(--faint);border-radius:16px;cursor:text;width:100%">
 <button class="btn main" type="submit">Lås op <span>→</span></button>
 <small id="issue" role="alert"></small><small class="center" data-offline>${offlineText}</small></form></section>`
 const form=document.querySelector('#unlock'),issue=document.querySelector('#issue')
 form.onsubmit=async e=>{
  e.preventDefault()
  const button=form.querySelector('button'),input=form.querySelector('#pass')
  if(button.disabled)return
  button.disabled=true;issue.textContent='Låser op …'
  let bytes
  try{
   const response=await fetch('./data.bin')
   if(!response.ok)throw Error()
   bytes=await response.arrayBuffer()
   const data=await openBank(input.value,bytes)
   window.topics=data.topics
   window.bank=data.bank
   input.value=''
   const script=document.createElement('script')
   script.src='./app.js'
   script.onerror=()=>{issue.textContent='Åbn siden igen med internet.';button.disabled=false}
   document.head.appendChild(script)
  }catch{
   issue.textContent=bytes?'Kontrollér koden og prøv igen.':'Åbn siden med internet første gang.'
   button.disabled=false
  }
 }
}
welcome()
