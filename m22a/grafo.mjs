import {join,resolve,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
import {readFile} from 'node:fs/promises';
import {sha,exige,POST,TEXTO,validarGrafo} from './anclas.mjs';

export async function comprobarApp(dir,peticion){
  const original=globalThis.fetch;
  const mod=ruta=>import(pathToFileURL(join(dir,'js',ruta)).href);
  try{
    globalThis.fetch=peticion;
    const json=async ruta=>(await peticion(ruta)).json();
    const lectura=await json('/api/labo/lectura');
    const txt=await (await peticion('/api/texto/EN_libro1_v8.txt')).text();
    const bundle=await json('/api/contenido');
    exige(lectura.revision===POST&&lectura.sha256_texto===TEXTO&&lectura.txt===txt,'Revisión o texto inesperados');
    exige(sha(lectura.tags)===sha(bundle.tags)&&sha(lectura.estatico)===sha(bundle.estatico),'Contenido y lectura no están sincronizados');
    const cat=await json('/lab/n1u1935e-nucleos-semanticos.json');
    const contar=k=>cat.nucleos.reduce((n,x)=>n+x[k].length,0);
    exige(cat.revision_catalogo===POST&&cat.nucleos.length===16&&contar('manifestaciones')===56&&contar('evidencias')===49,'Catálogo de núcleos incompatible');
    const {buildStore}=await mod('store.js');
    const {loadFreeGraph}=await mod('views/labFreePlaygroundView.js');
    const {prepareTreeData}=await mod('lab/argumentTreeData.js');
    const g=await loadFreeGraph(buildStore(bundle.tags,bundle),AbortSignal.timeout(60000));
    const tree=prepareTreeData(g,await json('/lab/arboles-lectura.json'));
    validarGrafo(g,tree,lectura,await mod('reader/text.js'));
    return {nodos:g.nodes.size,aristas:g.edges.size};
  }finally{globalThis.fetch=original}
}

export async function simularApp(dir,s,bundle,svc,edicion){
  const d=await svc.crearServicioCorpus({leer:async()=>s}).obtener();
  exige(d.sourceHash===POST,'El servicio no reproduce M2.2a');
  const rutas=new Map();
  for(const nombre of edicion.recursos)rutas.set('/lab/'+nombre,await edicion.recursoM1(nombre,d,dir));
  rutas.set('/api/labo/lectura',{...d.lectura,revision:d.sourceHash,sha256_texto:sha(s.textRaw)});
  rutas.set('/api/contenido',{...bundle,tags:s.tags,estatico:s.estatico});
  return comprobarApp(dir,async ruta=>{
    if(ruta==='/api/texto/EN_libro1_v8.txt')return new Response(s.textRaw);
    if(rutas.has(ruta))return Response.json(rutas.get(ruta));
    const path=resolve(dir,'.'+ruta);
    exige(path.startsWith(resolve(dir)+sep),'Recurso fuera de public');
    return new Response(await readFile(path));
  });
}
