const bank=[],ops=[
['Address lines · byte-addressed','خطوط العنوان بالبايت','256 words × 16 bits','256 × 2 = 512','log₂ 512 = 9'],
['CPU time · ms','زمن التنفيذ بالمللي ثانية','20 M instructions × 2 CPI','40 M cycles','40 / 2 GHz = 20 ms'],
['Bus selectors','اختيار الباص','8 sources','2³ = 8','3 select lines'],
['Subtract · 8 bit','طرح ٨ بت','12 − 5','12 + 250 + 1','263 mod 256 = 7'],
['Trace','تتبّع','li $t0,5','addi $t0,$t0,2','$t0 = 7'],
['Branch target','عنوان الفرع','PC=100, offset=3','104 + 3×4','116'],
['Word array','مصفوفة كلمات','base=1000, i=3','1000 + 4×3','1012'],
['Control','تحكّم','lw','ALUSrc=1','RegWrite=1'],
['Pipeline cycles','دورات البايبلاين','k=5, n=10','5+10−1','14'],
['Cache · ns','زمن الكاش','hit=2, miss=10%, penalty=40','2 + 0.1×40','6']]
function trace(i,a,b){
let bits=x=>(x&255).toString(2).padStart(8,'0'),q=Math.ceil(Math.log2(a*b)),m=4*a
return [
[['Words','كلمات',a],['Bytes per word','بايت لكل كلمة',b],['Locations','عدد الأماكن',a*b],['Address lines','خطوط العنوان',q]],
[['IC (M)','عدد التعليمات بالمليون',a],['CPI','دورات للتعليمة',b],['Cycles (M)','الدورات بالمليون',a*b],['Time at 2 GHz (ms)','الزمن عند ٢ جيجاهرتز',a*b/2]],
[['Bus sources','مصادر الباص',a],['Register bits','عرض الريجيستر',b],['MUX count','عدد المالتبلكسر',b],['Select lines','خطوط الاختيار',Math.ceil(Math.log2(a))]],
[['A', 'A',bits(a)],['Invert B','اقلب B',bits(~b)],['Add one','زود واحد',bits(-b)],['A − B (unsigned byte)','الناتج من غير إشارة', (a-b)&255]],
[['li $t0','li $t0',a],['li $t1','li $t1',b],['add $t2,$t0,$t1','add $t2,$t0,$t1',a+b],['sll $t3,$t2,1','sll $t3,$t2,1',2*(a+b)]],
[['PC (word index × 4)','عنوان التعليمة',m],['PC + 4','التعليمة التالية',m+4],['Offset × 4','الإزاحة بالبايت',4*b],['Taken target','عنوان القفزة',m+4+4*b]],
[['Base (word index × 4)','عنوان البداية',m],['Index','الفهرس',b],['Byte offset','الإزاحة',4*b],['lw address','عنوان القراءة',m+4*b]],
[['lw $t0,0($s0) · $s0','قيمة الأساس',m],['ALUSrc=1 · EA','العنوان',m],['MemRead=1 · M[EA]','قراءة الذاكرة',b],['RegWrite=1 · $t0','كتابة النتيجة',b]],
[['Tasks','عدد المهام',a],['Stages','عدد المراحل',b],['Fill','لحد أول نتيجة',b],['Ideal cycles','الدورات من غير تعطيل',b+a-1]],
[['Miss %','نسبة الإخفاق',a],['Extra penalty (ns)','الزمن الإضافي',b],['Mean extra','متوسط الزيادة',a*b/100],['AMAT (2 ns hit)','متوسط الزمن',2+a*b/100]]
][i]}
units.forEach((u,i)=>{
function push(en,ar,ans,why,d,type,options=[],lab=i+1){bank.push({id:bank.length,i,lab,en,ar,ans:String(ans),why,d,type,options})}
for(let j=11;j<23;j+=3){
let choices=[11,14,17,20].map(k=>u[k])
push(u[j+1],u[j+2],u[j],[u[j]+' → '+u[j+1],u[j]+' ← '+u[j+2]],1,'MCQ',choices)
push('Define '+u[j],'اشرحي '+u[j],u[j+1],[u[j+1],u[j+2]],2,'Recall')
}
for(let r=0;r<8;r++){
let a=2**(r+2),b=r+2,x=r*3+5,y=r+1
function calc(en,ar,answer,steps,d,lab=i+1){push(en,ar,answer,[steps,steps],d,'Numeric',[],lab)}
let c=calc
switch(i){
case 0:c(a+' × 16-bit words. Byte address lines?',a+' كلمة 16 بت. كام خط لو العنونة بالبايت؟',r+3,a+' × 2 = '+2*a+' = 2^'+(r+3),3);c('Unsigned decimal of '+x.toString(2)+'₂','حوّلي '+x.toString(2)+' من ثنائي لعشري',x,x.toString(2).split('').reverse().map((v,k)=>v*2**k).join(' + '),2);c(a+' words × 32 bits. Capacity in bytes?',a+' كلمة 32 بت. كام بايت؟',a*4,a+' × 32 / 8',2);c('Highest zero-based byte address for '+a+' KiB','آخر عنوان بالبايت لو البداية صفر والسعة '+a+' KiB',1024*a-1,a+' × 1024 − 1',4);break
case 1:c(x+' M instructions, CPI 2 at 4 GHz. Time in ms?',x+' مليون تعليمة وCPI=2 عند 4 GHz. كام ms؟',x/2,x+' × 2 / 4',3);c('100 s, '+10*y+'% accelerated 5×. New seconds?','من 100 ثانية سرعنا '+10*y+'% خمس مرات. الزمن الجديد؟',100-8*y,(100-10*y)+' + '+10*y+'/5',4);c('Equal counts, CPI '+x+' and '+b+'. Mean CPI?','أعداد متساوية، متوسط CPI لو القيم '+x+' و '+b+'؟',(x+b)/2,'('+x+' + '+b+') / 2',3);c(x+' M instructions in 0.25 s. MIPS?',x+' مليون تعليمة في ربع ثانية. كام MIPS؟',4*x,x+' / 0.25',2);break
case 2:c(a+' sources. Select lines?',a+' مصدر. كام خط اختيار؟',r+2,'log₂ '+a,2);c(b+' registers of '+x+' bits. MUX count?',b+' ريجيستر عرض الواحد '+x+' بت. كام MUX؟',x,'1 MUX × '+x+' bit positions',2);c('Register bits in '+a+' × '+x+' bank?','كام بت تخزين في '+a+' × '+x+'؟',a*x,a+' × '+x,3);c('A='+x+', B='+b+'. Concurrent A←B, B←A. New B?','A='+x+', B='+b+' نقل متزامن A←B, B←A. قيمة B؟',x,'B ← old A = '+x,4);break
case 3:c('Unsigned byte pattern for −'+x,'مثلي سالب '+x+' في 8 بت واكتبي القيمة unsigned',256-x,'255 − '+x+' + 1',3);c('8-bit result of 252 + '+b,'ناتج 8 بت للجمع 252 + '+b,(252+b)%256,'(252 + '+b+') mod 256',3);c(x+' XOR 255 (decimal)','احسبي بالعشري '+x+' XOR 255',255-x,'255 − '+x,3);c('Unsigned byte after logical right shift of '+x+' by one','إزاحة منطقية يمين مرة للعدد '+x,Math.floor(x/2),'floor('+x+'/2)',2);break
case 4:c('$t0='+x+' → addi $t0,$t0,-'+b+' → $t0?','$t0='+x+' بعد addi $t0,$t0,-'+b,x-b,x+' − '+b,2);c('Sum 1 through '+b+' inclusive in a loop','مجموع اللوب من 1 لحد '+b+' شامل',b*(b+1)/2,b+' × '+(b+1)+' / 2',4);c('sll $t1,$t0,2 with $t0='+x+'. $t1?','قيمة $t1 بعد sll $t1,$t0,2 لو $t0='+x,x*4,x+' × 2²',3);c('Loop i=0 while i < '+x+', i+=2. Iterations?','كام لفة من i=0 بشرط i < '+x+' وخطوة 2؟',Math.ceil(x/2),'ceil('+x+'/2)',4);break
case 5:c('Taken MIPS branch PC=400, offset=−'+b+'. Target?','عنوان الفرع لو PC=400 والإزاحة سالب '+b,404-4*b,'400 + 4 − 4 × '+b,4,8);c('Indexed EA, base 300, byte displacement '+x,'العنوان لو الأساس 300 والإزاحة بالبايت '+x,300+x,'300 + '+x,3,8);c('A='+x+', M[A]='+a+'. Indirect EA?','A='+x+', M[A]='+a+'. العنوان indirect؟',a,'EA = M['+x+']',2,8);c('andi $t1,$t0,1 with $t0='+b+'. $t1?','آخر بت للعدد '+b+' بعد andi مع 1؟',b%2,b+' mod 2',2);break
case 6:c('A['+x+'] address, base 400, MIPS words','عنوان A['+x+'] لو البداية 400 وكل عنصر word',400+4*x,'400 + 4 × '+x,3);c('Byte offset for word index '+b,'الإزاحة بالبايت للكلمة رقم '+b+' من صفر',4*b,b+' × 4',2);c('sw $t0,-'+4*b+'($s0), base 1000. EA?','عنوان التخزين لو الأساس 1000 والإزاحة −'+4*b,1000-4*b,'1000 − '+4*b,3);c('Load '+x+', '+b+', −3. Store sum. Stored value?','حملي '+x+' و '+b+' و −3. قيمة المجموع المخزن؟',x+b-3,x+' + '+b+' − 3',4);break
case 7:c('RegWrite pulses for '+b+' lw, '+x+' sw, 2 add','عدد مرات RegWrite مع '+b+' lw و '+x+' sw و 2 add',b+2,b+' + 0 + 2',4);c('MemWrite pulses for '+x+' sw and '+b+' lw','كام MemWrite مع '+x+' sw و '+b+' lw',x,x+' + 0',2);c('PC after '+x+' sequential instructions from 200','الـ PC بعد '+x+' تعليمات متتالية من 200',200+4*x,'200 + 4 × '+x,3);c('beq compares '+x+' and '+b+' by subtraction. ALU result?','ناتج طرح المقارنة في beq بين '+x+' و '+b,x-b,x+' − '+b,2);break
case 8:c(x+' tasks, 5 stages. Ideal cycles?',x+' مهمة و5 مراحل. كام دورة مثالية؟',x+4,'5 + '+x+' − 1',2);c('Stages 2, '+x+', 3 ns. Latch 1 ns. Period?','مراحل 2 و '+x+' و3 ns والـ latch واحد. زمن الدورة؟',x+1,'max(2,'+x+',3) + 1',3);c(x+' tasks, 4 stages, '+b+' total stalls, 2 ns clock. Time ns?',x+' مهمة و4 مراحل و '+b+' دورات تعطيل وزمن الدورة 2 ns. الزمن؟',(x+3+b)*2,'('+x+' + 4 − 1 + '+b+') × 2',5);c('5 stages, '+a+' ideal cycles. Completed tasks?','5 مراحل وبعد '+a+' دورة مثالية كام مهمة خلصت؟',a-4,a+' − 5 + 1',4);break
case 9:c('Hit rate '+(100-b)+'%. Miss %?','نسبة النجاح '+(100-b)+'%. كام في المية إخفاق؟',b,'100 − '+(100-b),2,0);c('Hit 2 ns, miss '+b+'%, extra 50 ns. AMAT ns?','زمن النجاح 2 ns والإخفاق '+b+'% بتكلفة إضافية 50 ns. المتوسط؟',2+b/2,'2 + '+b+'/100 × 50',4,0);c('Return (A+B)−(C+D) for '+[x,b,3,2],'قيمة الإرجاع (A+B)−(C+D) لو '+[x,b,3,2],x+b-5,x+' + '+b+' − (3+2)',3);c('Double the return (A+B)−(C+D) for '+[x,1,b,4],'ضاعفي ناتج الدالة (A+B)−(C+D) لو '+[x,1,b,4],2*(x-b-3),'2 × ('+x+' + 1 − '+b+' − 4)',5)
}
}
})


