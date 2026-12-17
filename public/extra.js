const inputLabels=[['Words','Bytes / word'],['IC (M)','CPI'],['Sources','Bits'],['A','B'],['$t0','$t1'],['PC / 4','Offset'],['Base / 4','Index'],['$s0 / 4','M[$s0]'],['Tasks','Stages'],['Miss %','Penalty (ns)']]
document.addEventListener('click',e=>{if(e.target.closest('aside a')&&innerWidth<=900)document.body.classList.remove('hide');if(e.target.closest('dialog a[href^="#"]'))dialog.close()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&innerWidth<=900)document.body.classList.remove('hide')})

