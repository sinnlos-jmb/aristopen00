import {readFileSync,writeFileSync,mkdirSync,lstatSync} from 'node:fs';
import {resolve,join,dirname} from 'node:path';
import {homedir} from 'node:os';
import {sha,exige as ok} from '../m22a/anclas.mjs';
import {leerTablas as evidencias} from '../m22c/evidencias.repository.mjs';
import {leerTablas as manifestaciones} from '../m23b/manifestaciones.repository.mjs';
import {plan} from './plan.mjs';
import {plan as anterior,PRE} from '../m27a4/plan.mjs';
import {proyectar as usos} from '../m23b/manifestaciones.repository.mjs';
import {proyectar as proyectarEv} from '../m22c/evidencias.repository.mjs';
// Comprobar la base reproducible sin depender de la ruta de una copia anterior.
function confirmarBase(s,raw,ev,ma){
 const d=JSON.parse(raw),m=structuredClone(ma);
 ok(d.catalogo?.formacion_deseo&&d.catalogo.horizontes_abiertos.length===124,'Se requiere M2.7a.4 activa');
 delete d.catalogo.formacion_deseo;
 const extras=new Set(d.catalogo.horizontes_abiertos.splice(114).map(h=>'horizonte:'+h.id));
 d.red.aristas=d.red.aristas.filter(e=>!extras.has(e.de));
 const tipos=new Set(m.relaciones_contextuales.filter(e=>e.id?.startsWith('m27a4.n16.')).map(e=>e.tipo_id));
 ok(tipos.size===4,'Revisá las relaciones de n16');
 m.tipos_relacion_contextual=m.tipos_relacion_contextual.filter(e=>!tipos.has(e.id));
 m.relaciones_contextuales=m.relaciones_contextuales.filter(e=>!e.id?.startsWith('m27a4.n16.'));
 const base={...s,m1:proyectarEv(usos(d,m),ev,s.tags.unidades)};
 ok(sha(base)===PRE&&sha(anterior(base,d,ev,m).x)===sha(s),'La revisión difiere de M2.7a.4. Se conserva la edición.');
}
import {lf} from './archivos.mjs';
const key='labo.edicion.EN.I.7.27.v1';
const tablas=['documentos'];
function ruta(config){
 const {host,port,database}=config.db;
 return join(homedir(),'.agora','respaldos','M27a5-'+sha([resolve('.'),host,port,database]).slice(0,20)+'.json');
}
export function respaldo(config,arch,datos){
 const file=ruta(config);
 if(datos&&!lstatSync(file,{throwIfNoEntry:false})){
  ok(arch.original,'Se necesita el respaldo original de M2.7a.4');
  mkdirSync(dirname(file),{recursive:true,mode:0o700});
  writeFileSync(file,JSON.stringify({datos,huella:sha(datos)}),{flag:'wx',mode:0o600,flush:true});
 }
 ok(lstatSync(file,{throwIfNoEntry:false})?.isFile(),'Falta el respaldo privado de M2.7a.5');
 const {datos:b,huella}=JSON.parse(readFileSync(file,'utf8'));
 ok(sha(b)===huella&&b.base===PRE&&(!datos||sha(datos)===huella),'Revisá el respaldo privado');
 ok(b.firma===sha(arch.items.map(f=>lf(f.despues)))&&sha(b.antes)===sha(arch.items.map(f=>f.antes)),'Archivos distintos de la copia de instalación');
 return b;
}
export async function inspeccionar(c,app,files,lock=false){
 const qs='?';
 const info=await c.query('SELECT ENGINE AS motor FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ('+qs+')',tablas);
 ok(info.length===1&&info.every(t=>t.motor==='InnoDB'),'Se requieren la tabla documentos en InnoDB');
 const tr=await c.query('SELECT TRIGGER_NAME FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA=DATABASE() AND EVENT_OBJECT_TABLE IN ('+qs+')',tablas);
 ok(!tr.length,'Revisá los disparadores locales');
 const rows=await c.query('SELECT contenido FROM documentos WHERE clave=?'+(lock?' FOR UPDATE':''),[key]);
 ok(rows.length===1&&typeof rows[0].contenido==='string','Revisá la edición del Libro I');
 const raw=rows[0].contenido;
 let bundle;
 const s=await app.sql.snapshotEnConexion(c,async conn=>bundle=await app.contenido.buildBundle(conn));
 const revision=sha(s),activa=!!s.m1.catalogo.ergon_revisado;
 let b,x;
 if(!activa){
  const ev=await evidencias(c),ma=await manifestaciones(c);
  confirmarBase(s,raw,ev,ma);
  const data=plan(s,JSON.parse(raw),ev,ma);
  x=data.x;
  b={base:PRE,pre:revision,post:sha(x),original:raw,destino:data.destino,antes:files.items.map(f=>f.antes),firma:sha(files.items.map(f=>lf(f.despues)))};
  if(!files.original)respaldo(app.config,files,b);
 }else{
  ok(s.m1.catalogo.formacion_deseo,'Se esperaba la revisión M2.7a.4 o M2.7a.5. No se sobrescriben cambios.');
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
 await una(c,'UPDATE documentos SET contenido=? WHERE clave=? AND BINARY contenido=BINARY ?',[rev?b.original:b.destino,key,rev?b.destino:b.original]);
}
