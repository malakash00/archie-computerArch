function solutionView(i){
 let k='S'+(i+1),a=notesByPage[k],j=refs.findIndex(f=>f.k===k)
 return '<details class="card"><summary>'+t('Solutions · reveal after trying','الحلول · افتحي بعد المحاولة')+'</summary>'+a.map((item,n)=>'<details><summary>'+k+' · '+(n+1)+' / '+a.length+'</summary><p>'+item[s.ar]+'</p>'+(j<0?'':'<img class="original" loading="lazy" src="local/'+k+'-'+(n+1)+'.jpg" alt="'+k+' p.'+(n+1)+'">'+codeNotes(refs[j].pages[n]))+'</details>').join('')+'</details>'
}
function codeNotes(raw){
 const gloss={li:['load constant','حملي الثابت'],la:['take address of label','هاتي عنوان الاسم'],lw:['read memory word','اقري كلمة من الذاكرة'],sw:['store word','خزني الكلمة في العنوان'],move:['copy register','انسخي الريجيستر'],add:['sum registers','اجمعي القيمتين'],addi:['add constant','زودي الثابت'],sub:['subtract the second source from the first','اطرحي المصدر التاني من الأول'],mul:['multiply','اضربي'],div:['divide, discarding the fractional part for integer quotient','اقسمي وخدي الجزء الصحيح للناتج'],andi:['mask with immediate','احتفظي بالبتات اللي قدامها واحد في الماسك'],ori:['set selected bits','شغّلي البتات المحددة'],xor:['mark differing bits','حددي البتات المختلفة'],nor:['invert the bitwise OR','اقلبي ناتج OR'],and:['keep common set bits','خدي البتات اللي واحد في الاتنين'],or:['combine set bits','ادمجي الآحاد'],sll:['shift left','حرّكي شمال'],sllv:['shift left by a register count','حرّكي شمال بعدد في ريجيستر'],srl:['shift right with zero fill','يمين ودخلي صفر'],sra:['shift right with sign fill','يمين وكرري الإشارة'],slt:['write one if less, otherwise zero','اكتبي واحد لو أصغر وإلا صفر'],slti:['compare with an immediate','قارني بالثابت واكتبي واحد لو أصغر'],beq:['branch when equal','اقفزي لو متساويين'],bne:['branch when unequal','اقفزي لو مختلفين'],bgt:['branch when greater','اقفزي لو أكبر'],blt:['branch when less','اقفزي لو أصغر'],j:['jump to label','روحي للاسم'],jal:['save return address and call','احفظي عنوان الرجوع ونادي الدالة'],jr:['jump to register address','روحي للعنوان في الريجيستر'],syscall:['invoke service in $v0','نفذي الخدمة المحددة في $v0']}
 return raw.split('\n').map(x=>{let line=x.trim().replace(/^\w+:\s*/,''),op=line.split(/\s/)[0];if(!Object.hasOwn(gloss,op))return '';return '<p><code dir="ltr">'+esc(line)+'</code> · '+gloss[op][s.ar]+'</p>'}).join('')
}
function studyMatch(q){
 let list=Object.entries(chapters).flatMap(([k,a])=>a.map(g=>({k,g,points:q(g.slice(1).join(' '))}))).filter(a=>a.points).sort((a,b)=>b.points-a.points)
 return list.slice(0,3).map(({k,g})=>'<p>'+link((k[0]==='L'?2:3)+'/'+(+k.slice(1)-1)+'/0/'+g[0],k+' p.'+g[0]+' · '+g[1+s.ar])+'</p><p>'+g[3+s.ar]+'</p>').join('')
}
function drills(){
 let v=bank.filter(q=>q.ref)
 return '<div class="row">'+practiceSeries()+btn(t('New cases','مواقف جديدة'),'filters={2:4};pos=0;questions()')+btn(t('Show numerical variants','كل التدريبات الرقمية'),'filters={2:3};pos=0;questions()')+btn(t('Written practice','تدريب تحريري'),'written()')+'</div>'
}
function written(){
 const i=+filters[0]-1,idx=units[i]?i:next(),u=units[idx],a=chapters['L'+(idx+1)],g=a[Math.floor(a.length/2)]
 popup('<h2>'+g[1+s.ar]+'</h2><p>'+t('Explain the mechanism, give an example and identify one possible error.','اشرحي الفكرة، ادي مثال وحددي غلطة ممكن تحصل.')+'</p><textarea aria-label="Response"></textarea><details><summary>'+t('Model and self-marking guide','الإجابة والتقييم الذاتي')+'</summary>'+g[3+s.ar]+pre(u[8])+t('1 point each for a correct rule, a worked application and an explained pitfall.','درجة للقاعدة ودرجة للتطبيق ودرجة لتفسير الغلطة.')+'</details>')
}
function milestone(q,ok){
 s.combo=ok&&!s.paid['q'+q.id]?(s.combo||0)+1:ok?s.combo:0
 s.recordCombo=Math.max(s.recordCombo||0,s.combo||0)
 if(s.combo===5)reward('combo'+day(),25)
 if(Array.from({length:7},(_,i)=>s.days[day(-i)]?.n||0).reduce((x,y)=>x+y,0)>=25&&(!s.weekReward||s.weekReward<=day(-7))){s.weekReward=day();reward('week'+day(),100)}
}
function trophy(){
 let count=Array.from({length:7},(_,i)=>s.days[day(-i)]?.n||0).reduce((a,b)=>a+b,0)
 return card(t('Weekly goal · 25 new correct answers','تحدي الأسبوع · ٢٥ إجابة جديدة صح'),bar(Math.min(100,4*count))+count+' / 25 · '+t('Best combo ','أطول سلسلة ')+(s.recordCombo||0)+'<p></p>'+(s.xp>=100?btn('◆ Violet','s.violet=!s.violet;save();render()'):t('Violet theme at 100 XP','اللون البنفسجي عند ١٠٠ نقطة')))
}
const practiceLabs=[
[1,1,'How many hex digits preserve all 16 bits including leading zeros?','كام خانة hex تحفظ ١٦ بت بالأصفار؟','4','16','Each digit represents four bits.','كل خانة بأربع بتات.'],
[2,2,'A loop of 50 instructions runs 10 times. How many dynamic instructions in its body?','لوب ٥٠ تعليمة اتكررت عشر مرات. كام تعليمة اتنفذت في الجسم؟','500','50','Count every execution, 50×10.','عدّي كل تنفيذ، ٥٠ في ١٠.'],
[3,3,'Decrement 0000 in a 4-bit register.','انقصي واحد من 0000 في أربع بتات.','1111','0001','Subtraction wraps modulo 16.','النتيجة تلف لآخر قيمة.'],
[4,2,'Which bit feeds the high end for a circular right shift?','في الدوران يمين مين يدخل من الشمال؟','A0','A3','Wrap the outgoing low bit.','رجعي البت اللي خرجت من اليمين.'],
[5,3,'If a subtraction GCD loop receives (8,0), what should the guard return?','لو دخل للـGCD القيم ٨ وصفر، نرجع كام قبل اللوب؟','8','0','Subtracting zero would never reduce eight.','طرح صفر مش هيقلل التمانية.'],
[6,1,'Which mask extracts the low nibble?','أنهي ماسك يحتفظ بآخر ٤ بتات؟','0x0F','0xF0','Set only the four least significant mask bits.','آخر أربع بتات بس آحاد.'],
[6,2,'How many left shifts multiply c by four?','نحرك شمال كام خانة لضرب c في ٤؟','2','4','2² = 4.','اتنين أس اتنين بأربعة.'],
[6,3,'Which index must restart in each outer iteration?','مين يبدأ من جديد كل لفة خارجية؟','j','i','The inner range must run five times.','المدى الداخلي لازم يتكرر خمس مرات.'],
[7,2,'Swap the two bytes of 0xAB5F.','بدلي البايتين في 0xAB5F.','0x5FAB','0xF5BA','Swap byte positions, preserving each nibble pair.','بدلي مكان البايتين وخلي كل زوج زي ما هو.'],
[8,1,'First problem only. How many cells form the relative stride?','في المسألة الأولى، طول الخطوة النسبية كام خانة؟','3','4','Instruction 500…502 ends before 503.','التعليمة من ٥٠٠ لـ٥٠٢ وبعدها ٥٠٣.'],
[9,4,'Which baseline excludes the intermediate 5 ns transfer?','أنهي زمن يستبعد النقل الوسيط ٥ نانو؟','100 ns','105 ns','40+45+15 excludes the latch.','٤٠ زائد ٤٥ زائد ١٥ من غير التخزين.'],
[10,1,'Which register does jal replace on a nested call?','الاستدعاء المتداخل بـjal بيغيّر مين؟','$ra','$sp','Save the old return address before the nested call.','احفظي عنوان الرجوع قبل الاستدعاء التاني.'],
[10,1,'Where should the returned difference be doubled in problem one?','فين نضاعف الفرق في أول مسألة؟','main','diff','The subroutine returns the unscaled difference.','الدالة بترجع الفرق قبل المضاعفة.'],
[10,1,'For an absent search element, what is the requested $s5 value?','لو العنصر مش موجود، $s5 بكام؟','−1','0','The sheet defines a negative sentinel.','السؤال محدد سالب واحد لعدم الوجود.']]
for(let [lab,n,en,ar,ans,other,e,a] of practiceLabs)bank.push({id:bank.length,i:related[lab-1]-1,lab,labPage:n,en,ar,ans,why:[e,a],options:bank.length%2?[ans,other]:[other,ans],type:'Case',d:3})
function labSet(n){return bank.filter(q=>q.lab===n&&(q.labPage||![6,8,10].includes(n)||n===8&&q.i===5||n===10&&q.type==='Numeric'||n===6&&q.type==='Numeric')).sort((a,b)=>Number(!!b.labPage)-Number(!!a.labPage))}

