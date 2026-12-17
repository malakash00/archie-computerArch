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
return '<section class="card study">'+controls+bar(n/max)+'<details><summary>'+t('Chapter contents','فهرس الشرح')+'</summary><nav class="toc">'+nodes+'</nav></details><div class="spread"><div>'+img+'</div><article><small>'+t('Explanation · pp. ','شرح الصفحات ')+g[0]+'–'+end+'</small><h2>'+g[1+s.ar]+'</h2><p class="big">'+g[3+s.ar]+'</p>'+pageNote(k,n)+visualExample(k,n)+row(link('4/'+nextLab,title(4)),source?'<a class="btn" href="local/'+k+'.zip" download>↓ '+k+'.zip</a>':'')+'</article></div>'+(l?solutionView(i):'')+exercise+'</section>'
}
function pageNote(k,n){let entry=window.notesByPage?.[k]?.[n-1];return entry?'<div class="tip"><strong>'+t('On this page','في الصفحة دي')+'</strong><p>'+esc(entry[s.ar])+'</p></div>':''}
function crossLinks(){
 for(let a of document.querySelectorAll('a[href^="#"]')){
 let m=a.getAttribute('href').match(/^#([23])\/(\d+)(?:\/.*)?$/)
 if(m&&(+m[1]!==page||+m[2]!==id))a.href=pageFile(m[1]==='3',+m[2])+a.getAttribute('href')
 }
}



function visualTopic(k,n){
 const i=+k.slice(1),lab=k.startsWith('P')
 if(lab)return ['bits','time','bus',n===3?'shift':'alu','loop',n===3?'loop':n===2?'shift':'bits','array','address','pipe','call'][i-1]
 return ['memory','time',n<21?'swap':n<31?'bus':'alu',n<15?'alu':n<21?'shift':'format',n<15?'loop':'format','address',n<14?'array':'path','path',n<12?'fetch':'pipe',n<9?'interrupt':n<28?'parallel':'cache'][i-1]
}
function visualExample(k,n){
 const key=visualTopic(k,n)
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
 case 'pipe':{
 let rows=[['IF','ID','EX','MEM','WB'],['','IF','ID',...(j?['stall']:[]),'EX','MEM','WB']]
 set([t('Independent','مستقلة'),t('Load-use','بعد التحميل')],'<div class="screen"><table><tr><th></th>'+rows[1].map((_,i)=>'<th>'+(i+1)+'</th>').join('')+'</tr>'+rows.map((r,i)=>'<tr><th>I'+(i+1)+'</th>'+r.map(x=>'<td class="'+(x==='stall'?'wait':x==='EX'?'lit':'')+'">'+x+'</td>').join('')+'</tr>').join('')+'</table></div>',j?t('With forwarding, I2 waits one cycle for the load result at the end of MEM.','بصي على الـ stall بالبرتقالي. التعليمة التانية محتاجة نتيجة الـ load، ودي مش بتجهز غير آخر مرحلة MEM. عشان كده بنستنى cycle واحدة حتى مع الـ forwarding.'):t('Five stages, two independent instructions. The second finishes in cycle six.','اقري الجدول من الشمال لليمين. كل عمود بيمثّل cycle واحدة. التعليمة التانية بدأت بعد الأولى على طول، فالاتنين خلصوا في 6 cycles بدل 10.'));break}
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
