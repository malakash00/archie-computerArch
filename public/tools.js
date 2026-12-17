let searchText='',category='notes',layout=false,libUnit=0,libFormat='',openFolder=''
function rememberFile(j){
 s.opened=j;s.fileHistory=[j,...(s.fileHistory||[]).filter(x=>x!==j)].slice(0,8);save()
}
function downloadPair(j){
 const f=files[j],word=encodeURI(url(j)),pdf=word.replace(/\.docx$/i,'.pdf')
 const fileLink=(path,ext)=>'<a class="downloadChip" href="'+path+'?v=17" download="'+esc(f.name.replace(/\.docx$/i,'.'+ext))+'" onclick="rememberFile('+j+')" aria-label="'+esc(f.name)+' '+ext+'">'+(ext==='pdf'?'PDF':'Word')+'</a>'
 return '<span class="downloadPair" dir="ltr">'+fileLink(pdf,'pdf')+fileLink(word,'docx')+'</span>'
}
function studyProgress(){
 const done=units.flatMap((_,i)=>['L'+(i+1),'P'+(i+1)]).filter(k=>s.done[k])
 return '<details class="courseDone"><summary>'+t('Completed','اللي خلصتيه')+' <bdi>'+done.length+' / 20</bdi> <progress max="20" value="'+done.length+'"></progress></summary>'+row(...done.map(k=>unitLink(+k.slice(1)-1,k[0]==='P')))+(done.length?'':t('Mark a lesson complete to see it here.','لما تخلّصي درس وتعلّمي عليه هيظهر هنا.'))+'</details>'
}
function preview(j,p=0){
 let f=files[j];if(!f)return
 rememberFile(j)
 if(f.url){
 const pdf=encodeURI(url(j)).replace(/\.docx$/i,'.pdf?v=17')
 return popup('<h2 dir="auto">'+esc(f.name.replace(/\.docx$/i,''))+'</h2>'+row(downloadPair(j),'<a href="'+pdf+'" target="_blank" rel="noopener">'+t('Open PDF','افتحي الـ PDF')+'</a>')+'<iframe title="PDF" src="'+pdf+'"></iframe>')
 }
 const content='<iframe title="PDF" src="'+url(j)+'#page='+(p+1)+'"></iframe>'
 popup('<h2 dir="auto">'+esc(f.name)+'</h2><a class="btn primary" href="'+encodeURI(url(j))+'" download="'+esc(f.name)+'">'+t('Download','تحميل')+'</a><br><br>'+content)
}
const sectionNames=()=>({course:t('By unit','حسب الوحدة'),notes:t('Study notes','المذكرات'),lecture:title(2),lab:title(3),answers:t('Solutions','الحلول'),guides:t('Revision','المراجعة'),exam:t('Past exams','امتحانات سابقة'),ref:t('References','المراجع'),saved:t('Saved','المحفوظات'),recent:t('Recent','الأخيرة')})
function libSwitch(v){
 category=v;libUnit=0;libFormat='';searchText='';openFolder='';library()
}
function library(){
 const groups=sectionNames()
 if(!files.length)return show(row(link(11,title(11)),link(7,title(7)),link(6,title(6)))+'<h2>'+title(2)+'</h2>'+courseShelf(false)+'<h2>'+title(3)+'</h2>'+courseShelf(true)+'<p>'+t('Original course files are in the local copy.','ملفات الجامعة الأصلية في النسخة المحلية.')+'</p>')
 const last=Number.isInteger(s.opened)&&files[s.opened]?s.opened:null
 show(correctionIndex()+btn('✧ '+t('Diagram library · 148','مكتبة الرسومات · ١٤٨'),'popup(guideCard())','openGuides')+'<div class="libTop"><div><strong>'+t('Downloads','التحميلات')+'</strong><small>'+t('10 lectures · 10 labs · 5 revision guides','١٠ محاضرات · ١٠ لابات · ٥ ملخصات للمراجعة')+'</small><input type="search" id="search" aria-label="'+t('Search','بحث')+'" value="'+esc(searchText)+'" placeholder="'+t('Search files, topics or slide text…','ابحثي باسم الملف أو الموضوع أو بكلمة في السلايد…')+'" oninput="searchText=this.value;results()"></div>'+hardwareArt(0)+'</div>'+
 '<nav class="libTabs">'+Object.entries(groups).map(([v,x])=>btn(x,'libSwitch("'+v+'")',category===v?'primary':'')).join('')+'</nav>'+
 '<details class="libFilter" '+(libUnit||libFormat||layout||s.az?'open':'')+'><summary>'+t('Filter, sort & download','فلترة وترتيب وتحميل')+'</summary><div class="libControls">'+row('<select aria-label="Unit" onchange="libUnit=+this.value;results()">'+choices([t('All units','كل الوحدات'),...units.map((_,i)=>i+1+' · '+label(i,category==='lab'||category==='answers'))],libUnit)+'</select>',
 '<select aria-label="Format" onchange="libFormat=this.value;results()">'+['','Original','English','Masry','Word'].map((x,i)=>'<option value="'+x+'" '+(libFormat===x?'selected':'')+'>'+[t('All formats','كل الصيغ'),t('Original PDFs','ملفات PDF الأصلية'),'Notes · English','مذكرات · مصري','Word'][i]+'</option>').join('')+'</select>',
 btn(s.az?t('Course order','ترتيب المادة'):'A–Z','s.az=!s.az;save();library()'),btn(layout?t('List','قائمة'):t('Grid','كروت'),'layout=!layout;library()'))+'<a href="local/Notes.zip?v=17" download>↓ '+t('All 45 Word notes','كل الملخصات')+'</a></div></details>'+
 '<div id="results"></div>'+studyProgress())
 results()
}
function bookmarkFile(j,el){
 const key='f'+j;s.stars[key]=!s.stars[key];save()
 if(category==='saved')results()
 else{el.textContent=s.stars[key]?'★':'☆';el.setAttribute('aria-pressed',String(!!s.stars[key]))}
}
function results(){
 const norm=v=>v.toLowerCase().replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[أإآ]/g,'ا').replace(/[_\s-]+/g,' ').trim()
 const term=norm(searchText),history=s.fileHistory||[s.opened]
 let entries=files.map((f,j)=>{
 let k=f.k,num=/^[LPS]\d+$/.test(k)?+k.slice(1):0,lab=k[0]!=='L'
 let group=num?k[0]==='S'?'answers':lab?'lab':'lecture':k==='Exam'?'exam':k==='Guide'?'guides':'ref'
 let kind=f.url?f.name.includes('Masry')?'Masry':num?'English':'Word':'PDF'
 let caption=num?(group==='answers'?t('Model solution','الحل النموذجي'):f.url?t('Study notes','ملخص الشرح'):(lab?t('Exercise sheet','ورقة الأسئلة'):t('Lecture slides','سلايدز المحاضرة'))):f.name.replace(/\.[^.]+$/,'').replaceAll('_',' ')
 let topic=num?units[num-1].slice(lab?3:0,lab?5:2).join(' '):''
 let pageHit=term?f.pages.findIndex(x=>norm(x).includes(term)):-1
 let match=!term||pageHit>=0||norm([caption,topic,f.name,k,kind,sectionNames()[group],num||'',num?JSON.stringify(chapters[(lab?'P':'L')+num]):''].join(' ')).includes(term)
 return {j,k,f,group,num,kind,caption,pageHit,match,lab}
 }).filter(x=>x.match&&(!libUnit||x.num===libUnit)&&(!libFormat||libFormat==='Original'&&!x.f.url||x.kind===libFormat||libFormat==='Word'&&x.f.url)&&(category==='course'||category==='notes'&&x.f.url||category===x.group||category==='lab'&&x.group==='answers'||category==='saved'&&s.stars['f'+x.j]||category==='recent'&&history.includes(x.j)))
 entries.sort((a,b)=>category==='recent'?history.indexOf(a.j)-history.indexOf(b.j):s.az?a.f.name.localeCompare(b.f.name):(a.num||11)-(b.num||11)||Number(a.lab)-Number(b.lab)||Number(!!a.f.url)-Number(!!b.f.url)||a.j-b.j)
 const resource=({f,k,j,caption,kind,num,pageHit,lab})=>{
 let saved=!!s.stars['f'+j],lang=kind==='Masry'?' · مصري':kind==='English'?' · EN':''
 if(f.url)return '<div class="libFile noteFile"><button class="fav" aria-label="'+t('Save','حفظ')+'" aria-pressed="'+saved+'" onclick="bookmarkFile('+j+',this)">'+(saved?'★':'☆')+'</button><button class="fileName" onclick="preview('+j+')"><strong dir="auto">'+esc(caption)+lang+'</strong><small dir="ltr">'+(num?k+' · ':'')+'PDF + Word</small></button>'+downloadPair(j)+'</div>'
 let size=f.size>1048576?(f.size/1048576).toFixed(1)+' MB':Math.ceil(f.size/1024)+' KB'
 return '<div class="libFile"><span class="fileType '+(f.url?'doc':'')+'">'+(f.url?'DOC':'PDF')+'</span><button class="fileName" title="'+esc(f.name)+'" onclick="preview('+j+','+Math.max(0,pageHit)+')"><strong dir="auto">'+esc(caption)+lang+'</strong><small><bdi>'+(num?k+' · ':'')+size+(pageHit>=0?' · p.'+(pageHit+1):'')+'</bdi>'+(j===37?t(' · Same file as CA Final 2023/24',' · مطابق لملف CA Final 2023/24'):'')+'</small></button><button class="fav" aria-label="'+t('Save','حفظ')+'" aria-pressed="'+saved+'" onclick="bookmarkFile('+j+',this)">'+(saved?'★':'☆')+'</button><a class="dl" aria-label="'+t('Download','تحميل')+' '+esc(f.name)+'" onclick="rememberFile('+j+')" href="'+encodeURI(url(j))+'" download="'+esc(f.name)+'">↓</a></div>'
 }
 const groups=new Map()
 for(let x of entries){let key=x.num?'U'+x.num:x.group;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(x)}
 let out='<div class="libCount"><small aria-live="polite">'+entries.length+' / '+files.length+' · '+sectionNames()[category]+'</small>'+btn(t('Reset filters','مسح الفلاتر'),'libSwitch("course")')+'</div>'
 if(!entries.length)out+=card(t('No matching files','مفيش ملفات مطابقة'),t('Try a shorter keyword or clear the filters.','جرّبي كلمة أقصر أو امسحي الفلاتر.'))
 let initial=openFolder||'U'+(Number(s.last?.split('/')[1]||0)+1)
 if(category==='recent'||!groups.has(initial))initial=groups.keys().next().value
 for(const [key,rows] of groups){
 let n=rows[0].num,l=rows.every(x=>x.lab),head=n?label(n-1,l):sectionNames()[key]
 let body=''
 for(let side of n?[false,true]:[true]){
 const part=rows.filter(x=>x.lab===side)
 if(!part.length)continue
 let route=(side?'P':'L')+n
 if(n)body+='<div class="libSide">'+unitLink(n-1,side)+'<a download href="local/'+route+'.zip?v=17">↓ '+t('Unit pack','الحزمة')+' ZIP</a></div>'
 body+='<div class="'+(layout?'libTiles':'libRows')+'">'+part.map(resource).join('')+'</div>'
 }
 out+='<details class="folder" '+(term||groups.size===1||key===initial?'open':'')+'><summary onclick="openFolder=\''+key+'\'"><span class="folderNo">'+(n?String(n).padStart(2,'0'):glyph(key==='exam'?8:key==='ref'?10:11))+'</span><strong>'+head+'</strong><small>'+rows.length+' '+t('files','ملفات')+'</small></summary>'+body+'</details>'
 }
 $('#results').innerHTML=out
 crossLinks()
}

