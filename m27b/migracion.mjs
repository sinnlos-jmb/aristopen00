import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {archivos,cambios,escribir,guardar,soloArchivo,paquete,lf} from './archivos.mjs';
import {firma,leer,resolver,documento,contexto} from './notas.mjs';
import {preparar,existe,publicar,comprobar,exclusivo} from './almacen.mjs';
import {proyectarNotas,ejemplosNotas} from './notasLaterales.mjs';
const ok=(x,m)=>{if(!x)throw Error(m)};
const modulo=r=>import(pathToFileURL(resolve(r)).href);
const [modo,arg]=process.argv.slice(2);
const semilla=JSON.parse(paquete('edicion.json'));
async function probar(dir,d){
 const lab=k=>modulo(join(dir,'js/lab',k+'.js'));
 const {graphBuilder}=await lab('freeGraph'),{runGraphQuery}=await lab('graphQuery');
 const b=graphBuilder('notas','prueba');
 for(const [k,v] of Object.entries(d.destinos))if(!['Paseo','Parada'].includes(v.clase))b.node(k,v.clase,{id:k,titulo:v.titulo});
 proyectarNotas(b,d);
 const g=b.finish();
 const enlaces=[...g.edges.values()].filter(e=>e.type==='TIENE_NOTA');
 ok(!g.issues.length&&enlaces.length===d.usos.length&&g.counts.get('Nota')===d.notas.length,'Revisá el grafo de notas');
 for(const [title,q] of ejemplosNotas){
  if(q.includes(':Parada')&&!g.counts.has('Parada'))continue;
  runGraphQuery(q,g);
 }
}
function resumen(d){
 console.log(d.notas.length+' notas · '+d.usos.length+' usos · '+new Set(d.usos.map(u=>u.destino)).size+' destinos');
 console.log('Lectura, Educación, fichas, Paseos y Playground · Texto bilingüe intacto');
 for(const n of d.notas)if(!n.origen)console.log(n.tipo+' · '+n.titulo+' · '+n.estado);
}
async function app(config,info,datos){
 const pedir=async ruta=>{
  const r=await fetch('http://127.0.0.1:'+config.port+'/'+ruta,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(30000)});
  ok(r.ok,'HTTP '+r.status+' · '+ruta);return r;
 };
 const r=await pedir('api/labo/notas-laterales');
 ok(r.headers.get('content-type')?.includes('json'),'Reiniciá el servidor de la aplicación');
 const doc=await r.json();
 ok(JSON.stringify(doc)===JSON.stringify(datos),'La edición servida difiere de MariaDB');
 for(const f of info.items)if(f.web)ok(lf(await (await pedir(f.web)).text())===lf(f.despues),'Revisá '+f.web);
 console.log('M2.7b VERIFICADA · Edición, índice de usos, API y módulos · '+datos.revision);
}
async function main(){
 const conArg=['--exportar','--validar','--publicar','--restaurar'].includes(modo);
 ok((conArg||['--check','--aplicar','--app','--revertir','--historial'].includes(modo))&&process.argv.length===(conArg?4:3),'Revisá las opciones de m27b/LEEME.md');
 const {config}=await modulo('src/config.js');
 const dir=config.publicDir,info=archivos(dir);
 if(modo==='--revertir'){
  escribir(cambios(info,true));ok(archivos(dir).anterior,'Revisá la restauración');
  return console.log('M2.7a.5.1 restaurada · Se conserva el historial de notas en MariaDB');
 }
 const {EDUCATION_PILOT}=await modulo(join(dir,'js/bot/educationPilotData.js'));
 const {leer:leerPaseos}=await modulo('src/labo/paseos-m27.mjs');
 const dbmod=await modulo('src/utils/db.js');
 const ctx=db=>contexto(db,EDUCATION_PILOT,leerPaseos);
 try{
  const db=await dbmod.getPool().getConnection();
  try{
   if(modo==='--aplicar')return await exclusivo(db,async()=>{
    const context=await ctx(db);
    const actual=await existe(db)===2?await leer(db):null;
    await probar(dir,resolver(actual?.edicion??semilla,...context));
    const items=cambios(info,false);
    if(await existe(db)!==2)await preparar(db);
    const doc=actual??await publicar(db,null,semilla,context);
    await comprobar(db,doc);
    escribir(items);ok(archivos(dir).activa,'Revisá los archivos del servidor y el cliente');
    resumen(documento(doc,context));
    if(items.length)console.log('Respaldo privado validado en ~/.agora/respaldos');
    return console.log('M2.7b activa ·',doc.revision);
   });
   const total=await existe(db);
   ok(total===2||modo==='--check','Primero ejecutá --aplicar');
   const doc=total===2?await leer(db):null;
   if(doc)await comprobar(db,doc);
   if(modo==='--historial')return console.table(await db.query('SELECT numero,anterior,publicada,huella FROM agora_notas_ediciones ORDER BY numero DESC'));
   if(modo==='--exportar'){
    ok(doc,'Falta la publicación');guardar(resolve(arg),JSON.stringify(doc,null,2)+'\n');
    return console.log('Borrador guardado ·',doc.revision);
   }
   const context=await ctx(db);
   if(modo==='--check'||modo==='--app'){
    const d=documento(doc??{revision:'simulada',edicion:semilla},context);
    await probar(dir,d);
    console.log('M2.7b',info.activa&&doc?'activa':'simulada',doc?.revision??firma(JSON.stringify(semilla)));
    if(total===1)console.log('Alta SQL incompleta · --aplicar intentará completarla');
    resumen(d);
    if(modo==='--check')return console.log('Comprobación correcta · solo lectura');
    ok(info.activa&&doc,'Primero aplicá M2.7b');return await app(config,info,d);
   }
   ok(info.activa&&doc,'Primero aplicá M2.7b');
   let copia;
   if(modo==='--restaurar'){
    ok(/^[1-9]\d*$/.test(arg),'Número de edición inválido');
    const previa=await leer(db,arg);ok(previa,'No existe esa revisión');
    copia={revision:doc.revision,edicion:previa.edicion};
   }else copia=JSON.parse(soloArchivo(resolve(arg)).replace(/^\uFEFF/,''));
   ok(copia.revision===doc.revision,'La edición cambió. Volvé a exportar.');
   const d=resolver(copia.edicion,...context);
   await probar(dir,d);resumen(d);
   if(modo==='--validar')return console.log('Borrador compatible · solo lectura');
   const nueva=await exclusivo(db,async()=>publicar(db,copia.revision,copia.edicion,await ctx(db)));
   console.log(nueva.revision===doc.revision?'Sin cambios':'Edición publicada',nueva.revision);
  }finally{db.release()}
 }finally{await dbmod.closePool()}
}
main().catch(e=>{console.error('M2.7b DETENIDA ·',e.sqlState?'Revisá la conexión y los permisos de MariaDB · '+e.code:e.message);process.exitCode=1});
