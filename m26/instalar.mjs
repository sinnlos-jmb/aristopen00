import {readFileSync,writeFileSync,renameSync,rmSync} from 'node:fs'
import {createHash,randomUUID} from 'node:crypto'
import assert from 'node:assert/strict'
const path='public/js/views/labPaseosView.js',read=p=>readFileSync(p,'utf8'),norm=s=>s.replaceAll('\r\n','\n').trimEnd()
const mode=process.argv[2];assert(['--check','--aplicar','--revertir'].includes(mode),'Usá --check, --aplicar o --revertir')
const orig=read(path),nl=orig.includes('\r\n')?'\r\n':'\n'
const code=norm(read(new URL('piloto.js',import.meta.url)))
const anchor='<div class="paseo-themes">',extra='<button type="button" data-abrir-cierre><strong>Cierre libro uno</strong><span>De imitar a decidir · 4 paradas</span></button>'
const fn='function choose(event){',hook="\n  if(event.target.closest('[data-abrir-cierre]')&&data&&!busy){cierreUno(el,data,render);return;}"
const actual=norm(orig),base=actual.replace(anchor+extra,anchor).replace(fn+hook,fn).replace('\n\n'+code,'')
assert.equal(createHash('sha256').update(base+'\n').digest('hex'),'8b2436645656810d688b33531ec07a43201b6ab513aaedfdfb2feb6305256c07','Vista distinta. Se conserva.')
for(const k of [anchor,fn])assert.equal(base.split(k).length,2)
const full=base.replace(anchor,anchor+extra).replace(fn,fn+hook)+'\n\n'+code
assert(actual===base||actual===full,'Cambio parcial')
const out=mode==='--check'?actual:mode==='--aplicar'?full:base
if(out!==actual){
 const tmp=path+'.'+randomUUID()
 try{writeFileSync(tmp,out.replaceAll('\n',nl)+(orig.endsWith('\n')?nl:''),{flag:'wx'});assert.equal(read(path),orig);renameSync(tmp,path)}finally{rmSync(tmp,{force:true})}
}
assert.equal(norm(read(path)),out)
console.log(out===full?'M2.6 activa':'M2.6 disponible',mode==='--check'?'· solo lectura':'','· Paseos · De imitar a decidir')