function tutor(){show(chat())}
const tutorUrl='https://archie-private-tutor.malakahmed8908.workers.dev/api/tutor'
let identity
function device(){
 return identity??=new Promise((resolve,reject)=>{
 const req=indexedDB.open('archie-tutor-v1',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('device')
 req.onerror=()=>reject(req.error)
 req.onsuccess=async()=>{
  try{
   const pair=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify'])
   const tx=req.result.transaction('device','readwrite'),store=tx.objectStore('device'),read=store.get('pair')
   read.onsuccess=()=>{if(!read.result)store.put(pair,'pair')}
   tx.oncomplete=()=>{req.result.close();resolve(read.result||pair)}
   tx.onabort=()=>reject(tx.error)
  }catch(e){reject(e)}
 }
 })
}
const pack=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes)))
async function showDevice(){
 const out=$('#deviceId')
 try{out.textContent=pack(await crypto.subtle.exportKey('raw',(await device()).publicKey))}
 catch{out.textContent=t('Enable browser storage','فعّلي التخزين في المتصفح')}
}
function tutorLogin(){return '<details ontoggle="if(this.open)showDevice()"><summary>'+t('Device pairing','ربط الجهاز')+'</summary><small>'+t('Only approved browsers can use online tutoring. Public device ID','المدرس الأونلاين للأجهزة المعتمدة. معرّف الجهاز العام')+'</small><div id="deviceId" dir="ltr" style="overflow-wrap:anywhere;font-family:monospace"></div></details>'}
function chat(){return card('✧ ARCHIE','<p>'+t('Local search by default. Online sends your question and up to three short extracts to Cloudflare Workers AI.','البحث محلي. لو اخترتي أونلاين هنبعت السؤال ولحد ٣ مقتطفات قصيرة لـ Cloudflare Workers AI.')+'</p><div id="tutorLogin">'+tutorLogin()+'</div><textarea id="ask" aria-label="Question" dir="auto"></textarea>'+row(btn(t('Find locally','بحث محلي'),'respond(false)','primary'),btn(t('Ask online','اسألي أونلاين'),'respond(true)'))+'<div id="response" aria-live="polite"></div>')}
function ask(x){if(page!==9)popup(chat());$('#ask').value=x||'';$('#ask').focus()}
async function respond(online){
let q=$('#ask').value.trim().slice(0,1200),r=$('#response');if(!q)return
let tokens=[...new Set(q.toLowerCase().split(/[^\p{L}\d$]+/u).filter(x=>x.length>1&&!['the','what','is','how','explain','and','في','هو','يعني','ايه'].includes(x)))],rank=x=>tokens.reduce((n,k)=>n+Number(x.toLowerCase().includes(k)),0)
let hits=refs.flatMap(f=>f.pages.map((x,i)=>({x,n:f.name+' p.'+(i+1),v:rank(x)}))).filter(z=>z.v).sort((a,b)=>b.v-a.v).slice(0,3),i=units.map((u,i)=>[i,rank(u.join(' ')+JSON.stringify(chapters['L'+(i+1)]))]).sort((a,b)=>b[1]-a[1])[0]
let local=studyMatch(rank)+'<h3>'+t('Local matches','نتائج محلية')+'</h3>'+(i[1]?unitLink(i[0])+'<p>'+units[i[0]][5+s.ar]+'</p>':'')+hits.map(z=>esc(z.n)+pre(z.x.slice(0,650))).join('')+(!hits.length&&!i[1]?t('Try a technical term.','جربي مصطلح بالإنجليزي'):'')
r.innerHTML=local;if(!online)return
r.prepend(t('Connecting…','بنوصل…'))
try{
 const body=JSON.stringify({q,ar:s.ar,context:(hits.map(z=>z.n+' '+z.x.slice(0,650)).join('\n')+' '+(i[1]?units[i[0]][5]:'')).slice(0,4000)})
 const stamp=Date.now()
 const sig=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},(await device()).privateKey,new TextEncoder().encode(stamp+'.'+body))
 const res=await fetch(tutorUrl,{method:'POST',redirect:'error',headers:{'Content-Type':'application/json',Authorization:'Device '+stamp+'.'+pack(sig)},body,signal:AbortSignal.timeout(45000)})
