import {join,resolve,sep} from 'node:path';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {sha,exige as ok} from '../m22a/anclas.mjs';
import {lf} from './archivos.mjs';
import {consultas,ID} from './formacionDeseo.js';
export function validar(g,run,cat){
 const datos=cat.formacion_deseo,f=g.nodes.get(ID)?.props;
 ok(f?.dificultad===datos.dificultad&&f?.hipotesis===datos.hipotesis,'Falta la ficha de estudio');
 const query=q=>run(q,g);
 const counts=[2,12,13,2,5,11];
 consultas.forEach(({query:q,title},i)=>{
  const r=query(q);
  ok(r.total===counts[i],title+' · '+r.total+' filas, se esperaban '+counts[i]);
  if(i===4)ok(new Set(r.rows.map(x=>x['r.tipo'])).size===5,'Revisá las lecturas de n16');
 });
 for(const id of datos.preguntas)ok(g.nodes.get('horizonte:'+id)?.props.estado==='pendiente','Interrogante sin resolver '+id);
 for(const a of datos.articulaciones)for(const p of a.miembros){
  ok(g.nodes.get(p.id)?.props.formulacion===p.formulacion,'Falta '+p.id);
  for(const ref of p.refs)ok(g.nodes.get('evidencia:n'+ref)?.props.ancla,'Falta evidencia '+ref);
 }
 ok(g.nodes.get('paso:p2')?.props.texto.includes('bien formado en sus hábitos'),'Formación del oyente');
 ok(g.nodes.get('paso:p4')?.props.texto.includes('el alma a desear'),'Revisá Educar el deseo');
 return {nodos:g.nodes.size,aristas:g.edges.size};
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
  ok(cat.revision_catalogo===sha(x)&&sha(cat.formacion_deseo)===sha(x.m1.catalogo.formacion_deseo)&&sha(cat.nucleos)===sha(x.m1.catalogo.nucleos)&&sha(cat.horizontes_abiertos)===sha(x.m1.catalogo.horizontes_abiertos),'El catálogo no refleja M2.7a.4. Reiniciá el servidor.');
  const {buildStore}=await mod('store.js'),{loadFreeGraph}=await mod('views/labFreePlaygroundView.js');
  const g=await loadFreeGraph(buildStore(b.tags,b),AbortSignal.timeout(90000));
  const {runGraphQuery}=await mod('lab/graphQuery.js'),{prepareTreeData}=await mod('lab/argumentTreeData.js');
  const tree=prepareTreeData(g,await json('/lab/arboles-lectura.json'));
  ok(tree.terms.args.cards[ID]?.props.length===13,'Revisá la ficha en Árboles');
  for(const id of cat.formacion_deseo.preguntas.slice(1))ok(tree.data.D['horizonte:'+id]?.kind==='Interrogante','Revisá en Árboles · '+id);
  const result=validar(g,runGraphQuery,cat);
  return result;
 }finally{globalThis.fetch=original;hook?.deregister()}
}
