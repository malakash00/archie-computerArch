const $=s=>document.querySelector(s),main=$('main'),dialog=$('dialog'),day=(n=0)=>{let d=new Date();d.setDate(d.getDate()+n);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,0),String(d.getDate()).padStart(2,0)].join('-')},esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
let s={light:true,name:'Malak',date:'2026-12-19',hours:4,ar:1,xp:0,paid:{},done:{},hist:{},days:{},stars:{},recent:[],hard:{},due:{},issues:{},...JSON.parse(localStorage.archV1||'{}')},page,id,mode,timer,clock,selected='',filters={},flash=0,step=0,order=[],pos=0
const save=()=>localStorage.archV1=JSON.stringify(s),t=(a,b)=>s.ar?b:a,nav='Dashboard|Roadmap|Lectures|Laboratories|Simulations|Practice arena|Question bank|Flashcards|Exam simulator|ARCHIE tutor|Library|Formula sheet|My mistakes|Achievements|Study planner|Settings'.split('|'),mas='الرئيسية|خريطة المذاكرة|المحاضرات|اللابات|المحاكاة|التدريب|بنك الأسئلة|كروت المراجعة|امتحان تجريبي|اسألي ARCHIE|المكتبة|القوانين|غلطاتي|الإنجازات|خطة المذاكرة|الإعدادات'.split('|'),title=i=>t(nav[i],mas[i]),btn=(label,action,c='')=>'<button class="'+c+'" onclick="'+esc(action)+'">'+label+'</button>',link=(url,label,c='')=>'<a class="btn '+c+'" href="#'+url+'">'+label+'</a>',row=(...a)=>'<div class="row">'+a.join('')+'</div>',grid=a=>'<div class="grid">'+a.join('')+'</div>',card=(h,b)=>'<section class="card"><h2>'+h+'</h2>'+b+'</section>',pre=a=>'<pre>'+esc(a)+'</pre>',bar=n=>'<progress max="100" value="'+n+'"></progress>',label=(i,l=false)=>units[i][3*Number(l)+s.ar],pct=(a,b)=>b?Math.round(100*a/b):0,daysLeft=()=>Math.max(0,Math.round((Date.parse(s.date)-Date.parse(day()))/86400000)),done=()=>Object.values(s.done).filter(Boolean).length,items=(i)=>Object.values(s.hist).filter(h=>i==null||h.i===i),score=i=>pct(items(i).filter(h=>h.ok).length,items(i).length),weak=()=>units.map((u,i)=>i).sort((a,b)=>priority(b)-priority(a)),priority=i=>100*Number(!!s.hard[i])+items(i).filter(h=>!h.ok).length*10+(!s.done['L'+(i+1)]?3:0)-score(i)/50
const ranks='Bit Beginner|Byte Explorer|Logic Gate Rookie|Register Specialist|Cache Hunter|Assembly Warrior|Pipeline Expert|CPU Master|Architecture Engineer|Processor Legend'.split('|'),level=()=>Math.min(9,Math.floor(s.xp/500)),today=()=>s.days[day()]??={seconds:0,n:0},reward=(k,v)=>{if(!s.paid[k]){let before=level();s.paid[k]=1;s.xp+=v;if(level()>before)unlock()}save()},refs=window.sources||[],files=refs.concat(window.notes||[]),url=j=>files[j].url||'local/'+j+'.pdf'
function glyph(i){
 const paths=[
 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 'M3 4l6-2 6 3 6-2v17l-6 2-6-3-6 2zM9 2v17m6-14v17',
 'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 'M9 3h6m-5 0v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M7 15h10',
 'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
 'M12 2L4 14h7l-1 8 10-13h-8z',
 'M5 3h14v18H5zM9 8h6m-6 4h6m-6 4h3',
 'M5 6h16v14H5zM2 16V3h15M9 11h8',
 'M12 6a8 8 0 1 0 .01 0M9 2h6m-3 0v4m0 4v5l3 1',
 'M12 2Q13 11 22 12Q13 13 12 22Q11 13 2 12Q11 11 12 2Z',
 'M3 6v14m5-17v17m5-16v16m3-15 5 14',
 'M17 5Q12 1 11 8L9 17q-1 5-6 2M5 10h10m0 4 6 6m-6 0 6-6',
 'M12 2a10 10 0 1 0 .01 0M12 7v6m0 4h.01',
 'M7 3h10v6a5 5 0 0 1-10 0zM7 5H3q0 7 5 7m9-7h4q0 7-5 7m-4 2v6m-5 1h10',
 'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18m-13 5 3 3 5-5',
 'M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zM13 15h4v4h-4z']
 return '<svg viewBox="0 0 24 24" aria-hidden="true" class="glyph"><path d="'+paths[i]+'"/></svg>'
}
function studioHeader(){
 const active=[0,2,3,5,10],names=[t('Home','الرئيسية'),title(2),title(3),t('Practice','التدريب'),title(10)]
 return '<div class="studioBar"><a class="wordmark" href="#0" dir="ltr">'+glyph(4)+'Archie</a><nav>'+active.map((x,j)=>'<a href="#'+x+'" '+(page===x?'aria-current="page"':'')+'>'+names[j]+'</a>').join('')+'</nav><div class="utilities">'+btn(t('More','المزيد')+' ⋯','moreTools()')+btn(t('مصري','English'),'keepState()')+btn(s.light?'☾':'☀','s.light=!s.light;save();render()')+'</div></div>'
}
function deskData(i){
 return ({
 0:['#cfeaff','A+','Let’s get those bits in order.','يلا نرتّب الـ bits اللي في دماغنا.'],
 2:['#c9e5ff','01','One slide at a time. No buffer overflow.','سلايد سلايد، بلاش نعمل Buffer Overflow.'],
 3:['#bbf4d9','⚡','Run it, trace it, find the sneaky bit.','شغّلي الكود وشوفي البِت الشقية راحت فين.'],
 5:['#ffe2b0','☆','Wrong answers are free hints.','كل غلطة بتدّيكي تلميح ببلاش.'],
 10:['#ffdaea','≡','A cache for your study materials.','كل حاجة في الـ Cache، وفّرنا عليكي المشوار.'],
 1:['#c6f5e3','↗','One stop at a time. Even buses need a route.','محطة محطة، حتى الـ Bus محتاج خريطة.'],
 4:['#cceaff','01','Try a switch. The chips are insured.','جرّبي الزرار، إحنا مأمّنين على الشيبس.'],
 6:['#ffe4ac','?','Make a guess before you peek.','خمّني الأول، الإجابة مش هتطير.'],
 7:['#ffcfde','A','Fetch the answer from memory. Then flip.','اعملي Fetch من دماغك قبل ما تقلبي الكارت.'],
 8:['#e2d9ff','◷','Deep breath. Your CPU has got this.','خدي نفس، الـ CPU بتاعك قدّها.'],
 9:['#b9f1f6','…','Ask the question you almost skipped.','اسألي السؤال اللي قلتي عليه هفهمه بعدين.'],
 11:['#fff0a5','Σ','Check the units. Nanoseconds are sneaky.','خلي بالك من الوحدات، النانو ثانية بتستخبى.'],
 12:['#ffd6c4','!','Bugs found. Debugging skills unlocked.','لقينا الـ Bug، نصلحه سوا؟'],
 13:['#ffe591','★','Small wins count. Even one bit.','كل إنجاز بيتحسب، حتى لو bit واحدة.'],
 14:['#c9f3cf','✓','Schedule a break for the cooling fan.','احجزي بريك لمروحة التبريد اللي في دماغك.'],
 15:['#dadfff','⚙','Tune your study setup. No screwdriver needed.','ظبّطي المذاكرة على مزاجك، من غير مفك.'],
 16:['#ffcfd0','◷','One task. No context switching.','مهمة واحدة، بلاش Context Switch دلوقتي.'],
 17:['#ded4ff','✦','Pick a tool. I brought the snacks.','اختاري أداة، أنا جبت السناكس.']
 })[i]
}
function deskArt(i){
 const [bg,mark]=deskData(i)
 return `<svg aria-hidden="true" viewBox="0 0 190 114" class="deskArt" fill="none" stroke="#252248" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">
 <ellipse cx="91" cy="103" rx="74" ry="6" fill="#29254e" opacity=".13" stroke="none"/>
 <path d="M7 36h17M15 27v18M166 80h14m-7-7v14M38 10l7 6" />
 <g transform="rotate(${i%2?-6:5} 88 64)">
 <path d="M69 83v15l-15 4M105 83v15l15 4M52 65Q26 92 21 62M124 69q26 7 27-24" stroke-width="5"/>
 <rect x="46" y="28" width="90" height="60" rx="13" fill="#9285eb"/>
 <rect x="40" y="23" width="90" height="61" rx="13" fill="#fff9e7"/>
 <rect x="48" y="31" width="74" height="39" rx="10" fill="#29284e"/>
 <path stroke="#97fff1" stroke-width="4" d="M68 44v8m33-8${i%2?'v8':'l-6 4 6 4'}M78 54q7 10 14 0"/>
 <path d="M55 77h14"/><circle cx="115" cy="77" r="2" fill="#ff826a"/>
 <path fill="#ff9066" d="M65 23Q68-4 96 10l15 13Z"/><path d="M89 23h29"/>
 </g><g transform="rotate(10 151 31)"><rect x="130" y="9" width="45" height="43" rx="12" fill="white"/><text x="152" y="39" text-anchor="middle" fill="#29284e" stroke="none" font-size="23" font-weight="900">${mark}</text></g>
 <path d="M27 75l4 9 9 2-8 6-1 9-7-6-10 2 4-10-5-8 10 1Z" fill="#ffd949"/></svg>`
}
function deskBanner(i){
 const [bg,,en,ar]=deskData(i)
 return '<div class="deskBanner" style="--paper:'+bg+'"><div><h1>'+(i===17?t('Study tools','أدوات المذاكرة'):i===16?t('Focus timer','مؤقت التركيز'):title(i))+'</h1>'+(s.serious?'':'<p>'+t(en,ar)+'</p>')+'</div>'+deskArt(i)+'</div>'
}
function moreTools(){
 const sections=[[t('Explore','استكشاف'),1,4,9,11],[t('Test yourself','اختبري نفسك'),6,7,8,12],[t('Plan & track','تنظيم ومتابعة'),14,16,13,15]]
 popup(deskBanner(17)+sections.map(([name,...ids])=>'<h3 class="deskLabel">'+name+'</h3><div class="deskGrid">'+ids.map(i=>{
 const [bg,mark]=deskData(i),face='<span style="background:'+bg+'">'+mark+'</span>'
 return i===16?btn(face+t('Timer','المؤقت'),'focusBox()'):link(i,face+title(i))
 }).join('')+'</div>').join(''))
}
function hardwareArt(j){
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const traces=repeat(4,i=>'<g transform="rotate('+90*i+' 80 74)">'+repeat(5,k=>'<path d="M'+(56+k*12)+' 40v-13l'+(k-2)*5+' -9v-17"/><circle cx="'+(56+k*12+(k-2)*5)+'" cy="3" r="2"/>')+'</g>')
 const shapes=[
 repeat(3,i=>'<g transform="translate(0 '+(2-i)*19+')"><path d="M12 52L79 18l68 34v7L80 94 12 59Z" fill="currentColor"/><path d="M12 52L79 18l68 34L80 87Z" fill="var(--surface)"/><path d="M41 51l36-18m-24 24 36-18M65 63l18-9" stroke-width="3"/></g>'),
 '<g transform="rotate(-14 80 74)">'+traces+'<rect x="42" y="36" width="76" height="76" rx="12" fill="currentColor"/><rect x="49" y="43" width="62" height="62" rx="8" fill="var(--surface)"/><path d="M65 63v9m30-9v9M70 84q10 10 20 0" stroke-width="4"/></g>',
 repeat(11,i=>'<path opacity="'+(.3+i*.07)+'" transform="translate(0 '+i*4+')" d="M0 60Q28 66 47 39T85 59T130 43T169 56"/>')+'<circle cx="80" cy="73" r="51" stroke-dasharray="1 5"/><circle cx="80" cy="73" r="33" fill="var(--surface)"/><path d="M65 73l10 10 20-21" stroke-width="5"/>'
 ]
 return '<svg class="art" viewBox="0 0 160 148" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+shapes[j]+'</svg>'
}
function launchpad(){
 return '<div class="shelves">'+[2,3,5].map((x,j)=>link(x,'<div><strong>'+title(x)+'</strong><small>'+[t('10 lectures','١٠ محاضرات'),t('10 solved labs','١٠ لابات بالحلول'),t('Five questions','٥ أسئلة')][j]+'</small><span class="goArrow">'+t('↗','↖')+'</span></div>'+hardwareArt(j))).join('')+'</div>'
}
function courseShelf(l){
 return '<div class="grid courseShelf">'+units.map((u,j)=>{
 let k=(l?'P':'L')+(j+1),n=s.reading?.[k],total=pageCounts[k]
 return link((l?3:2)+'/'+j,'<span class="unitNo">'+glyph(l?3:2)+' '+t(l?'Lab ':'Lecture ',l?'لاب ':'محاضرة ')+'<bdi>'+String(j+1).padStart(2,'0')+'</bdi></span><strong>'+label(j,l)+'</strong><small>'+(s.done[k]?t('✓ Completed','✓ خلصت'):n?t('Resume at page ','كمّلي من صفحة ')+n:t(total+' pages',total+' صفحة'))+'<b>'+t('→','←')+'</b></small>')
 }).join('')+'</div>'
}

