import {readFileSync as read,writeFileSync as write,renameSync,rmSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import assert from 'node:assert/strict'
const ruta='public/js/lab/labCatalogGroups.js',lf=s=>s.replaceAll('\r\n','\n')
const leer=n=>lf(read(new URL(n+'.txt',import.meta.url),'utf8'))
const uri=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64')
async function main(m){
 assert(['--check','--aplicar','--revertir'].includes(m),'Usá --check, --aplicar o --revertir')
 const a=leer('antes'),b=leer('despues'),original=read(ruta,'utf8')
 const igual=(x,y)=>lf(x).trimEnd()===lf(y).trimEnd()
 assert(igual(original,a)||igual(original,b),'Hay cambios locales en el catálogo. Se conserva el archivo.')
 const nav=read('public/js/lab/labNavigation.js','utf8')
 const view=read('public/js/views/lab.js','utf8').split('export const EXPERIMENTS = Object.freeze({')[1].split('\n});')[0]
 const ids=[...view.matchAll(/\bid:\s*'([^']+)'/g)].map(t=>t[1])
 const reg=Object.fromEntries(ids.map(id=>[id,{id,title:id}]))
 const firmas=[]
 for(const s of [a,b]){
  const c=await import(uri(s)), n=await import(uri(nav.replace('./labCatalogGroups.js',uri(s))))
  const html=c.renderLabGroups(reg,x=>x)
  const links=[...html.matchAll(/href="([^"]+)"/g)].map(t=>t[1]).sort()
  assert.equal(new Set(links).size,34);assert.equal(links.length,34)
  assert.equal(c.LAB_GROUPS.length,7);assert(!html.includes('lab-group-otros'))
  assert.equal(ids.length,33)
  for(const id of ids){
   const ctx=n.labNavigationContext('/lab/'+id)
   assert.equal(ctx?.active,id==='editor'?'trayectorias':id)
   assert(html.includes('id="lab-group-'+ctx.group.id+'"'))
   if(ctx.group.id==='taller'||id==='playground-libre')assert.equal(ctx.items.length,0)
  }
  firmas.push(links)
  if(s===b)for(const t of c.LAB_GROUPS)console.log(t.title,'·',t.items.length)
 }
 assert.deepEqual(...firmas)
 if(m!=='--check'){
  const destino=m==='--aplicar'?b:a
  if(!igual(original,destino)){
   const tmp=ruta+'.'+randomUUID()+'.tmp'
   try{
    write(tmp,original.includes('\r\n')?destino.replaceAll('\n','\r\n'):destino,{flag:'wx'})
    assert(read(ruta,'utf8')===original,'Cambio concurrente')
    renameSync(tmp,ruta)
   }finally{rmSync(tmp,{force:true})}
  }
  assert(igual(read(ruta,'utf8'),destino))
 }
 console.log(igual(read(ruta,'utf8'),b)?'M2.5 activa':'Catálogo anterior activo','· 34 accesos · 33 rutas internas incluido el alias · 2 enlaces históricos',m==='--check'?'· solo lectura':'')
}
main(process.argv[2]).catch(e=>{console.error('M2.5 DETENIDA',e.message.slice(0,240));process.exitCode=1})
