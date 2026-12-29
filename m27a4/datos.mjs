import {readFileSync,writeFileSync,mkdirSync,lstatSync} from 'node:fs';
import {resolve,join,dirname} from 'node:path';
import {homedir} from 'node:os';
import {sha,exige as ok} from '../m22a/anclas.mjs';
import {leerTablas as evidencias} from '../m22c/evidencias.repository.mjs';
import {leerTablas as manifestaciones} from '../m23b/manifestaciones.repository.mjs';
import {plan,PRE} from './plan.mjs';
import {lf} from './archivos.mjs';
const key='labo.edicion.EN.I.7.27.v1';
const tablas=['documentos','tipos_relacion_contextual','relaciones_contextuales'];
function ruta(config){
 const {host,port,database}=config.db;
 return join(homedir(),'.agora','respaldos','M27a4-'+sha([resolve('.'),host,port,database]).slice(0,20)+'.json');
}
export function respaldo(config,arch,datos){
 const file=ruta(config);
 if(datos&&!lstatSync(file,{throwIfNoEntry:false})){
  ok(arch.original,'Se necesita el respaldo original de M2.7a.3');
  mkdirSync(dirname(file),{recursive:true,mode:0o700});
  writeFileSync(file,JSON.stringify({datos,huella:sha(datos)}),{flag:'wx',mode:0o600,flush:true});
 }
 ok(lstatSync(file,{throwIfNoEntry:false})?.isFile(),'Falta el respaldo privado de M2.7a.4');
 const {datos:b,huella}=JSON.parse(readFileSync(file,'utf8'));
 ok(sha(b)===huella&&b.pre===PRE&&(!datos||sha(datos)===huella),'Revisá el respaldo privado');
 ok(b.firma===sha(arch.items.map(f=>lf(f.despues)))&&sha(b.antes)===sha(arch.items.map(f=>f.antes)),'Archivos distintos de la copia de instalación');
 return b;
}
export async function inspeccionar(c,app,files,lock=false){
 const qs='?,?,?';
 const info=await c.query('SELECT ENGINE AS motor FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ('+qs+')',tablas);
 ok(info.length===3&&info.every(t=>t.motor==='InnoDB'),'Se requieren las tres tablas InnoDB');
 const tr=await c.query('SELECT TRIGGER_NAME FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA=DATABASE() AND EVENT_OBJECT_TABLE IN ('+qs+')',tablas);
 ok(!tr.length,'Revisá los disparadores locales');
 const rows=await c.query('SELECT contenido FROM documentos WHERE clave=?'+(lock?' FOR UPDATE':''),[key]);
 ok(rows.length===1&&typeof rows[0].contenido==='string','Revisá la edición del Libro I');
 const raw=rows[0].contenido;
 let bundle;
 const s=await app.sql.snapshotEnConexion(c,async conn=>bundle=await app.contenido.buildBundle(conn));
 const revision=sha(s),activa=revision!==PRE;
 let b,x;
 if(!activa){
  const data=plan(s,JSON.parse(raw),await evidencias(c),await manifestaciones(c));
  x=data.x;
  b={pre:PRE,post:sha(x),original:raw,destino:data.destino,tipos:data.tipos,aristas:data.aristas,antes:files.items.map(f=>f.antes),firma:sha(files.items.map(f=>lf(f.despues)))};
  if(!files.original)respaldo(app.config,files,b);
 }else{
  ok(s.m1.catalogo.formacion_deseo,'Se esperaba la revisión M2.6d o M2.7a.4. No se sobrescriben cambios.');
  b=respaldo(app.config,files);
  ok(b.post===revision&&b.destino===raw,'Existen cambios posteriores. Se conserva la edición.');
  x=s;
 }
 return {revision,activa,x,b,bundle};
}
async function una(c,sql,params){
 const r=await c.query(sql,params);
 ok(r.affectedRows===1&&!r.warningStatus,'Escritura inesperada en '+sql.split(' ').slice(0,3).join(' '));
}
export async function escribir(c,b,rev){
 const groups=[['tipos_relacion_contextual',b.tipos,['id','familia_id','orden']],['relaciones_contextuales',b.aristas,['id','nucleo_id','manifestacion_origen_id','manifestacion_destino_id','tipo_id','justificacion','voz','estado','orden']]];
 for(const [table,rows,fields] of rev?groups.reverse():groups){
  for(const row of rows){
   const query=rev?'DELETE FROM '+table+' WHERE '+fields.map(k=>k+'=?').join(' AND '):'INSERT INTO '+table+' ('+fields.join(',')+') VALUES ('+fields.map(()=>'?').join(',')+')';
   await una(c,query,fields.map(k=>row[k]));
  }
 }
 await una(c,'UPDATE documentos SET contenido=? WHERE clave=? AND BINARY contenido=BINARY ?',[rev?b.original:b.destino,key,rev?b.destino:b.original]);
}