function resumeHero(){
 const route=s.last||'2/'+next(),r=route.split('/'),l=r[0]==='3',i=+r[1],k=(l?'P':'L')+(i+1),n=s.reading?.[k]||1
 return '<section class="studioHero"><div class="heroBuddy">'+deskArt(0)+(s.serious?'':'<b>'+t(deskData(0)[2],deskData(0)[3])+'</b>')+'</div><div class="semester"><i></i><bdi>26CSCI10I</bdi>　/　'+t('Fall 2026','خريف ٢٠٢٦')+'</div><h1>'+t('Computer<br>Architecture','معمارية<br>الحاسب')+'</h1><p>'+t(l?'Lab ':'Lecture ',l?'لاب ':'محاضرة ')+(i+1)+' · '+label(i,l)+(s.last?' · '+t('Page ','صفحة ')+n:'')+'</p>'+link(r.slice(0,2).join('/')+'/0/'+n,'▶　'+(s.last?t('Continue studying','كمّلي المذاكرة'):t('Start studying','ابدئي المذاكرة')),'start')+'</section>'+launchpad()
}
function studioLayout(){
 document.body.classList.remove('hide')
 document.body.dataset.view=page
 let reader=main.querySelector('.study')
 if(reader){
 const extra=document.createElement('details')
 extra.innerHTML='<summary>'+t('Examples and quick check','أمثلة وسؤال سريع')+'</summary>'
 extra.className='card'
 const host=reader.parentNode
 while(reader.nextElementSibling&&reader.nextElementSibling!==host.lastElementChild)extra.append(reader.nextElementSibling)
 if(extra.children.length>1)reader.after(extra)
 const quiz=reader.querySelector('h3')
 if(quiz){
 const details=document.createElement('details')
 details.innerHTML='<summary>'+t('Check your understanding','اختبري فهمك')+'</summary>'
 const begin=quiz.previousElementSibling
 while(begin.nextSibling)details.append(begin.nextSibling)
 details.prepend(begin)
 reader.append(details)
 }
 const button=document.createElement('button')
 button.className='quiet'
 function apply(){
 document.body.classList.toggle('reading',!!s.quiet)
 button.textContent=s.quiet?t('Exit focus','إنهاء التركيز'):t('Focus','تركيز')
 button.setAttribute('aria-pressed',String(!!s.quiet))
 }
 button.onclick=()=>{s.quiet=!s.quiet;save();apply()}
 reader.querySelector('.row').append(button);apply()
 }else document.body.classList.remove('reading')
 if(page===0){
 const cards=main.querySelector('#view>.grid')
 const stats=document.createElement('details')
 stats.className='stats'
 stats.innerHTML='<summary>'+t('My progress & saved items','تقدّمي والمحفوظات')+'　<bdi>'+done()+'/20</bdi>'+bar(done()*5)+'</summary>'
 cards.before(stats)
 while(stats.nextSibling)stats.append(stats.nextSibling)
 }
}

