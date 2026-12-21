import {join,resolve,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
import {readFile} from 'node:fs/promises';
import {sha,exige,comprobarVinculos} from '../m22b/evidencias.mjs';
import {POST,TEXTO} from './firmas.mjs';
import {validar} from './validar.mjs';
import {validarLectura,casos} from './lector.mjs';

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
    const lector=await mod('reader/text.js');
    validar(cat,lectura,lector);
    comprobarVinculos(g,tree,cat);
    verificarUsos(g,tree,cat);
    exige([7,8].every(i=>g.nodes.has("nota:parrafo:27:"+i)),"Faltan las notas del §27");
    validarGrafo(g,tree,lectura,lector);
    return {nodos:g.nodes.size,aristas:g.edges.size};
  }finally{globalThis.fetch=original}
}

export async function simularApp(dir,s,bundle,svc,edicion){
  const d=await svc.crearServicioCorpus({leer:async()=>s}).obtener();
  exige(d.sourceHash===POST,'El servicio no reproduce M2.3c.1');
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

function validarGrafo(g,tree,lectura,mod){
  const {lib,book}=validarLectura(lectura,mod);
  exige(g.revision===POST&&g.textHash===TEXTO&&g.issues.length===0,'Revisión o avisos inesperados en Playground');
  for(const x of [...casos,{id:"1098a16-18",p:27},{id:"1098a18-20",p:27}]){
    const key='subunidad:'+x.id,n=g.nodes.get(key),t=tree.data.D[key];
    const aristas=[...g.edges.values()].filter(a=>a.from===key&&a.type==='EN_PARRAFO');
    exige(aristas.length===1&&aristas[0].to==='parrafo:'+x.p,'Vínculo de párrafo en '+x.id);
    exige(t.p===x.p,'Árboles enlaza otro párrafo en '+x.id);
    for(const l of ['es','gr']){
      const pasaje=mod.passageText(book,lib.passages[x.id],l);
      const rango=tree.data.P[x.p][l].slice(...t[l]);
      exige(n.props[l]===pasaje&&mod.normalizeWithOffsets(rango).value===mod.normalizeWithOffsets(pasaje).value,'Texto distinto en el grafo o Árboles '+x.id+' '+l);
    }
  }
  exige(g.nodes.size===2488&&g.edges.size===6545,'Recuento distinto en el grafo: '+g.nodes.size+' / '+g.edges.size);
  exige(g.nodes.get('enigma:vida.actividad.divina')?.props.estado==='abierto'&&g.nodes.get('enigma:duracion.bondad')?.props.estado==='abierto','Revisá los enigmas del §27');
  for(const id of ['excelencia','cumplimiento'])exige(g.nodes.has('sentido:estatico:teleios:'+id),'Falta un sentido de τέλειος');
  const X=tree.terms.X,uso='manifestacion:n04:actividad',fin='sentido:estatico:energeia_actividad:fin';
  exige(!X[uso].links.some(e=>e.k===fin)&&!X[fin].links.some(e=>e.k===uso)&&!X[fin].tags.some(e=>e.k==='parrafo:27'),'Sentido residual en Árboles');
  exige(X[fin].links.some(e=>e.k==='manifestacion:n01:actividad')&&X[X[uso].base].links.filter(e=>e.k===uso).length===1,'Revisá los usos de ἐνέργεια');
  exige(![...g.edges.values()].some(a=>[a.from,a.to].includes(fin)&&[a.from,a.to].includes('parrafo:27')),'Etiqueta residual en el §27');
  exige(sha(lectura.funcional)==='a67e3541d7df889ddded2c8f64e5f8e0a641509ca26e43a581c37e52aa6e5c82','Cambio en la red funcional');
  const psuche=Object.values(tree.terms.X).filter(x=>x.base==='concepto:estatico:psuche');
  exige(psuche.filter(x=>x.kind==='Sentido'&&x.draft).length===4&&psuche.filter(x=>x.kind==='Manifestación').length===9,'Revisá las propuestas de ψυχή');
}

function verificarUsos(g,tree,cat){
  const salidas=new Map();
  for(const {from,to,type} of g.edges.values()){
    if(!from.startsWith('manifestacion:'))continue;
    const key=from+'|'+type;
    if(!salidas.has(key))salidas.set(key,[]);
    salidas.get(key).push(to);
  }
  for(const n of cat.nucleos)for(const m of n.manifestaciones){
    const k='manifestacion:'+n.id+':'+m.id,props=g.nodes.get(k)?.props;
    exige(props?.ancla===m.ancla&&props.expreso===m.expreso&&props.sentido===m.sentido,'Uso distinto en Playground '+k);
    exige(tree.terms.X[k]?.title===m.ancla,'Título desactualizado en Árboles '+k);
    const esperados=m.sentido==null?[]:['sentido:'+m.concepto+':'+m.sentido];
    exige(sha(salidas.get(k+'|TIENE_SENTIDO')||[])===sha(esperados),'Sentido distinto en '+k);
    exige(sha(salidas.get(k+'|MANIFIESTA')||[])===sha(['concepto:'+m.concepto]),'Concepto distinto en '+k);
    const vecinos=n.relaciones.filter(r=>r.de===m.id).map(r=>'manifestacion:'+n.id+':'+r.a);
    exige(sha((salidas.get(k+'|RELACION_CONTEXTUAL')||[]).sort())===sha(vecinos.sort()),'Relaciones distintas en '+k);
  }
}