if(!res.ok)throw Error(String(res.status))
let data=await res.json();if(!data.answer)throw Error()
r.innerHTML='<strong>Cloudflare Workers AI · Online</strong>'+pre(data.answer)+local
}catch(e){
let msg=({'401':t('This device needs approval. Open Device pairing.','الجهاز محتاج موافقة. افتحي ربط الجهاز.'),'403':t('Access denied. Check your permissions.','الاتصال مرفوض، راجعي الصلاحيات.'),'429':t('Rate limit reached. Try again later.','وصلتي لحد الطلبات. جربي كمان شوية.'),'503':t('Tutor unavailable. Check server key and connection.','راجعي مفتاح السيرفر والاتصال.')})[e.message]
r.innerHTML='<p>'+(msg||t('Online tutor unavailable. Showing local results.','الأونلاين مش متاح دلوقتي. دي نتائج محلية.'))+'</p>'+local}}
function planner(){
let tasks=weak().flatMap(i=>['L','P'].map(k=>k+(i+1))).filter(k=>!s.done[k]),n=Math.max(1,daysLeft()),quota=Math.max(1,Math.min(Math.floor(s.hours*2),Math.ceil(tasks.length/n))),minutes=tasks.length*30
show(card(esc(s.date),t('30 min per block · ','نص ساعة لكل جزء · ')+s.hours+' h/day '+link(15,title(15))+(minutes>n*s.hours*60?'<p class="bad">'+t('Plan exceeds your study hours','الخطة أكبر من الوقت المتاح')+'</p>':'')+'<p>'+t('Prioritize difficult lectures','اختاري الأجزاء الصعبة')+'</p>'+row(...units.map((u,i)=>btn('L'+(i+1),'s.hard['+i+']=!s.hard['+i+'];save();planner()',s.hard[i]?'on':''))))+grid(Array.from({length:Math.ceil(tasks.length/quota)},(_,i)=>card(day(i)+(i>=n?' ⚠':''),row(...tasks.slice(i*quota,(i+1)*quota).map(k=>unitLink(+k.slice(1)-1,k[0]==='P'))))))+link(8,title(8)))}
function focusBox(){popup(deskBanner(16)+card('Pomodoro','<input id="mins" type="number" min="1" max="180" value="25" aria-label="Minutes"> min'+row(btn(t('Start','ابدئي'),'s.stop=Date.now()+60000*Math.max(1,Math.min(180,+$("#mins").value));save();dialog.close()'),btn(t('Stop','وقفي'),'delete s.stop;save();dialog.close()'),btn(t('Focus','تركيز'),'document.body.classList.toggle("focus");dialog.close()'))))}
function settings(){show(card(title(15),row('<label>'+t('Name','الاسم')+' <input id="name" maxlength="50" value="'+esc(s.name)+'"></label>','<label>'+t('Exam date','تاريخ الامتحان')+' <input type="date" id="date" value="'+esc(s.date)+'"></label>','<label>'+t('Hours/day','ساعات يوميا')+' <input type="number" id="hours" min="1" max="24" value="'+s.hours+'"></label>',btn(t('Save','حفظ'),'update()','primary'),btn(t('Humor','الهزار')+(s.serious?' ○':' ✓'),'s.serious=!s.serious;save();render()')))+card(t('Local data','البيانات المحلية'),'<a download="archie.json" class="btn" href="data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(s))+'">↓ Export</a> <label>↑ Import <input type="file" accept=".json" onchange="importStudy(this)"></label>'+pre(JSON.stringify(s.issues,null,2))))}
function update(){s.name=$('#name').value;s.date=$('#date').value||s.date;s.hours=Math.min(24,Math.max(1,+$('#hours').value));save();location.hash=14}
function tick(){let el=$('#time');if(el)el.textContent=s.stop?Math.max(0,Math.ceil((s.stop-Date.now())/60e3))+' min':'25 min'
if(s.stop&&s.stop<=Date.now()){delete s.stop;save();popup(t('Time for a break','خدي بريك'))}
if(s.exam?.end&&!s.exam.finished&&Date.now()>=s.exam.end)finish()}
let lastInput=Date.now();for(let ev of ['keydown','pointerdown','scroll','input'])document.addEventListener(ev,()=>lastInput=Date.now(),{passive:true});setInterval(()=>{tick();if(Date.now()-lastInput<180000&&!document.hidden&&[2,3,4,5,6,7,8,9,11,12].includes(page)){today().seconds++;if(today().seconds%10===0)save()}},1000)
addEventListener('pagehide',save)
addEventListener('hashchange',()=>{dialog.close();if(innerWidth<=900)document.body.classList.remove('hide');render();scrollTo(0,0)})
document.addEventListener('selectionchange',()=>{let x=String(getSelection()).trim();if(x)selected=x.slice(0,1200)})
render()






function correctionIndex(){
 const data=[
 [5,23,'Jump opcode','كود القفزة','j uses 000010. For 1028 the field is 257.','كود j هو 000010. لو العنوان 1028، خزّني 257.'],
 [6,34,'Branch target vs next PC','الهدف والعنوان التالي','beq: 4 | 17 | 18 | 3. Target 224, actual next PC 212 because 5 ≠ 3.','الكود 4 والريجيسترات 17 و18 والإزاحة 3. الهدف 224، بس هنكمّل عند 212 لأن القيم مختلفة.'],
 [7,33,'Load and store fields','ترميز القراءة والكتابة','Use 9 for $t1, 10 for $t2. For a word access check that the final address is divisible by 4.','رقم $t1 هو 9، ورقم $t2 هو 10. اختبري العنوان بعد جمع الإزاحة، لازم يقبل القسمة على 4 للكلمة.'],
 [8,45,'Branch control','اختيار الفرع','beq has opcode 4, bne has opcode 5. Equality alone does not select the branch.','كود beq هو 4 وكود bne هو 5. الـ Zero لوحدها مش كفاية عشان ناخد الفرع.'],
 [9,40,'Pipeline order','ترتيب المراحل','Lecture example: MEM before EX. Classic MIPS: EX before MEM. Use the question’s model.','في مثال المحاضرة MEM قبل EX، وفي MIPS التقليدي العكس. اتبعي نموذج السؤال.'],
 [9,4,'Problem 9: two baselines','مسألة 9 وزمن المقارنة','100 ns gives 2.16×, 105 ns gives 2.27×. State the baseline. Both use 4635 ns for 100 pipelined tasks.','لو الزمن 100 ns هتطلعي 2.16، ولو 105 ns هتطلعي 2.27. في الحالتين زمن الـ pipeline هو 4635 ns.',true]]
 return '<details class="courseDone"><summary>'+t('Exam corrections · original slides and solutions','تصحيحات مهمة في السلايدز والحلول')+'</summary>'+data.map(([i,n,en,ar,x,y,lab])=>'<p><a href="'+(lab?'lab-':'lecture-')+i+'.html#'+(lab?3:2)+'/'+(i-1)+'/0/'+n+'"><bdi>'+(lab?'Lab ':'L')+i+' · p.'+n+'</bdi> — '+t(en,ar)+'</a><br>'+t(x,y)+'</p>').join('')+'</details>'
}