function render(){
clearInterval(auto);clearInterval(timer);clearInterval(clock);[page,id,mode]=(location.hash.slice(1)||document.body.dataset.route||'0').split('/');page=Number.isInteger(+page)&&+page>=0&&+page<16?+page:0;id=Number.isInteger(+id)&&+id>=0&&+id<10?+id:-1;mode=[0,1,2].includes(+mode)?+mode:0
document.body.classList.toggle('lesson',page===2||page===3);document.documentElement.lang=t('en','ar');document.documentElement.dir=t('ltr','rtl');document.documentElement.className=(s.light?'light':'')+(s.violet?' violet':'')
$('header').innerHTML=studioHeader()
$('footer').innerHTML=btn('◷ <span id="time"></span>','focusBox()')+btn('✧ ARCHIE','ask(selected)','primary')
main.innerHTML=(!page||([2,3].includes(page)&&id>=0)?'':deskData(page)?deskBanner(page):page?'<h1>'+title(page)+'</h1>':'')+'<div id="view"></div>'
;[home,road,shelf,shelf,sim,practice,questions,cards,exam,tutor,library,formulas,mistakes,awards,planner,settings][page]();studioLayout();crossLinks();formatInputs();mixText(main)
tick()
}
const show=x=>$('#view').innerHTML=x,popup=x=>{dialog.innerHTML=btn('× '+t('Close','إغلاق'),'dialog.close()')+'<hr>'+x;dialog.showModal()},unitLink=(i,l=false)=>link((l?3:2)+'/'+i,(l?'P':'L')+(i+1)+' · '+label(i,l)),next=()=>weak().find(i=>!s.done['L'+(i+1)])??weak()[0]
function home(){
let d=today(),a=Array.from({length:7},(_,i)=>s.days[day(i-6)]?.seconds||0),st=0;while(s.days[day(-st)]?.seconds>=60)st++
show(resumeHero()+grid([card(t('Course progress','تقدمك في المادة'),'<div class="num">'+done()*5+'%</div>'+bar(done()*5)+'<bdi>'+done()+' / 20</bdi> · '+title(2)+' + '+title(3)),card(ranks[level()],'<div class="num">'+s.xp+' XP</div>'+bar(s.xp%500/5)+t('Level ','المستوى ')+(level()+1)+' · '+st+t(' day streak',' أيام متتالية')),card(t('Daily challenge','تحدي النهارده'),'<div class="num">'+d.n+' / 5</div>'+bar(Math.min(100,d.n*20))+link(5,t('Solve 5 new questions','حلّي ٥ أسئلة جديدة'))),card(t('Last 7 days','آخر ٧ أيام'),'<div class="bars">'+a.map((n,i)=>'<div title="'+day(i-6)+' · '+Math.floor(n/60)+' min" style="height:'+n/Math.max(1,...a)*100+'%"></div>').join('')+'</div><small>'+Math.floor(d.seconds/60)+' min / '+s.hours+' h · '+day()+'</small>'),card(t('Latest accuracy','دقة آخر إجابة لكل سؤال'),'<div class="num">'+(items().length?score()+'%':'—')+'</div>'+ '<bdi>'+items().length+' / '+bank.length+'</bdi><p></p>'+link(12,title(12))),card(t('Review next','راجعي إيه دلوقتي؟'),row(...weak().slice(0,2).map(i=>unitLink(i))))])+card(t('Recently opened','آخر حاجة فتحتيها'),row(...s.recent.map(k=>unitLink(+k.slice(1)-1,k[0]==='P')),link(1,title(1))))+card(t('Saved','المحفوظات'),row(...files.map((f,j)=>s.stars['f'+j]?btn(esc(f.name),'preview('+j+')'):'').filter(Boolean),link(10,title(10)),link(13,title(13)))))
}
function road(){show(units.map((u,i)=>card('0'.repeat(i<9)+(i+1)+' / '+label(i),row(unitLink(i),...related.flatMap((r,j)=>r===i+1?[unitLink(j,true)]:[]),link('4/'+i,title(4)))+bar(score(i))+items(i).length+' · '+score(i)+'%')).join(''))}
function complete(k){s.done[k]=true;reward(k,k[0]==='L'?100:150);render()}
function shelf(){
let l=page===3,k=(l?'P':'L')+(id+1),i=id,u=units[i]
if(!u)return show(courseShelf(l))
s.last=page+'/'+i+'/'+mode;s.recent=[k,...s.recent.filter(x=>x!==k)].slice(0,4);save()
let reference=files.map((f,j)=>[f,j]).filter(([f])=>f.k===k||l&&f.k==='S'+(i+1)),qs=l?labSet(i+1):bank.filter(q=>q.i===i)
show('<div class="tag">'+k+' · '+(l?'Lecture '+related[i]:'pp. 1–'+pageCounts[k])+' · ~'+(l?25:35)+' min</div><div class="unitBuddy"><h1>'+label(i,l)+'</h1>'+deskArt(page)+'</div>'+row(...[t('Learn','شرح'),t('Revise','مراجعة'),t('Exam','امتحان')].map((x,j)=>link(page+'/'+i+'/'+j,x,j===mode?'primary':'')))+'<br>'+
(!mode?studyReader(k,i,l):'')+(mode===2?card(t('Generated practice','تدريب مولّد'),btn(t('Start quiz','ابدئي الاختبار'),'startQuiz('+JSON.stringify(qs.map(q=>q.id))+',8,0)','primary')+pre(u[8])):
card(t('Goal · explain and apply','الهدف · افهمي وطبقي')+' '+(l?u[3]:u[0]),'<p class="big">'+u[(l?9:5)+s.ar]+'</p>'+(!mode&&!l?'<p>'+u[9+s.ar]+'</p>':'')+(l?'':pre(u[7]))+pre(l?worked[i][0]:u[8])+(l?'<details><summary>'+t('Predict first · show answer','توقعي الناتج وبعدين افتحي الحل')+'</summary>'+pre(worked[i][1])+'</details>':'')+row(btn(t('Explain more simply','بسّطيها'),l?'popup(chapters["'+k+'"][0][3+s.ar])':'simple('+i+')'),link('4/'+i,title(4)),btn('✧ ARCHIE','ask('+(l?'worked':'units')+'['+i+'][0])')))+(l?grid(chapters[k].map(g=>card(g[1+s.ar],g[3+s.ar]))):grid([11,14,17,20].map(j=>card(u[j],u[j+1+s.ar]))))+card(t('Quick check','سؤال سريع'),question(qs[0])))+
card(t('Study materials','مصادر المذاكرة'),row(...reference.map(([f,j])=>btn(esc(f.name),'preview('+j+')')))+ '<br>'+row(l?unitLink(related[i]-1):row(unitLink(i,true),i===5?unitLink(7,true):''),link('7/'+i,title(7)),btn(s.done[k]?'✓ '+t('Completed','خلصت'):t('Mark complete','خلصت الجزء ده'),'complete("'+k+'")','primary'))))
}
function simple(i){let v=trace(i,8,2);popup('<h2>'+label(i)+'</h2>'+v.map((a,j)=>'<p>'+(j+1)+' · '+a[s.ar]+' → <bdi>'+a[2]+'</bdi></p>').join('')+link('4/'+i,title(4)))}
function choices(a,current){return a.map((x,j)=>'<option value="'+j+'" '+(j==current?'selected':'')+'>'+esc(x)+'</option>').join('')}
function sim(){
let i=units[id]?id:0;step=0
show(card(label(i),row('<select aria-label="Simulation" onchange="location.hash=4+\'/\'+this.value">'+choices(units.map((_,j)=>label(j)),i)+'</select>')+pre(ops[i].slice(2).join(' → '))+row(...['A','B'].map((x,j)=>'<label>'+inputLabels[i][j]+' <input type="number" min="1" max="100" id="'+x+'" value="'+(j?2:8)+'" style="width:88px" onchange="draw(0)"></label>'))+'<div id="flow" aria-live="polite"></div>'+row(btn('⏮','draw(0)'),btn('◀','draw(step-1)'),btn('▶ '+t('Play','تشغيل'),'play()','primary'),btn('Ⅱ','clearInterval(timer)'),btn('▶|','draw(step+1)'),'<select id="speed" aria-label="Speed"><option value="1500">1×</option><option value="750">2×</option><option value="3000">0.5×</option></select>')+pre(units[i][7])+'<p>'+units[i][5+s.ar]+'</p>')+bench(i)+(i>=4?machine():''))
draw(0);setupBench(kind)}
function draw(n){step=Math.min(3,Math.max(0,n));let val=x=>Math.max(1,Math.min(100,Math.floor(+$(x).value||1)));$('#flow').innerHTML=trace(units[id]?id:0,val('#A'),val('#B')).map((a,j)=>'<div class="flow '+(j===step?'live':'')+'">'+(j+1)+' · '+a[s.ar]+'　<bdi class="num">'+(j<=step?+Number(a[2]).toFixed(5)===Number(a[2])?a[2]:Number(a[2]).toFixed(4):'…')+'</bdi></div>').join('');if(step===3)clearInterval(timer)}
function play(){clearInterval(timer);if(step===3)draw(0);timer=setInterval(()=>draw(step+1),+$('#speed').value)}
function machine(){return card('MIPS · '+t('straight-line trace','تتبّع متتابع'),'<p>li · add · sub · slt · andi · addi · lw · sw</p><textarea dir="ltr" id="code" aria-label="MIPS">li $s0, 1000\nli $t0, 5\nli $t1, 3\nadd $t2, $t0, $t1\nsw $t2, 0($s0)\nlw $v0, 0($s0)</textarea>'+row(btn(t('Reveal trace','اعرضي التنفيذ'),'runCode()'),btn('ARCHIE','ask($("#code").value)'))+'<div id="out"></div>')}
function runCode(){
let r={$zero:0},m={},log=[],reg=x=>{if(!/^\$(zero|[st][0-7]|t[89]|a[0-3]|v[01]|sp|ra)$/.test(x))throw Error(x);return x},get=x=>{if(!(reg(x) in r))throw Error(x);return r[x]}
try{for(let line of $('#code').value.split('\n')){
let raw=line.split('#')[0].trim();if(!raw)continue
let [op,d,x,y,...more]=raw.split(/[\s,()]+/).filter(Boolean);reg(d);if(more.length)throw Error(raw)
let z,imm=(v,min,max)=>{if(!Number.isInteger(+v)||+v<min||+v>max)throw Error(v);return +v}
if(op==='li'&&!y)z=imm(x,-2147483648,2147483647)
else if(['lw','sw'].includes(op)){let a=get(y)+imm(x,-32768,32767);if(a%4||a<0||a>4294967295)throw Error(a);if(op==='sw'){m[a]=get(d);log.push(raw+' → M['+a+'] = '+m[a]);continue}if(!(a in m))throw Error('M['+a+']');z=m[a]}
else if(op==='addi')z=get(x)+imm(y,-32768,32767)
else if(op==='andi')z=get(x)&imm(y,0,65535)
else if(op==='add')z=get(x)+get(y)
else if(op==='sub')z=get(x)-get(y)
else if(op==='slt')z=Number(get(x)<get(y))
else throw Error(op)
if(z>2147483647||z< -2147483648)throw Error('Overflow')
if(d!=='$zero')r[d]=z;log.push(raw+' → '+d+' = '+r[d])
}}catch(e){log.push(t('Check instruction or uninitialized value','راجعي التعليمة أو القيمة اللي لسه متحددتش')+' · '+e.message)}
$('#out').innerHTML=pre(log.join('\n'))}













