import {join,resolve,sep} from 'node:path';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {sha,exige as ok} from '../m22a/anclas.mjs';
import {lf} from './archivos.mjs';
import {validar} from '../m27a5/verificar.mjs';
import {F} from '../m27a5/ergonEstudio.js';
export async function verificar(app,x,bundle,arch,real,notas){
 const dir=app.config.publicDir;
 const original=globalThis.fetch;
 const base='http://127.0.0.1:'+app.config.port;
 const mod=s=>import(pathToFileURL(join(dir,'js',s)).href);
 const data=new Map();
 const rutaNotas='/api/labo/notas-laterales';
 data.set(rutaNotas,notas);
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
  globalThis.__verificarNotas51=true;
  if(real)for(const f of arch.items)if(f.web)ok(lf(await (await get('/'+f.web)).text())===lf(f.despues),'El servidor entrega otra versión de '+f.name);
  const json=async p=>(await get(p)).json();
  ok(sha(await json(rutaNotas))===sha(notas),'La API de notas no coincide con la edición. Reiniciá la aplicación.');
  const cat=await json('/lab/n1u1935e-nucleos-semanticos.json'),b=await json('/api/contenido');
  ok(cat.revision_catalogo===sha(x)&&sha(cat.formacion_deseo)===sha(x.m1.catalogo.formacion_deseo)&&sha(cat.ergon_revisado)===sha(x.m1.catalogo.ergon_revisado)&&sha(cat.nucleos)===sha(x.m1.catalogo.nucleos)&&sha(cat.horizontes_abiertos)===sha(x.m1.catalogo.horizontes_abiertos),'El catálogo no refleja M2.7b.1. Reiniciá el servidor.');
  const {buildStore}=await mod('store.js'),{loadFreeGraph}=await mod('views/labFreePlaygroundView.js');
  const g=await loadFreeGraph(buildStore(b.tags,b),AbortSignal.timeout(90000));
  const {runGraphQuery}=await mod('lab/graphQuery.js'),{prepareTreeData}=await mod('lab/argumentTreeData.js');
  const tree=prepareTreeData(g,await json('/lab/arboles-lectura.json'));
  ok(tree.terms.args.cards[F]?.props.length===10&&tree.terms.args.cards[F]?.links.length===4,'Revisá la ficha en Árboles');
  for(const id of notas.estudio51.preguntas.map(h=>h.id))ok(tree.data.D['horizonte:'+id]?.kind==='Interrogante','Revisá en Árboles · '+id);
  const result=validar(g,runGraphQuery,cat);
  const {ejemplosNotas}=await mod('lab/notasLaterales.js');
  const consulta=runGraphQuery(ejemplosNotas[0][1],g);
  ok(consulta.total===14&&new Set(consulta.rows.map(x=>x['h.id'])).size===14,'Revisá la proyección del §51 en el Playground · '+consulta.total);
  for(const q of notas.estudio51.preguntas)ok(consulta.rows.some(r=>r['h.id']===q.id&&r['r.orden']===q.orden&&r['r.formulacion']===(q.formulacion||q.pregunta)),'Revisá la pregunta '+q.id);
  ok([...g.edges.values()].some(e=>e.from===F&&e.type==='TIENE_NOTA'&&e.to==='nota:proyecto.unisono'),'Falta el vínculo entre el érgon y el unísono');
  return {nodos:result.nodos,aristas:result.aristas};
 }finally{delete globalThis.__verificarNotas51;globalThis.fetch=original;hook?.deregister()}
}
