import {registerHooks} from 'node:module';
import {readFileSync,lstatSync,writeFileSync,unlinkSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
import {sha,exige as ok} from '../m22a/anclas.mjs';
import {sustituir} from '../m22b/proyeccion.mjs';
export const lf=s=>s.replaceAll('\r\n','\n');
const data=name=>lf(readFileSync(new URL(name,import.meta.url),'utf8'));
const patches=JSON.parse(data('cambios.json')),extra='js/lab/ergonEstudio.js';
const mod=data('ergonEstudio.js');
function read(file){
 const st=lstatSync(file,{throwIfNoEntry:false});
 if(!st)return null;
 ok(st.isFile(),'Archivo irregular '+file);
 return readFileSync(file,'utf8');
}
function replace(path,a,b){
 ok(read(path)===a,'Cambio concurrente en '+path);
 if(b===null)unlinkSync(path);
 else if(a===null)writeFileSync(path,b,{flag:'wx',flush:true});
 else sustituir(path,a,b);
}
export function archivos(dir){
 const items=[extra,...Object.keys(patches)].map(name=>{
  const path=join(dir,name),actual=read(path);
  if(name===extra){
   ok(actual===null||lf(actual)===mod,'Ya existe otro módulo '+name);
   return {path,name,actual,antes:null,despues:actual??mod};
  }
  ok(actual,'Falta '+name);
  const spec=patches[name],text=lf(actual);
  const transform=(src,back)=>{
   for(const pair of back?[...spec.pairs].reverse():spec.pairs){
    const [a,b]=back?[pair[1],pair[0]]:pair;
    ok(src.split(a).length===2,'Edición distinta en '+name+' · se conserva');
    src=src.replace(a,()=>b);
   }
   return src;
  };
  const before=sha(text.trimEnd())===spec.sha?text:transform(text,true);
  ok(sha(before.trimEnd())===spec.sha,'Cambios locales en '+name+' · se conservan');
  const eol=x=>actual.includes('\r\n')?x.replaceAll('\n','\r\n'):x;
  const antes=eol(before),despues=eol(transform(before,false));
  ok(actual===antes||actual===despues,'Finales de línea inconsistentes en '+name);
  const test=spawnSync(process.execPath,['--input-type=module','--check'],{input:despues,encoding:'utf8'});
  ok(test.status===0,test.stderr||'Sintaxis de '+name);
  return {path,name,actual,antes,despues};
 });
 return {items,original:items.every(x=>x.actual===x.antes),activa:items.every(x=>x.actual===x.despues),
  escribir(revertir){
   const done=[];
   try{
    for(const item of revertir?[...items].reverse():items){
     const target=revertir?item.antes:item.despues;
     if(item.actual!==target){replace(item.path,item.actual,target);done.push([item,target])}
     ok(read(item.path)===target,'Revisá '+item.name);
    }
   }catch(e){for(const [item,target] of done.reverse())replace(item.path,target,item.actual);throw e}
  },
  simular(){
   const map=new Map(items.map(t=>[pathToFileURL(t.path).href,t.despues]));
   return registerHooks({
    resolve(id,ctx,next){
     if(id.endsWith('/ergonEstudio.js')&&ctx.parentURL&&map.has(ctx.parentURL))return {url:pathToFileURL(items[0].path).href,shortCircuit:true};
     return next(id,ctx);
    },
    load(url,ctx,next){return map.has(url)?{format:'module',source:map.get(url),shortCircuit:true}:next(url,ctx)}
   });
  }
 };
}
