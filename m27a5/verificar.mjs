import {join,resolve,sep} from 'node:path';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {sha,exige as ok} from '../m22a/anclas.mjs';
import {lf} from './archivos.mjs';
import {consultasE,F} from './ergonEstudio.js';
import {validar as anterior} from '../m27a4/verificar.mjs';
export function validar(g,run,cat){
 const counts=anterior(g,run,cat),R=cat.ergon_revisado;
 const ficha=g.nodes.get(F)?.props;
 ok(ficha?.hipotesis===R.hipotesis&&ficha.estado_hipotesis==='abierta','Revisá la hipótesis de la función humana');
 for(const c of consultasE){
  const r=run(c.query,g);
  ok(r.total===c.total,c.title+' · '+r.total+' filas, se esperaban '+c.total);
 }
 const q=[...g.edges.values()].filter(e=>e.from===F&&e.type==='ABRE_PREGUNTA').sort((a,b)=>a.props.orden-b.props.orden);
 ok(q.length===12&&q.every((e,i)=>e.to===R.preguntas[i]&&e.props.orden===i+1),'Orden de las preguntas');
 const preguntas=q.map(e=>{
  const h=g.nodes.get(e.to)?.props;
  ok(h?.pregunta&&['abierto','pendiente'].includes(h.estado),'Revisá '+e.to);
  return {id:e.to,texto:h.pregunta};
 });
 for(const d of R.partes)ok(g.nodes.get(d.id)?.props.gr===d.gr,'Determinación '+d.id);
 for(const p of R.gramatica.proposiciones)ok(g.nodes.get(p.id)?.props.formulacion===p.formulacion,'Proposición '+p.id);
 for(const k of ['faq:faq.ergon.humano','faq:faq.lab.ergon','definiciones:def.eudaimonia:3'])ok([...g.edges.values()].some(e=>e.from===k&&e.to===F),'Falta la referencia de '+k);
 return {...counts,preguntas};
}
export async function verificar(app,x,bundle,arch,real){
 const dir=app.config.publicDir;
 const original=globalThis.fetch;
 const base='http://127.0.0.1:'+app.config.port;
 const mod=s=>import(pathToFileURL(join(dir,'js',s)).href);
 const data=new Map();
 if(!real){
  const d=await app.servicio.crearServicioCorpus({leer:async()=>x}).obtener();
  ok(d.sourceHash===sha(x),'El servicio no reproduce la revisión');
  for(const nombre of app.edicion.recursos)data.set('/lab/'+nombre,await app.edicion.recursoM1(nombre,d,dir));
  data.set('/api/labo/lectura',{...d.lectura,revision:d.sourceHash,sha256_texto:sha(x.textRaw)});
  data.set('/api/contenido',{...bundle,tags:x.tags,estatico:x.estatico,funcional:x.funcional});
 }
 const get=async(ruta,opts={})=>{
  const url=new URL(ruta,base);
  ok(url.origin===base,'Sólo se comprueban recursos locales');
  if(real){
   const r=await original(url,{method:'GET',cache:'no-store',redirect:'error',signal:opts.signal||AbortSignal.timeout(60000)});
   ok(r.ok,'HTTP '+r.status+' en '+url.pathname);return r;
  }
  if(data.has(url.pathname))return Response.json(data.get(url.pathname));
  if(url.pathname==='/api/texto/EN_libro1_v8.txt')return new Response(x.textRaw);
  const path=resolve(dir,'.'+url.pathname);
  ok(path.startsWith(resolve(dir)+sep),'Revisá el directorio público');
  return new Response(await readFile(path));
 };
 const hook=real?null:arch.simular();
 try{
  globalThis.fetch=get;
  if(real)for(const f of arch.items)ok(lf(await (await get('/'+f.name)).text())===lf(f.despues),'El servidor entrega otra versión de '+f.name);
  const json=async p=>(await get(p)).json();
  const cat=await json('/lab/n1u1935e-nucleos-semanticos.json'),b=await json('/api/contenido');
  ok(cat.revision_catalogo===sha(x)&&sha(cat.formacion_deseo)===sha(x.m1.catalogo.formacion_deseo)&&sha(cat.ergon_revisado)===sha(x.m1.catalogo.ergon_revisado)&&sha(cat.nucleos)===sha(x.m1.catalogo.nucleos)&&sha(cat.horizontes_abiertos)===sha(x.m1.catalogo.horizontes_abiertos),'El catálogo no refleja M2.7a.5. Reiniciá el servidor.');
  const {buildStore}=await mod('store.js'),{loadFreeGraph}=await mod('views/labFreePlaygroundView.js');
  const g=await loadFreeGraph(buildStore(b.tags,b),AbortSignal.timeout(90000));
  const {runGraphQuery}=await mod('lab/graphQuery.js'),{prepareTreeData}=await mod('lab/argumentTreeData.js');
  const tree=prepareTreeData(g,await json('/lab/arboles-lectura.json'));
  ok(tree.terms.args.cards[F]?.props.length===10&&tree.terms.args.cards[F]?.links.length===4,'Revisá la ficha en Árboles');
  for(const id of cat.horizontes_abiertos.slice(-5).map(h=>h.id))ok(tree.data.D['horizonte:'+id]?.kind==='Interrogante','Revisá en Árboles · '+id);
  const result=validar(g,runGraphQuery,cat);
  return result;
 }finally{globalThis.fetch=original;hook?.deregister()}
}
