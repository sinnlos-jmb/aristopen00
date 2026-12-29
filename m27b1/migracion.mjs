import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {sha,exige as ok} from '../m22a/anclas.mjs';
import {archivos,guardar,soloArchivo} from './archivos.mjs';
import {inspeccionar,aplicar} from './datos.mjs';
import {verificar} from './verificar.mjs';
import {validar} from './plan.mjs';
import {exclusivo,publicar} from '../m27b/almacen.mjs';
import {leer,contexto,resolver} from '../m27b/notas.mjs';
import {leer as leerPaseos} from '../src/labo/paseos-m27.mjs';
const mod=p=>import(pathToFileURL(resolve(p)).href);
const src=p=>mod('src/'+p+'.js');
const [modo,arg]=process.argv.slice(2);
const ops=['--exportar','--validar','--publicar','--restaurar'];
const edicion=ops.includes(modo)||modo==='--historial';
async function lectura(db,fn){
 await db.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
 await db.query('START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY');
 try{return await fn()}finally{await db.rollback()}
}
async function editar(db,p,edu){
 const doc=p.actual;
 if(modo==='--historial')return console.table(await db.query('SELECT numero,anterior,publicada,huella FROM agora_notas_ediciones ORDER BY numero DESC'));
 if(modo==='--exportar'){
  guardar(resolve(arg),JSON.stringify(doc,null,2)+'\n');
  return console.log('Borrador guardado ·',doc.revision);
 }
 let copia;
 if(modo==='--restaurar'){
  ok(/^[1-9]\d*$/.test(arg),'Número de edición inválido');
  const previa=await leer(db,arg);ok(previa,'No existe esa revisión');
  copia={revision:doc.revision,edicion:previa.edicion};
 }else copia=JSON.parse(soloArchivo(resolve(arg)).replace(/^\uFEFF/,''));
 ok(copia.revision===doc.revision,'La edición cambió. Volvé a exportar.');
 const ctx=await contexto(db,edu,leerPaseos);
 resolver(copia.edicion,...ctx);validar(p.x.m1.catalogo,copia.edicion);
 if(modo==='--validar')return console.log('Borrador compatible · solo lectura');
 const nueva=await publicar(db,copia.revision,copia.edicion,ctx);
 console.log(nueva.revision===doc.revision?'Sin cambios':'Edición publicada',nueva.revision);
}
async function main(){
 ok((edicion||['--check','--aplicar','--app'].includes(modo))&&process.argv.length===(ops.includes(modo)?4:3),'Consultá m27b1/LEEME.md');
 const {config}=await src('config'),db=await src('utils/db');
 const a=archivos(config.publicDir),real=modo==='--app';
 const lock='agora-m22c-'+sha(config.db.database).slice(0,20);
 let c,tomado=false;
 const hook=a.simular();
 try{
  const {EDUCATION_PILOT:edu}=await mod(join(config.publicDir,'js/bot/educationPilotData.js'));
  const app={config,sql:await src('labo/snapshot'),contenido:await src('services/contenido.service'),servicio:await src('labo/corpus-service'),edicion:await src('labo/edicion-m1')};
  c=await db.getPool().getConnection();
  async function operar(){
   const p=await lectura(c,()=>inspeccionar(c,app,edu));
   if(real||edicion)ok(a.activa&&p.activa,'Aplicá primero M2.7b.1 y reiniciá el servidor');
   if(edicion)return editar(c,p,edu);
   console.log('Revisión actual',p.pre);
   const g=await verificar(app,p.x,p.bundle,a,real,p.notas);
   console.log('M2.7b.1',p.activa&&a.activa?'activa':a.anterior&&!p.activa?'simulada':'parcial · completar con --aplicar',p.post);
   console.log('§51 · Escuchar, obedecer, concordar · Colli · El enigma de la obediencia · Fedro');
   console.log('ὁμοφωνεῖν · συμφωνεῖν · ὁμολόγως · III.4, III.12 y VI.2');
   console.log('Hipótesis abierta ·',p.notas.estudio51.hipotesis);
   for(const t of p.notas.estudio51.preguntas)console.log(t.destacada?'★':'·',t.grupo,'·',t.previa?'reutilizada':'nueva en la red',t.formulacion||t.pregunta);
   console.log('Fedro ante el tribunal ·',p.x.m1.catalogo.ergon_revisado.fedro.split('\n').at(-1));
   console.log(p.notas.notas.length,'notas ·',p.notas.usos.length,'usos · 14 interrogantes (12 nuevos y 2 reutilizados) ·',p.x.m1.catalogo.horizontes_abiertos.length,'pendientes · Texto bilingüe intacto',g);
   if(modo==='--aplicar')return aplicar(c,app,a,p,edu);
   console.log(real?'M2.7b.1 VERIFICADA · MariaDB, lector, catálogo, notas, fichas, Playground y Árboles':'Comprobación correcta · solo lectura');
  }
  if(['--aplicar','--publicar','--restaurar'].includes(modo)){
   const [r]=await c.query('SELECT GET_LOCK(?,5) AS obtenido',[lock]);
   tomado=Number(r.obtenido)===1;ok(tomado,'Otra migración en curso');
   return await exclusivo(c,operar);
  }
  return await operar();
 }finally{
  hook.deregister();
  try{if(tomado)await c.query('SELECT RELEASE_LOCK(?) AS liberado',[lock])}finally{c?.release();await db.closePool()}
 }
}
main().catch(e=>{console.error('M2.7b.1 DETENIDA ·',e.sqlState?'Revisá MariaDB · '+e.code:e.message);process.exitCode=1});

