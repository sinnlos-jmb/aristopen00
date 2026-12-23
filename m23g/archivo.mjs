import {readFileSync,lstatSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {registerHooks} from 'node:module';
import {sha,exige as ok} from '../m22b/evidencias.mjs';
import {sustituir} from '../m22b/proyeccion.mjs';
export const lf=t=>t.replaceAll('\r\n','\n');
const bloque=lf(readFileSync(new URL('arbol.txt',import.meta.url),'utf8'));

const ref="'n06/modos_vida/1096a5-10']";
const aceptar=[[ref,ref.slice(0,-1)+",'n08/confirmacion/1099a31-b6']"]];
const marca=' Object.assign(terms,{args});';
const boton="if(n.reto)action(actionBar,";
const vista=[
 ["if(x.kind==='Lexema'&&!x.n06)","if(x.kind==='Lexema'&&!x.n06&&!x.n08)"],
 ["if(x.n06&&x.pasaje)return x.pasaje;","if((x.n06||x.n08)&&x.pasaje)return x.pasaje;"],
 [boton,"if(n.lemaExterior)action(actionBar,'προσδέομαι',()=>focusItem(n.lemaExterior),'branch');\n "+boton]
];
const patches=[
 ['js/lab/semanticContract.js','6da498304fea64c0a68da322fb19440c41c79da5b09282866363681e243fd3c0',aceptar],
 ['js/lab/semanticNuclei.js','40021063029e7da1f41c708365cc0e64348a6887cca1ec5109d6070b222d77af',aceptar],
 ['js/lab/argumentTreeData.js','e76eb4b04cdf3f1abaa71e18e71ae3ee888df319b5febc89c2d4974fbfbbbddf',[[marca,bloque+marca]]],
 ['js/lab/argumentTreeView.js','df7d906ea3958c5e349ba2f489a0e62d221dd3a30aca77de10ab200262046604',vista],
];
export const clientes=patches.map(p=>p[0]);
export function archivo(root=resolve("public")){
 ok(sha(bloque)==='c5e34ace813b223d2a1b433650056aba475b91dff3ed045bca2b266104d1acbf','El ajuste de Árboles fue modificado');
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
