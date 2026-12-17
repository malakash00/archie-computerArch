import fs from 'node:fs'
const {ENDPOINT,SITE,CODE}=process.env
const target=new URL(ENDPOINT)
if(target.protocol!=='https:'||!/^archie-private-tutor[.][a-z0-9-]+[.]workers[.]dev$/.test(target.hostname))throw Error('Check Worker domain')
const url=target.origin+'/api/tutor'
const origin=new URL(SITE).origin
for(let i=0;i<4;i++){
 const res=await fetch(url,{method:'POST',headers:{Origin:origin,Authorization:'Bearer '+CODE,'Content-Type':'application/json'},body:JSON.stringify({q:'Expand CPU in three words.',ar:false,context:''}),signal:AbortSignal.timeout(30000),redirect:'error'}).catch(()=>null)
 if(res?.ok&&res.headers.get('access-control-allow-origin')===origin&&(await res.json()).answer?.trim())break
 if(i===3||res?.status===429)throw Error('Tutor check failed: '+(res?.status||'network'))
 await new Promise(r=>setTimeout(r,8000))
}
const path='public/tools.js'
fs.writeFileSync(path,'window.ARCHIE_ENDPOINT='+JSON.stringify(url)+';\n'+fs.readFileSync(path,'utf8'))
console.log('Tutor replied. Publishing Pages.')
