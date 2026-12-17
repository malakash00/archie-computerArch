const demos=[
'li $s0, 0\nli $t0, 1\nloop: add $s0, $s0, $t0\naddi $t0, $t0, 1\nslti $t1, $t0, 6\nbne $t1, $zero, loop\nmove $a0, $s0\nli $v0, 1\nsyscall\nli $v0, 10\nsyscall',
'li $a0, 5\njal twice\nmove $a0, $v0\nli $v0, 1\nsyscall\nli $v0, 10\nsyscall\ntwice: addi $sp, $sp, -4\nsw $ra, 0($sp)\njal double\nlw $ra, 0($sp)\naddi $sp, $sp, 4\njr $ra\ndouble: add $v0, $a0, $a0\njr $ra',
'li $s0, 1024\nli $t1, 8\nsw $t1, 4($s0)\nlw $t0, 4($s0)\nsll $v0, $t0, 2',
...worked.slice(4,6).map(x=>x[0]),worked[9][0]]
function mipsFrames(src){
 const names='zero at v0 v1 a0 a1 a2 a3 t0 t1 t2 t3 t4 t5 t6 t7 s0 s1 s2 s3 s4 s5 s6 s7 t8 t9 k0 k1 gp sp fp ra'.split(' ').map(n=>'$'+n)
 let labels=new Map(),program=[],r={$zero:0,$sp:2147479548},mem={},pc=0,frames=[],output='',base=0x400000
 const fail=x=>{throw Error(String(x))},reg=k=>names.includes(k)?k:fail(k),read=k=>r[reg(k)]??fail(k+' ?'),imm=(k,lo=-32768,hi=32767)=>Number.isInteger(+k)&&+k>=lo&&+k<=hi?+k:fail(k),dest=k=>labels.get(k)??fail(k),write=(k,v)=>{reg(k);if(k!=='$zero')r[k]=v|0}
 for(let line of src.split('\n')){
  let code=line.split('#')[0].trim(),m=code.match(/^(\w+):/)
  if(m){if(labels.has(m[1]))fail(m[1]);labels.set(m[1],program.length);code=code.slice(m[0].length).trim()}
  if(code&&!/^(\.text|\.globl main)$/.test(code))program.push(code)
 }
 if(!program.length)fail('Empty')
 pc=labels.get('main')??0
 while(pc<program.length){
  if(frames.length>=1500)fail('1500 steps · check loop')
  let line=program[pc],address=base+pc*4,[op,d,x,y,...more]=line.split(/[\s,()]+/).filter(Boolean),info,old={...r}
  pc++
  let count=({nop:0,syscall:0,j:1,jal:1,jr:1,move:2,li:2})[op]??3
  if(more.length||[d,x,y].filter(Boolean).length!==count)fail(line)
  if(op==='li')write(d,imm(x,-2147483648,4294967295))
  else if(op==='move')write(d,read(x))
  else if(op==='nop')info=t('No state change','مفيش تغيير في البيانات')
  else if(op==='j'||op==='jal'){if(op==='jal')write('$ra',base+4*pc);pc=dest(d);info=t('Jump to ','اقفزي لـ ')+d}
  else if(op==='jr'){pc=(read(d)-base)/4;if(!Number.isInteger(pc)||pc<0||pc>program.length)fail(line);info=t('Resume caller','ارجعي للمستدعي')}
  else if(['beq','bne','bgt','blt','ble','bge'].includes(op)){
   let a=read(d),b=read(x),target=dest(y),take={beq:a===b,bne:a!==b,bgt:a>b,blt:a<b,ble:a<=b,bge:a>=b}[op]
   if(take)pc=target;info=a+' / '+b+' · '+(take?t('taken','الشرط صح'):t('fall through','كملي بالتتابع'))
  }else if(op==='sw'||op==='lw'){
   let a=read(y)+imm(x);if(a%4||a<0||a>4294967295)fail('Alignment '+a)
   if(op==='sw')mem[a]=read(d);else write(d,mem[a]??fail('M['+a+'] ?'))
   info='M['+a+'] = '+mem[a]
  }else if(op==='syscall'){
   if(read('$v0')===10)pc=program.length
   else if(r.$v0===1)output+=read('$a0');else fail('syscall 1 / 10')
   info='stdout = '+output
  }else{
   const a=read(x),b=['addi','slti'].includes(op)?imm(y):['andi','ori','xori'].includes(op)?imm(y,0,65535):['sll','sra','srl'].includes(op)?imm(y,0,31):read(y)
   let value={add:a+b,addi:a+b,sub:a-b,mul:Math.imul(a,b),slt:+(a<b),slti:+(a<b),and:a&b,andi:a&b,or:a|b,ori:a|b,nor:~(a|b),xor:a^b,xori:a^b,sll:a<<b,sllv:a<<b,srl:a>>>b,sra:a>>b}[op]
   if(!Number.isInteger(value))fail(op)
   if(['add','addi','sub'].includes(op)&&(value>2147483647||value< -2147483648))fail('Overflow')
   write(d,value);info=a+' '+op+' '+b+' → '+r[d]
  }
  let changes=Object.keys(r).filter(k=>old[k]!==r[k]).map(k=>k+' = '+r[k])
  frames.push({line,info:[info,...changes].filter(Boolean).join(' · ')||t('Same value','نفس القيمة'),r:{...r},mem:{...mem},output,address,next:base+pc*4})
 }
 return frames
}
let scene=[],frame=0,auto,kind=0
function bench(i){
 kind=i===8?1:i===9?2:i===7||i===6?0:3
 return card(t('Interactive lab','المعمل التفاعلي'),row(...['Datapath','Pipeline','Cache','MIPS'].map((v,j)=>btn(v,'setupBench('+j+')')))+'<div id="params"></div><div id="stage" aria-live="polite"></div>'+row(btn('⏮','paint(0)'),btn('◀','paint(frame-1)'),btn(t('Play','شغّلي'),'animateBench()','primary'),btn(t('Pause','وقفي'),'clearInterval(auto)'),btn('▶|','paint(frame+1)'),'<select id="pace" aria-label="Speed"><option value="900">1×</option><option value="450">2×</option><option value="1800">0.5×</option></select>'))
}
function setupBench(k){
 clearInterval(auto);kind=k
 let number=(id,v,name)=>'<label>'+name+' <input id="'+id+'" type="number" value="'+v+'" style="width:105px"></label>'
 $('#params').innerHTML='<br>'+[
 row('<select id="op" aria-label="Instruction"><option>lw</option><option>sw</option><option>add</option><option>beq</option></select>',number('rs',100,'rs'),number('rt',8,'rt'),number('offset',4,'imm'),number('word',72,'M[EA]')),
 '<p>'+t('Classic MIPS with forwarding: IF → ID → EX → MEM → WB. Unlike the operand-fetch model in lecture 9, MEM follows EX. A load result is ready after MEM.','دي محاكاة MIPS التقليدية مع forwarding. هنا EX قبل MEM، عكس مثال جلب البيانات في محاضرة 9. نتيجة التحميل بتجهز بعد MEM.')+'</p><select aria-label="Dependency" id="haz"><option>lw R1,0(R2) → add R3,R1,R4</option><option>add R1,R2,R5 → add R3,R1,R4</option><option>lw R1,0(R2) → add R3,R5,R4</option></select>',
 '<p>'+t('Supplement · direct mapped, one block per line, initially empty. Enter block numbers.','تطبيق إضافي · كل سطر شايل بلوك واحد والكاش فاضي في البداية. اكتبي أرقام البلوكات.')+'</p>'+row(number('lines',4,t('Lines','السطور')),'<input id="blocks" aria-label="Blocks" value="0,1,0,4,0,1">'),
 '<p>'+t('Teaching subset · one slot per instruction, no delay slots. Syscalls 1 and 10. Initialize registers before reading.','نموذج تعليمي · خانة لكل أمر من غير delay slots. بيدعم syscall 1 و10. ادي قيمة للريجيستر قبل ما تقريه.')+'</p><select aria-label="Example" onchange="$(\'#program\').value=demos[this.value];computeBench()">'+choices(['Loop','Stack · jal / jr','Memory','Lab 5','Lab 6','Lab 10'],0)+'</select><textarea id="program" class="codebox" dir="ltr" aria-label="MIPS program">'+esc(demos[0])+'</textarea>'
 ][k]+btn(t('Apply inputs','طبّقي المدخلات'),'computeBench()')
 computeBench()
}
function computeBench(){
 clearInterval(auto);scene=[]
 const num=(x,lo=-32768,hi=32767)=>{let v=$('#'+x).valueAsNumber;if(!Number.isInteger(v)||v<lo||v>hi)throw Error(x+' '+lo+'…'+hi);return v}
 try{
 if(kind===0){
 let a=num('rs'),b=num('rt'),o=num('offset'),w=num('word'),op=$('#op').value,ea=a+o
 if(['lw','sw'].includes(op)&&(ea<0||ea%4))throw Error(t('EA must be nonnegative and word aligned','العنوان لازم يكون موجب أو صفر ويقبل القسمة على ٤'))
 let list=['PC 400','Instruction','Registers','ALU',...(op==='beq'?['PC']:op==='add'?['rd']:op==='lw'?['Memory','rt']:['Memory'])]
 let notes=['PC + 4 = 404',op+' · '+t('decode','فك التعليمة'),'rs='+a+' · rt='+b,op==='beq'?'Zero = '+Number(a===b):op==='add'?a+' + '+b+' = '+(a+b):'EA = '+a+' + '+o+' = '+ea,op==='beq'?'PC = '+(a===b?404+4*o:404):op==='add'?'RegWrite=1 · rd ← '+(a+b):op==='sw'?'MemWrite=1 · M['+ea+'] ← '+b:'MemRead=1 · M['+ea+'] = '+w,'RegWrite=1 · rt ← '+w]
 scene=list.map((_,j)=>'<div class="rig">'+list.map((x,z)=>'<span class="'+(z===j?'now':'')+'">'+x+'</span>').join('')+'</div>'+pre(notes.slice(0,j+1).join('\n')))
 }else if(kind===1){
 let h=$('#haz').selectedIndex,st=h===0,stages=['IF','ID','EX','MEM','WB'],lines=[stages,['', 'IF','ID',...(st?['STALL']:[]),...stages.slice(2)]]
 scene=lines[1].map((_,j)=>'<div class="screen"><table>'+lines.map((line,k)=>'<tr><th>I'+(k+1)+'</th>'+lines[1].map((_,x)=>'<td class="'+(x===j?line[x]==='STALL'?'wait':'lit':'')+'">'+(x<=j?line[x]||'·':'…')+'</td>').join('')+'</tr>').join('')+'</table></div><p>'+[t('Load-use RAW · hold I2 in ID for cycle 4. Forward the loaded word to EX in cycle 5.','التحميل لسه مخلصش، ثبتي التانية في ID الدورة الرابعة وابعتيلها القيمة في EX الخامسة.'),t('Forward the ALU result from EX to the next EX. No stall.','ناتج الحساب يتبعت مباشرة للتنفيذ التالي من غير تعطيل.'),t('Independent reads. No stall.','التانية مش محتاجة النتيجة فمفيش انتظار.')][h]+'</p>')
 }else if(kind===2){
 let n=num('lines',1,16),blocks=$('#blocks').value.trim().split(/[,\s،]+/),slots=Array(n).fill(null),hits=0
 if(blocks.length>100||blocks.some(x=>!/^\d{1,6}$/.test(x)))throw Error('1–100 blocks')
 scene=blocks.map((v,j)=>{let b=+v,k=b%n,hit=slots[k]===b,old=slots[k];if(hit)hits++;slots[k]=b
 return pre(b+' mod '+n+' = '+k+' · '+(hit?'HIT':'MISS')+' · '+(old??'—')+' → '+b)+'<div class="rig">'+slots.map((x,h)=>'<span class="'+(h===k?'now':'')+'">'+h+' ['+(x??'—')+']</span>').join('')+'</div>'+t('Hits','نجاح')+' '+hits+'/'+(j+1)+' · '+pct(hits,j+1)+'%'})
 }else scene=mipsFrames($('#program').value).map(f=>pre(f.address+'  '+f.line+'\n'+f.info+'\nPC → '+f.next+'\n'+JSON.stringify(f.r)+'\nM = '+JSON.stringify(f.mem)+'\nstdout = '+f.output))
 paint(0)
 }catch(e){scene=[];$('#stage').innerHTML=pre(e.message)}
}
function paint(x){if(!scene.length)return;frame=Math.max(0,Math.min(scene.length-1,x));$('#stage').innerHTML='<p>'+(frame+1)+' / '+scene.length+'</p>'+bar((frame+1)*100/scene.length)+scene[frame];if(frame===scene.length-1)clearInterval(auto)}
function animateBench(){clearInterval(auto);if(frame===scene.length-1)paint(0);auto=setInterval(()=>paint(frame+1),+$('#pace').value)}

