'use strict'
// Only the non-exportable decryption key is stored, never the entered password.
function savedKey(action,value){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open('academy-access',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('keys')
  request.onerror=request.onblocked=()=>reject(Error())
  request.onsuccess=()=>{
   const db=request.result
   const tx=db.transaction('keys',action==='get'?'readonly':'readwrite')
   const keys=tx.objectStore('keys')
   const result=action==='put'?keys.put(value,'quiz'):keys[action]('quiz')
   tx.oncomplete=()=>resolve(result.result)
   tx.onabort=()=>reject(tx.error)
   db.close()
  }
 })
}
function lockApp(){
 document.querySelector('main').replaceChildren()
 if(!window.indexedDB)return location.reload()
 savedKey('delete').finally(()=>location.reload())
}
;(()=>{
 const form=document.querySelector('#unlock'),field=document.querySelector('#pass')
 const button=form.querySelector('button'),issue=document.querySelector('#issue')
 const version=document.currentScript.src.split('?')[1]
 if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{})
 async function derive(code,bytes){
  const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(code.trim()),'PBKDF2',false,['deriveKey'])
  return crypto.subtle.deriveKey({name:'PBKDF2',salt:bytes.slice(0,16),iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['decrypt'])
 }
 async function unlock(remembered){
  if(button.disabled)return
  button.disabled=true
  issue.textContent='Låser op …'
  let bytes
  try{
   const response=await fetch('./data.bin?'+version)
   if(!response.ok)throw Error()
   bytes=new Uint8Array(await response.arrayBuffer())
   const key=remembered||await derive(field.value,bytes)
   field.value=''
   const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(16,28)},key,bytes.slice(28))
   const data=JSON.parse(new TextDecoder().decode(raw))
   if(!data.customerLines || !data.storyPages)throw Error()
   if(!remembered)await savedKey('put',key).catch(()=>{})
   window.academyData=data
   const script=document.createElement('script')
   script.src='./app.js?'+version
   script.onerror=()=>{delete window.academyData;issue.textContent='Åbn siden igen med internet.';button.disabled=false}
   document.head.appendChild(script)
  }catch{
   field.value=''
   issue.textContent=!bytes?'Åbn siden med internet første gang.':remembered?'Indtast koden igen.':'Kontrollér koden og prøv igen.'
   button.disabled=false
   if(!remembered)field.focus()
  }
 }
 form.onsubmit=e=>{e.preventDefault();return unlock()}
 if(window.indexedDB){
  const screen=form.closest('section')
  screen.style.visibility='hidden'
  Promise.race([savedKey('get'),new Promise(resolve=>setTimeout(resolve,1500))])
   .then(key=>key&&unlock(key)).catch(()=>{}).finally(()=>screen.style.visibility='')
 }
})()
