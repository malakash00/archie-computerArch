const promptQ=q=>esc(t(q.en,q.ar)),answer=q=>esc(q.type==='Recall'?q.why[s.ar]:q.ans),why=q=>'<p>'+esc(q.why[s.ar])+' → <bdi>'+answer(q)+'</bdi></p>'+unitLink(q.i),shuffle=a=>{a=a.slice();for(let j=a.length-1;j;j--){let k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a},xp=q=>[0,5,10,20,35,50][q.d],star=k=>{s.stars[k]=!s.stars[k];save();render()},starBtn=k=>btn(s.stars[k]?'★':'☆','star("'+k+'")')
function field(q,v='',ex=false){let attrs=' id="a'+q.id+'" aria-label="Answer" '+(ex?'oninput="s.exam.answers['+q.id+']=this.value;save()"':'')
return q.options.length?'<select'+attrs+'><option value="">—</option>'+q.options.map(o=>'<option '+(v===o?'selected':'')+'>'+o+'</option>').join('')+'</select>':'<input dir="auto" '+attrs+' value="'+esc(v)+'" placeholder="'+t('Your answer','إجابتك')+'">'}
function question(q){let j=q.id
return '<small>'+(q.labPage?'P'+q.lab+' · p. '+q.labPage:'L'+(q.i+1)+' · pp. '+(q.ref||units[q.i][2]))+' · '+q.type+' · '+q.d+'/5 · '+xp(q)+' XP</small><h3 dir="auto">'+promptQ(q)+'</h3>'+row(field(q),btn(q.type==='Recall'?t('Reveal','اظهري الحل'):t('Check','صحّحي'),'grade('+j+')','primary'),starBtn('q'+j),btn('⚑','report('+j+')'))+'<details><summary>'+t('Hint','تلميح')+'</summary>'+esc(units[q.i][5+s.ar])+'</details><div aria-live="polite" id="r'+j+'"></div>'}
function report(j){let x=prompt(t('Describe the issue · saved locally','اكتبي المشكلة، هتتحفظ على جهازك'));if(x){s.issues[j]=x;save()}}
function correct(q,v){return !!v.trim()&&(q.type==='Numeric'?Number(v.replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace('٫','.').replace('−','-'))===Number(q.ans):v===q.ans)}
function record(q,v,ok){
let h=s.hist[q.id],d=today();milestone(q,ok);s.hist[q.id]={i:q.i,ok,v,attempts:(h?.attempts||0)+1,date:day(),wrong:ok?h?.wrong:v}
if(ok&&!s.paid['q'+q.id]){d.n++;reward('q'+q.id,xp(q));if(d.n>=5)reward(day(),75)}save()}
function grade(j,self){let q=bank[j],v=$('#a'+j).value,r=$('#r'+j)
if(q.type==='Recall'&&self===undefined){r.innerHTML=why(q)+row(btn(t('I knew it','عرفتها'),'grade('+j+',true)'),btn(t('Review','مراجعة'),'grade('+j+',false)'));return}
if(!v.trim()&&self===undefined)return
let ok=self??correct(q,v);record(q,v,ok)
r.innerHTML='<h3 class="'+(ok?'good':'bad')+'">'+(ok?t('Correct!','صح!'):s.serious?t('Try again','حاولي تاني'):t('Cache miss! Try again.','لسه الـ System معملش Crash، جربي تاني!'))+'</h3>'+why(q)+btn('✧ ARCHIE','ask(bank['+j+'].en+" / "+$("#a'+j+'").value+" / "+bank['+j+'].why[0])')}
function practice(){let qs=diverse(shuffle(bank).sort((a,b)=>(s.hist[a.id]?.ok?2:s.hist[a.id]?0:1)-(s.hist[b.id]?.ok?2:s.hist[b.id]?0:1)||priority(b.i)-priority(a.i)))
show(btn(t('New set','مجموعة جديدة'),'practice()')+'<br><br>'+qs.slice(0,5).map(q=>card(label(q.i),question(q))).join(''))}
function questions(){
let fields=[[t('All lectures','كل المحاضرات'),...units.map((_,i)=>label(i))],['Level','1','2','3','4','5'],['Type','MCQ','Recall','Numeric','Case'],[t('All','الكل'),t('Unanswered','بدون إجابة'),t('Mistakes','غلطاتي'),'★','⚑']]
show(drills()+row(...fields.map((a,i)=>'<select aria-label="'+a[0]+'" onchange="filters['+i+']=+this.value;pos=0;questions()">'+choices(a,filters[i])+'</select>'))+'<div id="list"></div>')
let a=[...bank.slice(400),...bank.slice(0,400)].filter(q=>(!filters[0]||q.i+1===filters[0])&&(!filters[1]||q.d===filters[1])&&(!filters[2]||fields[2][filters[2]]===q.type)&&[true,!s.hist[q.id],s.hist[q.id]?.ok===false,s.stars['q'+q.id],s.issues[q.id]][filters[3]||0])
if(!filters[2]&&!filters[3])a=diverse(a);$('#list').innerHTML='<p>'+a.length+' · '+t('Generated exercises','تمارين مولّدة')+'</p>'+a.slice(pos,pos+10).map(q=>card('#'+(q.id+1),question(q))).join('')+row(pos?btn('←','pos-=10;questions();scrollTo(0,0)'):'',pos+10<a.length?btn('→','pos+=10;questions();scrollTo(0,0)'):'')}
function mistakes(){let qs=bank.filter(q=>s.hist[q.id]?.wrong!==undefined)
show(qs.map(q=>{let h=s.hist[q.id];return card(label(q.i),(h.ok?'✓ ':'')+h.date+' · ×'+h.attempts+pre(h.wrong)+question(q)+'<details><summary>'+t('Solution','الحل')+'</summary>'+why(q)+'</details>'+btn(t('Similar','تدريب مشابه'),'filters={0:'+(q.i+1)+'};pos=0;location.hash=6'))}).join('')||card(t('No mistakes logged','لسه مفيش أخطاء مسجلة'),link(5,title(5))))}
function cards(){
let all=bank.filter(q=>q.type==='Recall'&&(id<0||id===q.i)).sort((a,b)=>(s.due[a.id]||'').localeCompare(s.due[b.id]||'')),q=all[flash%all.length]
show(row(...units.map((_,j)=>link('7/'+j,'L'+(j+1))))+'<br>'+card(label(q.i)+' · '+(s.due[q.id]||day()),'<h1>'+q.en.slice(7)+'</h1><details><summary>'+t('Flip card','اقلبي الكارت')+'</summary>'+why(q)+'</details><br>'+row(...[1,3,7].map(n=>btn('+'+n+t(' days',' أيام'),'s.due['+q.id+']=day('+n+');flash=0;save();cards()')),btn('→','flash++;cards()'))))}
function startQuiz(ids,count,minutes){
if(s.exam?.finished&&!confirm(t('Replace the previous exam results?','استبدال نتيجة الامتحان السابق؟')))return;if(!s.exam||s.exam.finished){let a=diverse(shuffle(ids.filter(j=>bank[j].type!=='Recall').map(j=>bank[j]))).slice(0,count).map(q=>q.id);if(!a.length)return alert(t('No matching questions','مفيش أسئلة مطابقة'));s.exam={a,answers:{},flags:{},index:0,end:minutes?Date.now()+minutes*60000:0};save()}
if(page!==8)location.hash=8;else render()}
function exam(){
let e=s.exam
if(!e)return show(card(t('Generated mock · no previous paper claims','امتحان مولّد للتدريب'),row('<select id="scope" aria-label="Scope">'+choices(['Final','Midterm · L1–5',...units.map((_,i)=>label(i)),...units.map((_,i)=>'Lab '+(i+1))])+'</select>','<select id="level" aria-label="Difficulty">'+choices(['All levels',1,2,3,4,5])+'</select>','<label>'+t('Max questions','أقصى عدد')+' <input id="count" type="number" value="10" min="1" max="360"></label>','<label>'+t('Minutes · 0 untimed','دقايق · صفر بدون وقت')+' <input id="minutes" type="number" min="0" max="240" value="20"></label>',btn(t('Start','ابدئي'),'custom()','primary'))))
if(e.finished){let a=e.a.map(j=>bank[j]);show(card(e.total+' / '+a.length,row(btn(t('New exam','امتحان جديد'),'delete s.exam;save();render()'),link(14,title(14)))+units.map((u,i)=>{let b=a.filter(q=>q.i===i);return b.length?'<p>'+label(i)+' · '+b.filter(q=>correct(q,e.answers[q.id]||'')).length+'/'+b.length+'</p>':''}).join(''))+a.map(q=>card((correct(q,e.answers[q.id]||'')?'✓ ':'× ')+promptQ(q),pre(e.answers[q.id]||'—')+why(q))).join(''));return}
let q=bank[e.a[e.index]]
show(card('<span id="remaining"></span> · '+(e.index+1)+' / '+e.a.length,'<h2>'+promptQ(q)+'</h2>'+row(field(q,e.answers[q.id],true),btn(e.flags[q.id]?'⚑':'⚐','s.exam.flags['+q.id+']=!s.exam.flags['+q.id+'];save();render()'))+'<br>'+row(...e.a.map((j,k)=>btn((e.flags[j]?'⚑':'')+(k+1)+(e.answers[j]?' ✓':''),'s.exam.index='+k+';save();render()',k===e.index?'primary':'')))+'<br>'+btn(t('Submit','تسليم'),'finish()','primary')))
clock=setInterval(()=>{if(e.end)$('#remaining').textContent=Math.ceil((e.end-Date.now())/1000)+' s'},500)}
function custom(){let k=+$('#scope').value,l=+$('#level').value;startQuiz(bank.filter(q=>(!l||q.d===l)&&(!k||(k===1?q.i<5:k<12?q.i===k-2:labSet(k-11).includes(q)))).map(q=>q.id),Math.min(360,Math.max(1,+$('#count').value)),Math.min(240,Math.max(0,+$('#minutes').value)))}
function finish(){let e=s.exam;if(!e||e.finished)return;e.finished=true;e.total=0;let fresh=e.a.some(j=>!s.hist[j]);for(let j of e.a){let v=e.answers[j]||'',ok=correct(bank[j],v);record(bank[j],v,ok);if(ok)e.total++}
if(fresh&&e.a.every(j=>e.answers[j]?.trim())&&e.a.length>=5){reward('exam'+day(),200);if(e.total===e.a.length)reward('perfect'+day(),100)}
s.best=Math.max(s.best||0,pct(e.total,e.a.length));save();if(page===8)render()}
function formulas(){show(units.map((u,i)=>card(label(i),pre(u[7])+pre(u[8])+unitLink(i))).join(''))}
function awards(){show(trophy()+card(s.xp+' XP · '+ranks[level()],bar(s.xp%500/5)+t('Personal best','أحسن نتيجة')+' '+(s.best??'—')+'%')+grid(ranks.map((r,i)=>card((level()>=i?'◆ ':'◇ ')+r,i*500+' XP'))))}



