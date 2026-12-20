// Comprobación opcional tras reiniciar. Sólo GET contra el servidor local.
import {resolve,join} from 'node:path';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {ed,sha,exigir} from './plan.mjs';

const root=existsSync('src/config.js')?resolve('.'):resolve('back');
const {config}=await import(pathToFileURL(join(root,'src/config.js')).href);
const origen='http://127.0.0.1:'+config.port;
const modulo=path=>import(pathToFileURL(join(config.publicDir,'js',path)).href);
const original=globalThis.fetch;
async function local(path,opts={}){
  const url=new URL(path,origen);
  exigir(url.origin===origen,'La prueba sólo usa la app local');
  const r=await original(url,{method:'GET',signal:opts.signal??AbortSignal.timeout(20000),cache:'no-store',redirect:'error'});
  exigir(r.ok,url.pathname+' HTTP '+r.status);
  return r;
}
try{
  globalThis.fetch=local;
  const [txt,bundle,lectura,cat]=await Promise.all([
    local('/api/texto/EN_libro1_v8.txt').then(r=>r.text()),
    ...['/api/contenido','/api/labo/lectura','/lab/n1u1935e-nucleos-semanticos.json'].map(p=>local(p).then(r=>r.json()))
  ]);
  exigir(lectura.revision===ed.revisionNueva && lectura.edicion_lectura?.id===ed.m1.id,'La API no está en M1');
  exigir(txt===lectura.txt && txt.includes(ed.despues) && sha(txt)===ed.m1.texto,'El lector no coincide con el Laboratorio');
  exigir(sha(bundle.tags)===sha(lectura.tags)&&sha(bundle.estatico)===sha(lectura.estatico),'El contenido difiere de la lectura');
  exigir(cat.revision_catalogo===lectura.revision&&cat.texto.sha256===sha(txt),'Revisión del catálogo');
  const contar=k=>cat.nucleos.reduce((n,x)=>n+x[k].length,0);
  exigir(cat.nucleos.length===16&&contar('manifestaciones')===56&&contar('evidencias')===49,'Recuento del catálogo');
  const {buildStore}=await modulo('store.js');
  const {loadFreeGraph}=await modulo('views/labFreePlaygroundView.js');
  const {prepareTreeData}=await modulo('lab/argumentTreeData.js');
  const g=await loadFreeGraph(buildStore(bundle.tags,bundle),AbortSignal.timeout(45000));
  const tree=prepareTreeData(g,await (await local('/lab/arboles-lectura.json')).json());
  exigir(tree.data.P[27].es.includes(ed.despues),'Falta la lectura de §27');
  for(const s of ['excelencia','cumplimiento'])exigir(g.nodes.has('sentido:estatico:teleios:'+s),'Falta sentido '+s);
  for(const m of ['bienaventurado','feliz'])exigir(g.nodes.get('manifestacion:n04:'+m)?.props.sentido===null,'Manifestación ausente o con sentido asignado '+m);
  for(const e of ['duracion.bondad','vida.actividad.divina'])exigir(g.nodes.get('enigma:'+e)?.props.estado==='abierto','Falta enigma abierto '+e);
  exigir(g.nodes.get('ergon:h.ergon.vida')?.props.estado_eje==='en construcción','Estado del eje');
  exigir(!g.issues.some(i=>i.id==='1098a18-20'),'Anclaje de §27');
  exigir(g.issues.every(i=>['1101a6-8','1101a19-21','1102a18-23'].includes(i.id)),'El grafo contiene avisos adicionales. Revisá los recursos de la aplicación.');
  console.log('M1 VERIFICADA · texto, contenido, lectura, catálogo, Playground y Árboles');
  console.log(g.nodes.size,'nodos ·',g.edges.size,'aristas');
  for(const i of g.issues)console.log('Aviso',i.id??i.tipo??'grafo',i.message??'revisar referencia');
}catch(e){
  console.error('Verificación detenida.',e.message,'Comprobá que la app local esté iniciada en el puerto configurado.');
  process.exitCode=1;
}finally{globalThis.fetch=original}
