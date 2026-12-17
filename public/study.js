for(const [num,n,en,ar,ans,other,e,a] of cases){
 let j=bank.length
 bank.push({id:j,i:num-1,lab:num===6?8:num===8||num===10?0:num,en,ar,ans,why:[e,a],options:(j*71%17<9?[ans,other]:[other,ans]),type:'Case',d:1+(j-400)%5,ref:n})
}
function diverse(qs){
 let seen=new Set()
 return qs.filter(q=>{
 const key=q.id>=400?q.id:q.id<400&&q.id%40>=8?q.i+'n'+q.id%4:q.i+'c'+Math.floor(q.id%40/2)
 if(seen.has(key))return false
 seen.add(key);return true})
}
const pageFile=(lab,i)=>(lab?'lab-':'lecture-')+(i+1)+'.html'
function studyReader(k,i,l){
const groups=chapters[k],max=pageCounts[k],n=Math.min(max,Math.max(1,parseInt(location.hash.split('/')[3])||s.reading?.[k]||1))
s.reading??={};s.reading[k]=n
const unit=groups.findLastIndex(g=>g[0]<=n),g=groups[unit],end=(groups[unit+1]?.[0]||max+1)-1,source=refs.find(f=>f.k===k),raw=source?.pages[n-1]||'',jump=x=>'#'+page+'/'+id+'/0/'+x
s.last=jump(n).slice(1);save()
let nodes=groups.map((a,j)=>'<a href="'+jump(a[0])+'" class="'+(j===unit?'selected':'')+'"><bdi>'+a[0]+' · </bdi>'+esc(a[1+s.ar])+'</a>').join('')
const controls=row(n>1?link(jump(n-1).slice(1),t('Previous','السابق')):'','<label>'+t('Page ','صفحة ')+'<select id="slideNum" onchange="location.hash=\''+jump('')+'\'+this.value">'+Array.from({length:max},(_,j)=>'<option '+(j+1===n?'selected':'')+'>'+(j+1)+'</option>').join('')+'</select> <bdi>/ '+max+'</bdi></label>',n<max?link(jump(n+1).slice(1),t('Next','التالي'),'primary'):'',btn(t('Ask about this page','اسألي عن الصفحة'),'ask(chapters["'+k+'"]['+unit+'][3+s.ar])'))
let img=source?'<a href="local/'+k+'-'+n+'.jpg" target="_blank" rel="noopener"><img class="original" alt="'+esc(source.name)+' p.'+n+'" src="local/'+k+'-'+n+'.jpg"></a><a class="btn pdfZoom" target="_blank" rel="noopener" href="'+url(refs.indexOf(source))+'#page='+n+'&zoom=page-width">'+t('Open full-resolution PDF','كبّري السلايد في الـ PDF')+'</a><small dir="auto">'+esc(source.name)+' · p.'+n+'</small><details><summary>'+t('Extracted text · check equations in image','النص المستخرج · راجعي المعادلات من الصورة')+'</summary>'+pre(raw)+'</details>':''
let relatedQ=bank.filter(q=>q.ref>=g[0]&&q.ref<=end&&q.i===i&&!l)
let exercise=relatedQ.length?question(relatedQ.find(q=>q.ref===n)||relatedQ[0]):''
let nextLab=l?related[i]-1:i
return '<section class="card study">'+controls+bar(n/max)+'<details><summary>'+t('Chapter contents','فهرس الشرح')+'</summary><nav class="toc">'+nodes+'</nav></details><div class="spread"><div>'+guideCard(k,n)+img+'</div><article><small>'+t('Explanation · pp. ','شرح الصفحات ')+g[0]+'–'+end+'</small><h2>'+g[1+s.ar]+'</h2><p class="big">'+g[3+s.ar]+'</p>'+pageNote(k,n)+visualExample(k,n)+row(link('4/'+nextLab,title(4)),source?'<a class="btn" href="local/'+k+'.zip?v=17" download>↓ '+k+'.zip</a>':'')+'</article></div>'+(l?solutionView(i):'')+exercise+'</section>'
}
function pageNote(k,n){let entry=window.notesByPage?.[k]?.[n-1];return entry?'<div class="tip"><strong>'+t('On this page','في الصفحة دي')+'</strong><p>'+esc(entry[s.ar])+'</p></div>':''}
function crossLinks(){
 for(let a of document.querySelectorAll('a[href^="#"]')){
 let m=a.getAttribute('href').match(/^#([23])\/(\d+)(?:\/.*)?$/)
 if(m&&(+m[1]!==page||+m[2]!==id))a.href=pageFile(m[1]==='3',+m[2])+a.getAttribute('href')
 }
}



function visualTopic(k,n){
 if(k==='L6'&&n===34||k==='L8'&&[7,45,46].includes(n))return 'branchCheck'
 if(k==='P4'&&n===2)return 'shift'
 if(k==='P9'&&n===4)return 'baseline'
 if(k==='L9'&&n>=33&&n<=35)return 'multiplyTime'
 const i=+k.slice(1),lab=k.startsWith('P')
 if(lab)return ['bits','time','bus',n===3?'shift':'alu','loop',n===3?'loop':n===2?'shift':'bits','array','address','pipe','call'][i-1]
 return ['memory','time',n<21?'swap':n<31?'bus':'alu',n<15?'alu':n<21?'shift':'format',n<15?'loop':'format','address',n<14?'array':'path','path',n<12?'fetch':'pipe',n<9?'interrupt':n<28?'parallel':'cache'][i-1]
}
function visualExample(k,n){
 const key=k==='L9'&&n>=12&&n!==29&&![31,32,33,34,35].includes(n)?'lecturePipe':(k==='P9'&&n===3||k==='L9'&&(n===31||n===32))?'shortPipe':visualTopic(k,n)
 return '<details class="illustrate" open><summary>'+glyph(4)+t('Try a visual example','جرّبيها بالرسم')+'</summary><button class="expandViz" onclick="zoomExample(this)">⛶ '+t('Expand diagram','كبّري الرسمة')+'</button><div class="example" data-key="'+key+'">'+visualFrame(key,0)+'</div></details>'
}
function changeFrame(el,index){
 let area=el.closest('.example'),key=area.dataset.key
 area.innerHTML=visualFrame(key,index);mixText(area)
 area.querySelector('[aria-pressed="true"]').focus({preventScroll:true})
}
function visualFrame(key,index){
 let names,diagram,reason
 const route=(labels,on)=>'<div class="vRoute" dir="ltr">'+labels.map((x,j)=>'<span class="'+(on===j?'vActive':'')+'">'+x+'</span>').join('<i>→</i>')+'</div>'
 const bits=(v,hot=-1)=>'<div class="vBits" dir="ltr">'+v.split('').map((x,i)=>'<b class="'+(hot===i?'vActive':x==='1'?'vOne':'')+'">'+x+'</b>').join('')+'</div>'
 const set=(a,b,c)=>{names=a;diagram=b;reason=c}
 const j=index
 switch(key){
 case 'branchCheck':{
 const equal=j===1
 set(['5 ≠ 3','5 = 5'],route(['PC = 208','PC + 4 = 212',equal?'Zero = 1':'Zero = 0','PC = '+(equal?224:212)],3)+'<div class="vMath">Target = 212 + 3 × 4 = 224</div>',equal?t('Change the second operand to 5. Now beq takes the branch.','غيّرنا القيمة التانية لـ 5، فدلوقتي الشرط اتحقق وهنروح للهدف.'):t('These are the values in the slide. The target exists but beq does not take it.','دي قيم السلايد. حسبنا الهدف، بس مش هنروح له عشان القيم مختلفة.'));break}
 case 'baseline':{
 const base=j?105:100
 set(['100 ns','105 ns'],route([base+' × 100 ns','÷ 4635 ns',(base*100/4635).toFixed(2)+'×'],2)+'<div class="vMath">Limit = '+base+' / 45 ≈ '+(base/45).toFixed(2)+'×</div>',j?t('Parts c and d include the 5 ns transfer.','هنا حسبنا زمن النقل زي الجزئين c وd.'):t('Part b removes the 5 ns transfer.','هنا شيلنا زمن النقل زي الجزء b.'));break}
 case 'multiplyTime':{
 const count=[1,10,100][j]
 set(['1','10','100'],route([count+' × 85 ns','÷ '+((count+3)*35)+' ns',(85*count/((count+3)*35)).toFixed(3)+'×'],2),t('Four stages. Compare n × 85 with (n + 3) × 35. The limit is 85/35.','عندنا 4 مراحل. بنضيف 3 دورات لعدد المهام عشان نملا الـ pipeline. الحد الأقصى 85 على 35.'));break}
 case 'memory':{
 let states=[[50,80,30],[50,80,30],[50,70,30]]
 set(['Read 200','Read 300','Write 70'],route(j===2?['MDR = 70','Write','M[300]']:['MAR = '+(j?300:200),'Read','MDR = '+(j?80:50)],2)+'<div class="cells" dir="ltr">'+states[j].map((x,h)=>'<div class="'+(h===(j?1:0)?'vActive':'')+'"><small>@'+[200,300,400][h]+'</small>'+x+'</div>').join('')+'</div>',j===2?t('Only the cell at address 300 changes. MDR supplies its new value.','بصي على العنوان 300. لما عملنا Write، خدنا القيمة 70 من الـ MDR وحطّيناها مكان 80. باقي الذاكرة زي ما هي.'):t('The address selects the highlighted cell. Reading copies the value without changing it.','الـ MAR بيحدّد عنوان الخانة اللي هنقراها. الـ MDR بياخد نسخة من قيمتها، والقيمة الأصلية بتفضل في مكانها.'));break}
 case 'bits':case 'shift':case 'alu':{
 const a=key==='bits'?['11110011','00000001','00000001']:key==='shift'?['10100101','01001010','01010010','11010010','11010010']:['0101','0011','1100','0010']
 const labels=key==='bits'?['0xF3','Mask 1','AND']:key==='shift'?['Input','SLL','SRL','SRA','ROR']:['A = 5','B = 3','NOT B','A − B']
 const text=key==='bits'?[t('243 is the original byte.','القيمة الأصلية ٢٤٣.'),t('Only bit zero is selected.','اختاري آخر بت بس.'),t('243 AND 1 = 1, so 243 is odd.','الناتج واحد، يبقى ٢٤٣ فردي.')]:key==='shift'?[t('Each operation starts from this same byte.','كل اختيار بيبدأ من البايت ده.'),t('Drop the high bit. Insert zero on the right.','شيلي أول بت ودخلي صفر يمين.'),t('Insert zero on the left.','دخلي صفر على الشمال.'),t('Repeat the sign bit on the left.','كرري بت الإشارة على الشمال.'),t('The outgoing low one returns on the left.','الواحد اللي خرج من اليمين رجع شمال.')]:[t('Start with four bits.','هنشتغل على أربع بتات.'),t('This is the value to subtract.','ده العدد اللي هنطرحه.'),t('Invert every bit of B.','اقلبي كل بت في B.'),t('0101 + 1100 + 1 = 10010. Keep the low four bits.','زودي الواحد بعد القلب واجمعي. خدي آخر أربع بتات من 10010.')]
 set(labels,(j?bits(a[0])+'<div class="vDown">↓ '+labels[j]+'</div>':'')+bits(a[j],key==='bits'?7:-1),text[j]);break}
 case 'time':{
 let x=[1,2,10,100][j],time=20+80/x
 set(['1×','2×','10×','100×'],'<div class="speed" dir="ltr"><i></i><b style="width:'+80/x+'%"></b></div><div class="vMath">20 + 80 / '+x+' = '+time+' s</div>',t('Orange stays fixed at 20 seconds. Only the blue part gets faster. Overall speedup is ','الجزء البرتقالي بياخد 20 ثانية مهما سرّعنا الجزء الأزرق. عشان نجيب الـ speedup، بنقسم الوقت القديم على الجديد. الناتج ')+(100/time).toFixed(2)+'×');break}
 case 'swap':set(['Before','Clock ↑'],route(['R1 = '+(j?3:8),'R2 = '+(j?8:3)],j?1:0).replace('→','⇄'),t('R1 ← R2 and R2 ← R1 sample old values on the same clock edge.','تخيّلي إننا صوّرنا القيم قبل الـ clock edge. كل register بياخد قيمة التاني من الصورة دي، فالقيم بتتبدّل من غير ما نضيّع واحدة منهم.'));break
 case 'bus':set(['00','01','10','11'],route(['ABCD'[j]+' = '+[6,3,5,9][j],'4:1 MUX','Bus = '+[6,3,5,9][j]],0),t('Two select bits pick one source. Changing the selector leaves every source intact.','بتّين اختيار بيحددوا المصدر. تغيير الاختيار مش بيغيّر قيمة أي مصدر.'));break
 case 'format':{
 let fields=[['op 6','rs 5','rt 5','rd 5','sh 5','fn 6'],['op 6','rs 5','rt 5','imm 16'],['op 6','target 26']][j]
 set(['R','I','J'],'<div dir="ltr" class="fieldMap">'+fields.map(f=>'<span style="flex:'+f.split(' ')[1]+'">'+f.replace(' ','<br>')+'</span>').join('')+'</div><div class="vMath">'+['add $s2, $s0, $s1','addi $s1, $s0, 20','j 1024'][j]+'</div>',[t('rd receives the result. funct selects add.','rd تستقبل الناتج وfunct تحدد الجمع.'),t('rt is the destination. The low 16 bits hold 20.','rt الوجهة وآخر ١٦ بت فيها ٢٠.'),t('1024 / 4 = 256 fits the 26-bit target field.','العنوان ١٠٢٤ على ٤ يخزّن ٢٥٦ في حقل الهدف.')][j]);break}
 case 'loop':set(['i=1','i=2','i=3','i=4'],route(['sum = '+[0,1,3,6][j],j===3?'exit':'+ '+(j+1),'sum = '+[1,3,6,6][j]],2),t('For i=1 through 3, add i once per pass. At i=4 the test fails.','بنجمع i من واحد لتلاتة. أول ما توصل أربعة بنخرج من غير جمع.'));break
 case 'array':set(['A[0]','A[1]','A[2]','A[3]'],'<div class="cells" dir="ltr">'+[5,3,2,10].map((v,h)=>'<div class="'+(j===h?'vActive':'')+'"><small>@'+(1000+4*h)+'</small>'+v+'</div>').join('')+'</div><div class="vMath">lw $t0, '+4*j+'($s0) → '+[5,3,2,10][j]+'</div>',t('Base = 1000. Each new word advances the address by four bytes.','الأساس ١٠٠٠. كل كلمة جديدة بتزوّد العنوان أربعة بايت.'));break
 case 'address':set(['Direct','Indirect','Indexed'],route([['A = 300','EA = 300','M[300] = 140'],['A = 300','EA = M[300] = 140','M[140] = 9'],['R3 = 105','EA = 300 + 105','M[405] = 7']][j],1),t('The highlighted step is the effective address. Stop here if the question asks only for EA.','الجزء الملوّن هو العنوان الفعلي. لو السؤال طالب EA بس وقفي هنا.'));break
 case 'path':set(['add','lw','sw','beq'],route([['R[rs] + R[rt]','ALU','rd'],['Base + 8','Memory read','rt'],['rt','Memory write','M[base+8]'],['rs − rt','Zero = 1','Branch target']][j],1),[t('Write the ALU output to rd.','اكتبي ناتج الحساب في rd.'),t('Memory provides the value written to rt.','القيمة اللي هتتكتب في rt جاية من الذاكرة.'),t('The ALU supplies the address. rt supplies data. RegWrite is off.','العنوان من ALU والقيمة من rt وكتابة الريجيستر مقفولة.'),t('Equal operands give Zero=1. With beq this selects the target.','لما القيم تتساوى Zero بواحد فتعليمة beq تاخد الفرع.')][j]);break
 case 'fetch':case 'interrupt':case 'call':{
 let a=key==='fetch'?['PC','Fetch','Decode','Execute']:key==='interrupt'?['Run','Save','ISR','Restore']:['jal','Function','jr $ra','Caller']
 let info=key==='fetch'?[['PC selects address 200.','العنوان الحالي ٢٠٠.'],['IR receives the instruction. Sequential PC becomes 204.','التعليمة تروح IR والتالي ٢٠٤.'],['Read source registers and decode the opcode.','اقري المصادر وفكي الأمر.'],['Apply the operation to the selected operands.','نفذي العملية على المدخلات.']]:key==='interrupt'?[['An event requests attention.','حدث طلب خدمة.'],['Preserve the return point and required state.','احفظي مكان الرجوع والحالة.'],['Handle the event.','نفذي خدمة المقاطعة.'],['Recover state and resume the interrupted code.','استرجعي الحالة وكملي الكود.']]:[['Save the return address in $ra.','احفظي عنوان الرجوع في $ra.'],['(5+3)−(4+1) gives $v0=3.','الفرق بين المجموعين ٣ في $v0.'],['Jump to the saved return address.','ارجعي لمكان الاستدعاء بعد الأمر.'],['Double the returned 3 to obtain 6.','ضاعفي التلاتة تطلع ستة.']]
 set(a,route(a,j),t(...info[j]));break}
 case 'shortPipe':case 'lecturePipe':{
 const four=key==='shortPipe',stages=four?['IF','ID','EX','WB']:['IF','ID','MEM','EX','WB']
 const count=four?[3,5][j]:[2,2,2][j],delay=!four&&j===1?1:0
 const rows=Array.from({length:count},(_,i)=>Array(i+(i?delay:0)).fill('').concat(stages))
 if(delay)rows[1][1]='NOP'
 const labels=four?[t('3 instructions','٣ تعليمات'),t('5 instructions','٥ تعليمات')]:[t('Independent','مستقلة'),'NOP','Forwarding']
 const reason=four?t('The question specifies four stages. Cycles = 4 + '+count+' − 1 = '+(count+3)+'.','السؤال محدد أربع مراحل. زوّدي 3 على عدد التعليمات عشان تعرفي عدد الدورات.'):j===1?t('One NOP delays I2. I1 writes in the first half of cycle 5 and I2 reads in the second half.','الـ NOP أخّرت I2 دورة. في الدورة الخامسة الأولى بتكتب في النصف الأول والتانية بتقرأ في النصف التاني.'):j===2?t('Slide 47 assumes EX produces the result in the first half of cycle 4. Forward it to operand fetch in the second half.','سلايد 47 بيفترض إن EX بتطلّع النتيجة في أول نص من الدورة الرابعة. بنوصلها لمرحلة جلب البيانات في النص التاني.'):t('In this lecture MEM is operand fetch, before EX. The classic MIPS example uses a different order.','في نموذج المحاضرة MEM معناها جلب البيانات قبل EX. خدي ترتيب المراحل من السؤال.')
 set(labels,'<div class="timingModel" dir="ltr">'+stages.join(' → ')+'</div><div class="screen"><table><tr><th></th>'+rows.at(-1).map((_,i)=>'<th>'+(i+1)+'</th>').join('')+'</tr>'+rows.map((r,i)=>'<tr><th>I'+(i+1)+'</th>'+r.map((x,h)=>'<td class="'+(x==='NOP'?'wait':j===2&&h===3?'lit':'')+'">'+x+'</td>').join('')+'</tr>').join('')+'</table></div>',reason);break}
 case 'pipe':{
 let rows=[['IF','ID','EX','MEM','WB'],['','IF','ID',...(j?['stall']:[]),'EX','MEM','WB']]
 set([t('Independent','مستقلة'),t('Load-use','بعد التحميل')],'<div class="timingModel" dir="ltr">Classic MIPS · IF → ID → EX → MEM → WB</div><div class="screen"><table><tr><th></th>'+rows[1].map((_,i)=>'<th>'+(i+1)+'</th>').join('')+'</tr>'+rows.map((r,i)=>'<tr><th>I'+(i+1)+'</th>'+r.map(x=>'<td class="'+(x==='stall'?'wait':x==='EX'?'lit':'')+'">'+x+'</td>').join('')+'</tr>').join('')+'</table></div>',j?t('With forwarding, I2 waits one cycle for the load result at the end of MEM.','بصي على الـ stall بالبرتقالي. التعليمة التانية محتاجة نتيجة الـ load، ودي مش بتجهز غير آخر مرحلة MEM. عشان كده بنستنى cycle واحدة حتى مع الـ forwarding.'):t('Five stages, two independent instructions. The second finishes in cycle six.','اقري الجدول من الشمال لليمين. كل عمود بيمثّل cycle واحدة. التعليمة التانية بدأت بعد الأولى على طول، فالاتنين خلصوا في 6 cycles بدل 10.'));break}
 case 'parallel':set(['SISD','SIMD','MISD','MIMD'],route([j>1?'Many instructions':'One instruction',j%2?'Many data streams':'One data stream'],j%2),t('Count instruction streams first, then data streams.','عدّي مسارات الأوامر الأول وبعدها مسارات البيانات.'));break
 case 'cache':set(['① A','② B','③ A','④ C'],route(['Request '+ 'ABAC'[j],j===2?'HIT':'MISS',['1 / 1','2 / 2','2 / 3','3 / 4'][j]+' misses'],1),t('Two lines, initially empty. A and C share a line, B occupies the other. Only the third access hits.','سطرين فاضيين. A وC على نفس السطر وB على التاني. الطلب التالت بس هو اللي لقى البلوك.'));break
 }
 return '<div class="vizPick">'+names.map((x,h)=>'<button aria-pressed="'+(j===h)+'" onclick="changeFrame(this,'+h+')">'+x+'</button>').join('')+'</div><div aria-live="polite"><div class="vCanvas">'+diagram+'</div><p>'+reason+'</p></div>'
}

function mixText(root){
 if(!s.ar)return
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
 const nodes=[]
 while(walker.nextNode()){
  const n=walker.currentNode
  if(!n.parentElement.closest('bdi,pre,code,svg,select,textarea,script,style,[dir=ltr],.screen,.vCanvas')&&/[ء-ي]/.test(n.data)&&/[A-Za-z]/.test(n.data))nodes.push(n)
 }
 const token=/([A-Za-z$][A-Za-z0-9_$]*(?:[.][A-Za-z0-9]+)*(?:[ \t]+(?:[A-Za-z$][\w$]*|[0-9]+|[+=<>→←×*\/-](?=\s*[A-Za-z0-9$])))*)/g
 for(const n of nodes)n.replaceWith(...n.data.split(token).map((v,i)=>{
  if(!(i%2))return v
  const b=document.createElement('bdi');b.dir='ltr';b.textContent=v;return b
 }))
}
function zoomExample(button){
 const box=button.nextElementSibling
 const modal=document.createElement('dialog')
 modal.className='largeDiagram'
 const close=document.createElement('button')
 close.textContent=t('× Close','× إغلاق')
 close.onclick=()=>modal.close()
 modal.append(close,box);document.body.append(modal)
 modal.onclose=()=>{button.after(box);modal.remove();button.focus({preventScroll:true})}
 modal.showModal()
}

const figMap={
 L1:{1:'0 2 1',10:'2 0',11:'3 4 5',14:'6 7 5',18:'9 10',21:'6 7',26:'5 56'},
 L2:{1:'B53 B54',5:'B54 B53',12:'B55 B54',15:'B61 B55',19:'B56 B68'},
 L3:{1:'3 1',7:'1 3',9:'4 3',12:'4 8',15:'6 7',19:'5 2',21:'8 9 10',25:'10 11 12',30:'12 20',31:'13 14',34:'15 16 17 18 19'},
 L4:{1:'22 23 14',5:'23 22 24',10:'22 23',14:'25 43',16:'26 28 30 32 34 36 27 29 31 33 35 37',18:'42 43',21:'43 56',26:'54 55',30:'2 56'},
 L5:{1:'56 54 55',7:'54 55',12:'52 53',15:'54 55 66',21:'55 54',23:'66 65',24:'54 55',28:'56 52 53'},
 L6:{1:'57 58 59',9:'58 59 60 61 62 63 64',16:'60 61 62',20:'62 63 64',26:'63 64 61',29:'64 65',30:'54 55 66',31:'65 66 B49',35:'66 65'},
 L7:{1:'B1 B2 B17',8:'54 55 B3',14:'B11 B5 B3',19:'B4 B5',25:'B6 B7',28:'B8 B9 B10',31:'B12 B13 B14 B15',35:'B11 B10 B19'},
 L8:{1:'B11 B19',7:'65 B20',9:'B3 B4 B5',16:'B6 B7',23:'B8 B9 B10',26:'B19 B11',33:'B12 B19',36:'B13 B19',39:'B14 B48',42:'B15 B46 B47',45:'65 B20 B49',47:'B20 B49',49:'B21 66',52:'B19 B20',56:'B50 B49'},
 L9:{1:'B23 B24 B5',12:'B57 B0',20:'B57 B65',29:'B65 B57',30:'B63 B57',31:'B64 B58',33:'B25 B33',36:'B27 B28 B51',40:'B28 B29 B30 B52',41:'B27 B28',43:'B26 B31 B32',45:'B29 B30 B28',47:'B30 B29 B28',48:'B32 B31'},
 L10:{1:'B34 B23',9:'B0 56',13:'B35 B36 B37 B38',17:'B35 B36 B37 B38',24:'B36 B38',28:'B39 B40',32:'B40 B39'},
 P1:{1:'38 39 40 41',2:'25 13',3:'9 10'},P2:{1:'B54 B53',2:'B66 B55',3:'B67 B61',4:'B68 B56'},
 P3:{1:'4 3',2:'20 11 67 B42',3:'16 17 18 19 21'},
 P4:{1:'44 24 45 23',2:'42 26 28',3:'46 47 48 49 50 51'},
 P5:{1:'52 65',2:'53 72',3:'53 52'},P6:{1:'B16 25',2:'68 69 70 71 75 76 77 78',3:'B62 72 53'},
 P7:{1:'B17 B1 B2',2:'B18 B17'},P8:{1:'B22 B44 63',2:'64 65',3:'54 55 73'},
 P9:{1:'B57 B0 B25',2:'B63 B57',3:'B58 B59 B33',4:'B60 B33'},P10:{1:'B41 66'}
}
function guideCard(k,n){
 const map=figMap[k]||{}
 const ids=(map[Object.keys(map).filter(x=>+x<=n).pop()]||'0').split(' ')
 const options=ls=>ls.map(id=>'<option value="'+id+'">'+esc(getGuide(id).title)+'</option>').join('')
 return '<section class="guideCard"><div class="guideHead"><strong>'+t('Diagram lab','افهميها بالرسم')+'</strong><button onclick="guideZoom(this)">⛶ '+t('Expand','تكبير')+'</button></div><select dir="ltr" aria-label="Diagram" onchange="guideSwap(this)">'+(k?'<optgroup label="'+t('Related diagrams','رسومات مرتبطة بالدرس')+'">'+options(ids)+'</optgroup>':'')+guideSets.map((set,h)=>'<optgroup label="'+t('Guide part ','الجزء ')+(h+1)+'">'+options(set.list.map((x,i)=>(h?'B':'')+i))+'</optgroup>').join('')+'</select><div class="guideStage">'+guideBody(ids[0])+'</div></section>'
}
function getGuide(id){return guideSets[+id.startsWith('B')].list[parseInt(id.replace('B',''))]}
function guideBody(id,step=0){
 const group=guideSets[+id.startsWith('B')],f=getGuide(id)
 const css='svg{--bg:white;--ink:#151b29;--mut:#475566;--red:#c42118;--slate:#216d92;--gold:#955900;--panel:#e4edf4;--regf:#dcefd5;--fieldf:#ffedb9;--newf:#ffdbd9;--line:#a4afbc;background:white}'+group.css+(step?'g[data-s]{visibility:hidden}'+Array.from({length:step},(_,i)=>'g[data-s="'+(i+1)+'"]{visibility:visible}').join('')+'g[data-s="'+step+'"] :is(rect,path,ellipse){stroke-width:2.7}':'')
 const svg=f.svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replace('>','><style>'+css+'</style>'+group.defs)
 const w=+svg.match(/viewBox="[^ ]+ [^ ]+ ([\d.]+)/)[1]
 const height=+svg.match(/viewBox="[^ ]+ [^ ]+ [^ ]+ ([\d.]+)/)[1]
 let controls=''
 if(f.max>1)controls='<div class="guideSteps" dir="ltr">'+[0,...Array.from({length:f.max},(_,i)=>i+1)].map(i=>'<button aria-pressed="'+(step===i)+'" onclick="guideSwap(this,'+i+')">'+(i||t('All','الكل'))+'</button>').join('')+'</div>'
 const hints={
 '2':['الـ CPU هيجيب التعليمة من الـ Memory. ركّزي على مكان 1 + 4.','هنحط 1 في R1 و4 في R2 عشان نجهّزهم للجمع.','الـ Control Unit بتبعت إشارات تحدد مين يشتغل وإمتى.','الـ ALU بتاخد القيمتين من R1 وR2 وتجمعهم.','الناتج 5 بيروح لـ R3. لسه ما كتبناهوش في الذاكرة.','آخر خطوة إننا نكتب الـ 5 من R3 في الـ Memory.'],
 }
 const note=s.ar&&step&&f.arSteps?f.arSteps[step-1]:s.ar&&!step&&f.ar?f.ar:s.ar&&id==='2'&&step?hints[id][step-1]:s.ar&&id==='B14'?'اتبعي الخط الأزرق. الـ ALU بتحسب العنوان، والـ Data Memory بتطلع القيمة اللي هتتكتب في الـ register.':step?f.steps[step-1]||f.caption:f.caption
 return (f.model?'<strong dir="ltr" class="timingModel">'+f.model+'</strong>':'')+controls+'<div class="guidePaper" dir="ltr"><img alt="'+esc(f.title)+'" style="--natural:'+Math.round(w*1.25)+'px;--fit:'+(60*w/height)+'dvh" src="data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)+'"></div><div class="guideTools"><button onclick="guideSize(this,0.8)" aria-label="Zoom out">−</button><button onclick="guideSize(this,0)">'+t('Fit','عرض كامل')+'</button><button onclick="guideSize(this,1.25)" aria-label="Zoom in">+</button></div>'+(f.result?'<div class="timingModel" dir="ltr">'+f.result+'</div>':'')+(note?'<p dir="auto">'+esc(note)+'</p>':'')
}
function guideSwap(el,i=0){
 const box=el.closest('.guideCard'),stage=box.querySelector('.guideStage'),old=stage.querySelector('.guidePaper'),left=old.scrollLeft,scale=old.firstChild.style.width
 stage.innerHTML=guideBody(box.querySelector('select').value,i)
 mixText(stage);if(el.tagName==='BUTTON'){const paper=stage.querySelector('.guidePaper');paper.firstChild.style.width=scale;paper.scrollLeft=left;stage.querySelector('[aria-pressed=true]').focus({preventScroll:true})}
}
function guideSize(el,factor){
 const img=el.closest('.guideStage').querySelector('img')
 img.style.width=factor?Math.max(180,Math.min(3500,img.clientWidth*factor))+'px':'min(100%, var(--fit))'
}
function guideZoom(el){
 const card=el.closest('.guideCard'),slot=document.createComment('diagram'),modal=document.createElement('dialog')
 if(card.parentElement.classList.contains('guideModal'))return card.parentElement.close()
 card.before(slot);modal.className='guideModal';modal.append(card);document.body.append(modal)
 const before=el.textContent;el.textContent=t('× Close','× إغلاق')
 modal.onclose=()=>{slot.replaceWith(card);el.textContent=before;modal.remove();el.focus({preventScroll:true})}
 modal.showModal()
}
