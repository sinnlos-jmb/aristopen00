import {readFileSync,lstatSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {registerHooks} from 'node:module';
import {sha,exige as ok} from '../m22b/evidencias.mjs';
import {sustituir} from '../m22b/proyeccion.mjs';
export const lf=t=>t.replaceAll('\r\n','\n');
const servidor=lf(readFileSync(new URL('catalogo.txt',import.meta.url),'utf8'));
const ancla='  // M2.2b · Las referencias de Árboles siguen el catálogo activo de MariaDB.';
const lector=lf(readFileSync(new URL('ayuda.txt',import.meta.url),'utf8'));
const libros='          ${books.map((book, index) => '+String.fromCharCode(96);
const patches=[
 ['js/views/reading.js','7a471b179f1e8935658618fc34b35d86a5965c5aa4adaaf3992777d85ce944c1',[[libros,lector+libros]]],
 ['../src/labo/edicion-m1.js','ea6b1d7abc10db09cdd8d517dfccc47d97580eace57b902432b676d88567946f',[[ancla,servidor+ancla]]]
];
export const clientes=[patches[0][0]];
export function archivo(root=resolve("public")){
 ok(sha(lector)==='045c65f3ade1adaef8aac4a9a6e4f7894d26e703f611248d54b671ce77d8bd83'&&sha(servidor)==='ae30cd3a1507fddf617b9f6c1bda547cbd73805d335d995e01393a374e32dd9f','Ajuste de Árboles modificado');
 const archivos=patches.map(([ruta,firma,edits])=>{
  const path=join(root,ruta);
  ok(lstatSync(path).isFile(),'Revisá '+ruta);
  const actual=readFileSync(path,'utf8'),nl=actual.includes('\r\n')?'\r\n':'\n';
  const partes=edits.map(pair=>pair.map(t=>t.replaceAll('\n',nl)));
  const antes=partes.reduce((s,[a,b])=>s.replace(b,()=>a),actual);
  ok(sha(lf(antes))===firma,'Cambio local en '+ruta+'. Se conserva el archivo.');
  const despues=partes.reduce((s,[a,b])=>{
   ok(s.split(a).length===2,'Punto de edición ambiguo en '+ruta);
   return s.replace(a,()=>b);
  },antes);
  ok(antes!==despues&&(actual===antes||actual===despues),'Versión inesperada en '+ruta);
  return {path,actual,antes,despues};
 });
 const estado=destino=>archivos.every(a=>a.actual===a[destino]);
 const aplicar=key=>{
   const hechos=[];
   try{for(const a of archivos)if(a.actual!==a[key]){sustituir(a.path,a.actual,a[key]);hechos.push(a)}}
   catch(e){for(const a of hechos.reverse())sustituir(a.path,a[key],a.actual);throw e}
 };
 return {actual:archivos.map(a=>a.actual),despues:archivos.map(a=>a.despues),antes:archivos.map(a=>a.antes),instalado:estado('despues'),original:estado('antes'),
  instalar:()=>aplicar('despues'),restaurar:()=>aplicar('antes'),

  interceptar(){
   const map=new Map(archivos.map(a=>[pathToFileURL(a.path).href,a.despues]));
   return registerHooks({load(url,ctx,next){return map.has(url)?{format:'module',source:map.get(url),shortCircuit:true}:next(url,ctx)}});
  }};
}
