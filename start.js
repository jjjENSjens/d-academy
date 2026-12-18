// d-academy · Adgang og offlinebrug
'use strict'
function lockApp(){
 document.querySelector('main').replaceChildren()
 location.reload()
}
;(()=>{
 const form=document.querySelector('#unlock'),field=document.querySelector('#pass')
 const button=form.querySelector('button'),issue=document.querySelector('#issue')
 const offline=document.querySelector('[data-offline]')
 const version=document.currentScript.src.split('?')[1]
 if('serviceWorker' in navigator){
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
   .then(()=>navigator.serviceWorker.ready)
   .then(()=>offline.textContent='Klar til offlinebrug')
   .catch(()=>offline.textContent='Offlinebrug er ikke klar.')
 }else offline.textContent=''
 window.addEventListener('pageshow',event=>{if(event.persisted)lockApp()})
 async function openBank(code,binary){
  const bytes=new Uint8Array(binary)
  const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(code.trim()),'PBKDF2',false,['deriveKey'])
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:bytes.slice(0,16),iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['decrypt'])
  const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(16,28)},key,bytes.slice(28))
  return JSON.parse(new TextDecoder().decode(raw))
 }
 form.onsubmit=async e=>{
  e.preventDefault()
  if(button.disabled)return
  button.disabled=true
  issue.textContent='Låser op …'
  let bytes
  try{
   const response=await fetch('./data.bin?'+version)
   if(!response.ok)throw Error()
   bytes=await response.arrayBuffer()
   const data=await openBank(field.value,bytes)
   field.value=''
   if(!data.customerLines || !data.storyPages){
    issue.textContent='Der er en opdatering. Genindlæs siden.'
    button.disabled=false
    return
   }
   window.academyData=data
   const script=document.createElement('script')
   script.src='./app.js?'+version
   script.onerror=()=>{delete window.academyData;issue.textContent='Åbn siden igen med internet.';button.disabled=false}
   document.head.appendChild(script)
  }catch{
   field.value=''
   issue.textContent=bytes?'Kontrollér koden og prøv igen.':'Åbn siden med internet første gang.'
   button.disabled=false
   field.focus()
  }
 }
})()
