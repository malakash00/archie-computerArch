function validateBackup(o){
 const assert=value=>{if(!value)throw Error('Invalid backup')}
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)
 const integer=(x,m=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=0&&x<=m
 const date=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x)&&Number.isFinite(Date.parse(x))
 const unit=x=>typeof x==='string'&&/^[LP](10|[1-9])$/.test(x)
 const qid=x=>/^\d+$/.test(x)&&integer(+x,bank.length-1)
 const each=(a,check)=>{assert(obj(a));for(let [k,v] of Object.entries(a))assert(check(k,v))}
 const text=x=>typeof x==='string'&&x.length<10000
 assert(obj(o)&&date(o.date)&&text(o.name)&&o.name.length<=50&&[0,1].includes(o.ar)&&integer(o.xp)&&Number.isFinite(o.hours)&&o.hours>=1&&o.hours<=24)
 assert(Array.isArray(o.recent)&&o.recent.every(unit))
 each(o.hist,(k,v)=>qid(k)&&obj(v)&&v.i===bank[k].i&&typeof v.ok==='boolean'&&integer(v.attempts)&&date(v.date)&&text(v.v)&&(v.wrong==null||text(v.wrong)))
 each(o.done,(k,v)=>unit(k)&&typeof v==='boolean')
 each(o.days,(k,v)=>date(k)&&obj(v)&&integer(v.n)&&integer(v.seconds))
 each(o.reading||{},(k,v)=>unit(k)&&integer(v,pageCounts[k])&&v>0)
 each(o.paid,(k,v)=>/^[\w-]+$/.test(k)&&v===1)
 each(o.stars,(k,v)=>/^[fq]\d+$/.test(k)&&typeof v==='boolean')
 each(o.hard,(k,v)=>integer(+k,9)&&typeof v==='boolean')
 each(o.due,(k,v)=>qid(k)&&date(v))
 each(o.issues,(k,v)=>qid(k)&&text(v))
 if(o.last)assert(typeof o.last==='string'&&/^[23]\/\d\/[012](\/\d+)?$/.test(o.last))
 for(let k of ['best','combo','recordCombo','opened','stop'])if(o[k]!=null)assert(integer(o[k]))
 if(o.exam){
 let e=o.exam
 assert(Array.isArray(e.a)&&e.a.length&&e.a.every(j=>integer(j,bank.length-1))&&integer(e.index,e.a.length-1)&&integer(e.end))
 each(e.flags,(k,v)=>qid(k)&&typeof v==='boolean')
 each(e.answers,(k,v)=>qid(k)&&text(v))
 if(e.finished)assert(integer(e.total,e.a.length))
 }
 return o
}
async function importStudy(el){
 try{
 const file=el.files[0];if(!file||file.size>5000000)throw Error()
 let o=validateBackup(JSON.parse(await file.text()))
 if(confirm(t('Replace local progress?','استبدال التقدم الحالي؟'))){
 s=o;save();location.reload()
 }
 }catch{alert(t('Invalid backup. Progress was kept.','الملف غير صالح. تقدمك لسه محفوظ.'))}
}
function unlock(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 let badge=document.createElement('div');badge.className='toast';badge.textContent='◆ '+ranks[level()]+' · '+s.xp+' XP';badge.setAttribute('role','status')
 document.body.append(badge);setTimeout(()=>badge.remove(),2200)
}
function keepState(){
 let values=[...document.querySelectorAll('main input[id],main textarea[id],main select[id]')].filter(x=>x.type!=='file').map(x=>[x.id,x.value])
 s.ar=1-s.ar;save()
 let keep=kind,at=frame
 render()
 if(page===4)setupBench(keep)
 for(let [key,value] of values){let x=document.getElementById(key);if(x)x.value=value}
 if(page===4){computeBench();paint(at)}
}
function formatInputs(){
 let names=['Menu','Theme','Previous','Next','Bookmark','Reset','Report','Pause','Flag']
 for(let x of document.querySelectorAll('button')){
 let text=x.textContent.trim(),index=['☰',s.light?'☾':'☀','◀','▶|',s.stars?'☆':'★','⏮','⚑','Ⅱ','⚐'].indexOf(text)
 if(text==='★')index=4
 if(index!==-1)x.setAttribute('aria-label',t(names[index],['القائمة','المظهر','السابق','التالي','حفظ','إعادة','إبلاغ','إيقاف','علامة'][index]))
 }
}
function practiceSeries(){
 let list=bank.filter(q=>q.type==='Case'&&q.d>=4)
 return btn(t('Mixed challenge','تحدي متنوع'),'startQuiz('+JSON.stringify(list.map(q=>q.id))+',10,15)')
}
if(location.protocol.startsWith('http')&&'serviceWorker' in navigator)navigator.serviceWorker.register('./worker.js').catch(()=>{})

