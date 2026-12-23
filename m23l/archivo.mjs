import {readFileSync,lstatSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {registerHooks} from 'node:module';
import {sha,exige as ok} from '../m22b/evidencias.mjs';
import {sustituir} from '../m22b/proyeccion.mjs';
export const lf=t=>t.replaceAll('\r\n','\n');
const bloque=lf(readFileSync(new URL('arbol.txt',import.meta.url),'utf8'));

const marca=' Object.assign(terms,{args});';
const boton="if(n.muchos)action(actionBar,";
const vista=[
 ["X[id].kind==='Ocurrencia'&&!X[id].muchos&&(!filter||filter.test(id))","X[id].kind==='Ocurrencia'&&!X[id].muchos&&!X[id].camino&&(!filter||filter.test(id))"],
 ["(sections['Felicidad y tiempo']?['Formación humana','Felicidad y tiempo']:['Formación humana'])","['Formación humana','Felicidad y tiempo','Caminos del argumento'].filter(g=>sections[g])"],
 ["'Felicidad y tiempo':['Felicidad y tiempo',","'Caminos del argumento':['Caminos del argumento','4 preguntas abiertas · I.7 §22','axis'],\n 'Felicidad y tiempo':['Felicidad y tiempo',"],
 ["?'Formación humana · eje piloto':'Felicidad y tiempo · en construcción'","?'Formación humana · eje piloto':group==='Caminos del argumento'?'Caminos del argumento · I.7':'Felicidad y tiempo · en construcción'"],
 ["group==='Felicidad y tiempo'?'Elegí una pregunta","group==='Caminos del argumento'?'Compará los pasajes de cada pregunta. Abrí Ver detalle para leer las hipótesis y las referencias.':\n  group==='Felicidad y tiempo'?'Elegí una pregunta"],
 ["'Felicidad y tiempo':'Preguntas'","'Felicidad y tiempo':'Preguntas','Caminos del argumento':'Preguntas'"],
 ["n.kind==='Subunidad'&&state.group==='Felicidad y tiempo'","n.kind==='Subunidad'&&['Felicidad y tiempo','Caminos del argumento'].includes(state.group)"],
 ["Felicidad y tiempo está en construcción.","Caminos del argumento reúne cuatro preguntas sobre los fines y el método de investigación. Felicidad y tiempo está en construcción."],
 ["||x.muchos)&&x.pasaje","||x.muchos||x.camino)&&x.pasaje"],
 ["&&!x.muchos)a.push(","&&!x.muchos&&!x.camino)a.push("],
 [boton,"if(n.camino)action(actionBar,X[n.camino].title,()=>focusItem(n.camino),'branch');\n "+boton]
];
const patches=[
 ['js/lab/argumentTreeData.js','8cb9e067109321afc180684864c73c22ba4341030c52d522f20cdb8688e8c78f',[[marca,bloque+marca]]],
 ['js/lab/argumentTreeView.js','f8a17da88babfa6e0e6cb077098919e41d84402e0ab0d5821230dce20e5a27ed',vista],
 ['../src/labo/edicion-m1.js','44db96e8d53aa41eb732ddd8f0fddad1be843d74ae4c697d6a2de584477b4ddd',[['[10,13,26,31,36,38,41,47,49,50,51].includes(d.p)','[10,13,22,26,31,36,38,41,47,49,50,51].includes(d.p)']]]
];
export const clientes=patches.slice(0,2).map(p=>p[0]);
export function archivo(root=resolve("public")){
 ok(sha(bloque)==='ca284ae01741469c337eeadc7fb46aea350046abb7a4d355f9d3e2ded82fe3c1','El ajuste de Árboles fue modificado');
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
