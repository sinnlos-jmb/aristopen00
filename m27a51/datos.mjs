import {readFileSync,writeFileSync,mkdirSync,lstatSync} from 'node:fs';
import {resolve,join,dirname} from 'node:path';
import {homedir} from 'node:os';
import {sha,exige as ok} from '../m22a/anclas.mjs';
import {fedro,lectura} from './caso.mjs';
import {escribir} from '../m27a5/datos.mjs';
export {escribir};
const PRE='M2.7a.5';
const previo='Fedro defiende una acusación ante el tribunal. Advierte que una de las razones que podrían asegurarle la victoria es falsa. Puede ocultarlo y persuadir a los jueces o corregirse y arriesgarse a perder el juicio. ¿Qué juzgamos cuando decimos que ha hablado bien? ¿La eficacia del orador, la justicia del ciudadano o la excelencia del hombre?';
import {lf} from './archivos.mjs';
const key='labo.edicion.EN.I.7.27.v1';
const tablas=['documentos'];
function ruta(config){
 const {host,port,database}=config.db;
 return join(homedir(),'.agora','respaldos','M27a51-'+sha([resolve('.'),host,port,database]).slice(0,20)+'.json');
}
export function respaldo(config,arch,datos){
 const file=ruta(config);
 if(datos&&!lstatSync(file,{throwIfNoEntry:false})){
  ok(arch.original,'Se necesita el respaldo original de M2.7a.5');
  mkdirSync(dirname(file),{recursive:true,mode:0o700});
  writeFileSync(file,JSON.stringify({datos,huella:sha(datos)}),{flag:'wx',mode:0o600,flush:true});
 }
 ok(lstatSync(file,{throwIfNoEntry:false})?.isFile(),'Falta el respaldo privado de M2.7a.5.1');
 const {datos:b,huella}=JSON.parse(readFileSync(file,'utf8'));
 ok(sha(b)===huella&&b.base===PRE&&(!datos||sha(datos)===huella),'Revisá el respaldo privado');
 ok(b.firma===sha(arch.items.map(f=>lf(f.despues)))&&sha(b.antes)===sha(arch.items.map(f=>f.antes)),'Archivos distintos de la copia de instalación');
 return b;
}
export async function inspeccionar(c,app,files,lock=false){
 const qs='?';
 const info=await c.query('SELECT ENGINE AS motor FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ('+qs+')',tablas);
 ok(info.length===1&&info.every(t=>t.motor==='InnoDB'),'Se requiere la tabla documentos en InnoDB');
 const tr=await c.query('SELECT TRIGGER_NAME FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA=DATABASE() AND EVENT_OBJECT_TABLE IN ('+qs+')',tablas);
 ok(!tr.length,'Revisá los disparadores locales');
 const rows=await c.query('SELECT contenido FROM documentos WHERE clave=?'+(lock?' FOR UPDATE':''),[key]);
 ok(rows.length===1&&typeof rows[0].contenido==='string','Revisá la edición del Libro I');
 const raw=rows[0].contenido;
 let bundle;
 const s=await app.sql.snapshotEnConexion(c,async conn=>bundle=await app.contenido.buildBundle(conn));
 const r=s.m1.catalogo.ergon_revisado;
 const doc=JSON.parse(raw);
 ok(r?.version===PRE&&r.preguntas?.length===12&&r.estado_hipotesis==='abierta'&&sha(r)===sha(doc.catalogo.ergon_revisado),'Se requiere la ficha de M2.7a.5');
 const revision=sha(s),activa=!!r.lectura_fedro;
 let b,x;
 if(!activa){
  ok(r.fedro===previo&&!Object.hasOwn(r,'lectura_fedro'),'El caso de Fedro tiene cambios locales. Se conservan.');
  x=structuredClone(s);
  for(const cat of [x.m1.catalogo,doc.catalogo]){
   cat.ergon_revisado.fedro=fedro;
   cat.ergon_revisado.lectura_fedro=lectura;
  }
  b={base:PRE,pre:revision,post:sha(x),original:raw,destino:JSON.stringify(doc),antes:files.items.map(f=>f.antes),firma:sha(files.items.map(f=>lf(f.despues)))};
  if(!files.original)respaldo(app.config,files,b);
 }else{
  ok(r.fedro===fedro&&sha(r.lectura_fedro)===sha(lectura),'La escena tiene otra versión');
  b=respaldo(app.config,files);
  ok(b.post===revision&&b.destino===raw,'Existen cambios posteriores. Se conserva la edición.');
  x=s;
 }
 return {revision,activa,x,b,bundle};
}
