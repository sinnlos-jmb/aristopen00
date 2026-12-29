import {pathToFileURL} from 'node:url';
import {registerHooks} from 'node:module';
import {readFileSync as read,writeFileSync as write,existsSync,mkdirSync,lstatSync,unlinkSync} from 'node:fs';
import {resolve,join,dirname} from 'node:path';
import {homedir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {sustituir} from '../m22b/proyeccion.mjs';
import {firma} from '../m27b/notas.mjs';
const ok=(x,m)=>{if(!x)throw Error(m)};
export const lf=s=>s.replaceAll('\r\n','\n');
export const soloArchivo=f=>{ok(lstatSync(f).isFile(),'Archivo no regular · '+f);return read(f,'utf8')};
export const paquete=k=>lf(read(new URL(k,import.meta.url),'utf8'));
const rutaBase=join(homedir(),'.agora','respaldos','M27b1-'+firma(resolve('.')).slice(0,18));
export const guardar=(p,s)=>write(p,s,{mode:0o600,flag:'wx',flush:true});
export function archivos(dir){
 const items=[];
 function incluir(name,fuente,spec){
  const web=name.startsWith('public/')?name.slice(7):null;
  const path=web?join(dir,web):resolve(name);
  const antes=existsSync(path)?soloArchivo(path):null;
  const fin=s=>antes?.includes('\r\n')?s.replaceAll('\n','\r\n'):s;
  let base=null,despues;
  {
   ok(antes!==null,'Falta '+name);
   const src=lf(antes),h=firma(src);
   ok([spec.sha,spec.post].includes(h),'Revisión diferente, se conservan los cambios · '+name);
   const editar=(s,rev)=>{
    for(const par of rev?[...spec.pairs].reverse():spec.pairs){
     const [a,b]=rev?[...par].reverse():par;
     ok(s.split(a).length===2,'Revisá la marca de '+name);
     s=s.replace(a,()=>b);
    }
    return s;
   };
   const viejo=h===spec.sha?src:editar(src,true);
   const nuevo=editar(viejo,false);
   ok(firma(viejo)===spec.sha&&firma(nuevo)===spec.post,'Revisá el parche de '+name);
   base=fin(viejo);despues=fin(nuevo);
   ok(antes===base||antes===despues,'Finales de línea mezclados en '+name);
  }
  if(name.endsWith('.js')||name.endsWith('.mjs')){
   const test=spawnSync(process.execPath,['--input-type=module','--check'],{input:despues,encoding:'utf8'});
   ok(test.status===0,'Revisá la sintaxis de '+name+' '+test.stderr);
  }
  items.push({path,web,name,antes,base,despues});
 }
 for(const [name,spec] of Object.entries(JSON.parse(paquete('cambios.json'))))incluir(name,null,spec);
 return {items,simular(){
  const src=new Map(items.map(f=>[pathToFileURL(f.path).href,f.despues]));
  return registerHooks({load(id,ctx,next){
   return src.has(id)?{format:'module',source:src.get(id),shortCircuit:true}:next(id,ctx);
  }});
 },activa:items.every(f=>f.antes===f.despues),anterior:items.every(f=>f.antes===f.base)};
}
export function cambios(info,revertir){
 const pendientes=[];
 for(const x of info.items){
  if(x.base!==null&&!revertir){
   const p=join(rutaBase,x.name);
   if(!existsSync(p)){mkdirSync(dirname(p),{recursive:true,mode:0o700});guardar(p,x.base)}
   ok(lf(soloArchivo(p))===lf(x.base),'Revisá el respaldo de '+x.name);
  }
  const destino=revertir?x.base:x.despues;
  if(destino!==x.antes)pendientes.push({...x,destino});
 }
 return revertir?pendientes.reverse():pendientes;
}
function reemplazar(path,antes,despues){
 if(antes===null)guardar(path,despues)
 else if(despues===null){ok(soloArchivo(path)===antes,'Archivo cambiado · '+path);unlinkSync(path)}
 else sustituir(path,antes,despues)
}
export function escribir(items){
 const hechos=[]
 try{
  for(const x of items){reemplazar(x.path,x.antes,x.destino);hechos.push(x)}
 }catch(e){
  for(const x of hechos.reverse())reemplazar(x.path,x.destino,x.antes)
  throw e
 }
}
