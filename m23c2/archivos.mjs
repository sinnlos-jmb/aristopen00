import {readFileSync,writeFileSync,mkdirSync,lstatSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {homedir} from 'node:os';
import {pathToFileURL} from 'node:url';
import {registerHooks} from 'node:module';
import {sha,exige as ok} from '../m22b/evidencias.mjs';
import {simularFuente,sustituir} from '../m22b/proyeccion.mjs';
import {POST as PRE} from '../m23c/firmas.mjs';
export const lf=t=>t.replaceAll('\r\n','\n');
const bloque=lf(readFileSync(new URL('arbol.txt',import.meta.url),'utf8'));
const inicio='  // M2.2b · Las referencias';
const prueba="e.unidad!==n.unidad";
const comprobacion="(e.unidad!==n.unidad&&!['n04/confirmacion/1098b12-16','n04/confirmacion/1098b16-20','n04/adquisicion/1099b25-27','n02/alma_virtudes/1102a32-1102b2','n05/alma_virtudes/1102b3-11'].includes(n.id+'/'+e.unidad+'/'+e.subunidad))";
const patches=[
 ['src/labo/edicion-m1.js','0c382b33dc4d50d5d5ce67a54e902ffcb21dddf54fc2eddf08e2998f676f3776',[[inicio,bloque+inicio]]],
 ['public/js/lab/semanticContract.js','43f0b5e5f84499d506a309c2c904b355a6149ea5a6ece51ca4d73fa533365c03',[[prueba,comprobacion]]],
 ['public/js/lab/semanticNuclei.js','47179a3754ade51552ecf72b335380a949d697a516be7061dc9a8489b4a5b146',[[prueba,comprobacion]]],
 ['public/js/lab/ergonQueryGraph.js','06097b9ec4f1bf998e70090e00e5d61267843f143428a8d0b618b18ad8b48ef5',[
 ["edge(ek,'subunidad:'+unit.id+':'+e.subunidad,'LOCALIZADO_EN');","const sk='subunidad:'+e.unidad+':'+e.subunidad;if(e.unidad!==unit.id){const t=net.base.structure?.subs.get(e.subunidad);node(sk,'Subunidad',{id:e.subunidad,titulo:t?.titulo??e.subunidad,bekker:t?.bekker??null,unidad:e.unidad});}edge(ek,sk,'LOCALIZADO_EN');"]]],
 ['public/js/lab/freeGraph.js','588acb92eeebfb57993d21dc07a024227e5cb916aecf13ac43b923fd13779037',[
 ['titulo:LABELS[n.id]||n.formulacion','titulo:LABELS[n.id]||n.titulo||n.formulacion'],
 [' return b.finish();'," for(const n of catalog.nucleos)if(n.id==='n17')for(const f of n.preguntas||[])if(graph.nodes.has('faq:'+f))link('faq:'+f,nk(n.id),'REMITE_A_NUCLEO');\n return b.finish();"]]]
];
export function codigo(root){
 ok(sha(bloque)==='b366bbc8b5821f28915853d38edbf170d6f8f68be3489e4cecdf5c9117d79464','El ajuste de Árboles fue modificado');
 const archivos=patches.map(([ruta,firma,edits])=>{
  const path=join(root,ruta);
  ok(lstatSync(path).isFile(),'Revisá '+ruta);
  const actual=readFileSync(path,'utf8'),nl=actual.includes('\r\n')?'\r\n':'\n';
  const partes=edits.map(pair=>pair.map(t=>t.replaceAll('\n',nl)));
  const antes=partes.reduce((s,[a,b])=>s.replace(b,()=>a),actual);
  ok(sha(lf(antes))===firma,'Cambio local en '+ruta+'. Se conserva el archivo.');
  const despues=partes.reduce((s,[a,b])=>s.replace(a,()=>b),antes);
  ok(antes!==despues&&(actual===antes||actual===despues),'Versión inesperada en '+ruta);
  return {path,actual,antes,despues};
 });
 const estado=destino=>archivos.every(a=>a.actual===a[destino]);
 const aplicar=key=>{
   const hechos=[];
   try{for(const a of archivos)if(a.actual!==a[key]){sustituir(a.path,a.actual,a[key]);hechos.push(a)}}
   catch(e){for(const a of hechos.reverse())sustituir(a.path,a[key],a.actual);throw e}
 };
 return {actual:archivos.map(a=>a.actual),previo:archivos.map(a=>a.antes),instalado:estado('despues'),original:estado('antes'),
  instalar:()=>aplicar('despues'),restaurar:()=>aplicar('antes'),
  simular:()=>simularFuente(archivos[0].despues),
  interceptar(){
   const map=new Map(archivos.slice(1).map(a=>[pathToFileURL(a.path).href,a.despues]));
   return registerHooks({load(url,ctx,next){return map.has(url)?{format:'module',source:map.get(url),shortCircuit:true}:next(url,ctx)}});
  }};
}
export function respaldo(root,config,p,crear){
 const {host,port,database}=config.db,key=sha([root,host,port,database]).slice(0,20);
 const archivo=join(homedir(),'.agora','respaldos','M23c2-'+key+'.json');
 if(!lstatSync(archivo,{throwIfNoEntry:false})&&crear){
  ok(p.archivos.original&&!p.activa,'No se encontró el respaldo del estado inicial');
  mkdirSync(dirname(archivo),{recursive:true,mode:0o700});
  const datos={key,revision:PRE,original:p.datos,lector:p.archivos.previo};
  writeFileSync(archivo,JSON.stringify({datos,huella:sha(datos)}),{flag:'wx',mode:0o600,flush:true});
 }
 ok(lstatSync(archivo,{throwIfNoEntry:false})?.isFile(),'Falta el respaldo M2.3c.2');
 const {datos,huella}=JSON.parse(readFileSync(archivo,'utf8'));
 ok(sha(datos)===huella&&datos.key===key&&datos.revision===PRE&&sha(datos.lector.map(lf))===sha(p.archivos.previo.map(lf))&&(p.activa||sha(datos.original)===sha(p.datos)),'Respaldo incompatible. Se conserva.');
 console.log('Respaldo privado',archivo);
 return datos;
}
