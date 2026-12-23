import {readFileSync,writeFileSync,mkdirSync,lstatSync} from 'node:fs';
import {resolve,join,dirname} from 'node:path';
import {homedir} from 'node:os';
import {sha,exige as ok} from '../m22a/anclas.mjs';

import {leerTablas as evidencias} from '../m22c/evidencias.repository.mjs';
import {leerTablas as manifestaciones} from '../m23b/manifestaciones.repository.mjs';
import {proyectar,docs,editables,ed,PRE} from './plan.mjs';
import {archivo,lf} from './archivo.mjs';
import {simularApp} from './grafo.mjs';
import {revisar} from '../m23b/laboratorio.mjs';
const tablas=['documentos','subunidades','evidencias','nucleo_evidencia','manifestaciones'];
async function validarTablas(c){
 const qs=tablas.map(()=>'?').join(',');
 const info=await c.query('SELECT ENGINE AS motor FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ('+qs+')',tablas);
 ok(info.length===tablas.length&&info.every(x=>x.motor==='InnoDB'),'Se requiere InnoDB');
 const tr=await c.query('SELECT TRIGGER_NAME FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA=DATABASE() AND EVENT_OBJECT_TABLE IN ('+qs+')',tablas);
 ok(!tr.length,'Revisar disparadores locales');
}
async function valor(c,tabla,campo,k,id,lock){
 const filas=await c.query('SELECT '+campo+' AS dato FROM '+tabla+' WHERE '+k+'=?'+(lock?' FOR UPDATE':''),[id]);
 ok(filas.length===1&&typeof filas[0].dato==='string','Falta '+id);
 return filas[0].dato;
}
function ruta(config){
 const {host,port,database}=config.db;
 return join(homedir(),'.agora','respaldos','M23i-'+sha([resolve('.'),host,port,database]).slice(0,20)+'.json');
}
export function respaldo(config,a,datos){
 const path=ruta(config);
 if(datos&&!lstatSync(path,{throwIfNoEntry:false})){
   ok(a.original,'Archivo modificado sin respaldo anterior');
   mkdirSync(dirname(path),{recursive:true,mode:0o700});
   writeFileSync(path,JSON.stringify({datos,huella:sha(datos)}),{flag:'wx',mode:0o600,flush:true});
 }
 ok(lstatSync(path,{throwIfNoEntry:false})?.isFile(),'Falta el respaldo privado M2.3i');
 const b=JSON.parse(readFileSync(path,'utf8')),v=b.datos;
 ok(sha(v)===b.huella&&v.pre===PRE&&v.ed===sha(ed)&&sha(v.archivo.map(lf))===sha(a.antes.map(lf))&&
    sha(a.despues.map(lf))===v.proyeccion&&(!datos||sha(datos)===b.huella),'Respaldo incompatible. Se conserva.');
 return v;
}
export async function inspeccionar(c,app,lock=false){
 const a=archivo(app.config.publicDir),{config,sql,contenido,mod}=app;
 await validarTablas(c);
 const documentos=[];
 for(const id of docs)documentos.push(await valor(c,'documentos','contenido','clave',id,lock));
 const filas=[];
 for(const {id,intro} of editables){
  const ancla=await valor(c,'subunidades','es_ancla','id',id,lock);
  filas.push({id,ancla,...(intro?{intro:await valor(c,'subunidades','intro','id',id,lock)}:{})});
 }
 const ev=await evidencias(c),ma=await manifestaciones(c),ss=await app.sentidos.leerTablas(c);
 ss.vinculos.sort((a,b)=>a.concepto_id<b.concepto_id?-1:a.concepto_id>b.concepto_id?1:a.orden-b.orden);
 let bundle;
 const s=await sql.snapshotEnConexion(c,async conn=>bundle=await contenido.buildBundle(conn));
 const revision=sha(s),activa=revision!==PRE;
 const raw=JSON.parse(documentos[0]),subs=s.tags.unidades.flatMap(u=>u.subunidades);
 ok(JSON.parse(documentos[1])===s.textRaw&&sha(JSON.parse(documentos[2]))===sha(s.tags.parrafos),'Texto o párrafos divergentes');
 for(const f of filas){
  const u=subs.find(t=>t.id===f.id);
  ok(sha(JSON.parse(f.ancla))===sha(u.es_ancla)&&(!Object.hasOwn(f,'intro')||f.intro===u.intro),'Datos divergentes en '+f.id);
 }
 const uso=ma.manifestaciones.find(m=>m.nucleo_id==='n12'&&m.clave_local==='obediencia');
 ok(uso?.determinacion,'Falta la manifestación de obediencia');
 const actual={documentos,filas,determinacion:uso.determinacion};
 let x,b;
 if(!activa){
   ok(ev.evidencias.length===70&&ev.vinculos.length===71,'Se esperaba M2.3h');
   ok(ma.manifestaciones.length===75,'Revisá el estado inicial de las manifestaciones');
   const p=proyectar(s,raw,ev,ma,mod);
   x=p.x;
   b={pre:PRE,post:sha(x),ed:sha(ed),archivo:a.antes,proyeccion:sha(a.despues.map(lf)),
      original:actual,destino:p.destino,altas:p.altas,enlaces:p.enlaces,modelo:sha([ss,p.ev,p.ma])};
 }else{
   ok(a.instalado,'La base no coincide con M2.3h y falta el ajuste de Árboles. Comprobar versión.');
   b=respaldo(config,a);
   ok(revision===b.post&&sha(actual)===sha(b.destino)&&sha([ss,ev,ma])===b.modelo,'Cambios posteriores o edición distinta. No se sobrescribe.');
   x=s;
 }
 const dir=config.publicDir,fuente=readFileSync(join(dir,'js/lab/semanticReview.js'),'utf8');
 ok(sha(lf(fuente))==='7980f4cfe555e5b6f12fe8d3ba0f57870bea2f471d4cada1c00be733c6e443d8','Revisión del laboratorio distinta');
 const hook=a.interceptar();
 try{
 const edicion=await import('../src/labo/edicion-m1.js');
 await revisar(dir,fuente,x.m1.catalogo,{...x,txt:x.textRaw,revision:b.post});
 const g=await simularApp(dir,x,bundle,app.servicio,edicion);
 return {a,x,b,activa,revision,g};
 }finally{hook.deregister()}
}
async function una(c,q,args){
 const r=await c.query(q,args);
 ok(r.affectedRows===1&&!r.warningStatus,'Escritura inesperada en '+q.split(' ').slice(0,3).join(' '));
}
export async function escribir(c,b,rev){
 const t=rev?b.original:b.destino;
 if(rev){
  for(const v of b.enlaces)await una(c,'DELETE FROM nucleo_evidencia WHERE nucleo_id=? AND evidencia_id=? AND orden=?',[v.nucleo_id,v.evidencia_id,v.orden]);
  for(const e of b.altas)await una(c,'DELETE FROM evidencias WHERE id=? AND subunidad_id=?',[e.id,e.subunidad_id]);
 }else{
  for(const e of b.altas)await una(c,'INSERT INTO evidencias (id,obra,libro,subunidad_id,parrafo_local,gr_ancla,es_ancla) VALUES (?,?,?,?,?,?,?)',
   [e.id,e.obra,e.libro,e.subunidad_id,e.parrafo_local,e.gr_ancla,e.es_ancla]);
  for(const v of b.enlaces)await una(c,'INSERT INTO nucleo_evidencia (nucleo_id,evidencia_id,orden) VALUES (?,?,?)',[v.nucleo_id,v.evidencia_id,v.orden]);
 }
 for(const f of t.filas){
  if(Object.hasOwn(f,'intro'))await una(c,'UPDATE subunidades SET es_ancla=?, intro=? WHERE id=?',[f.ancla,f.intro,f.id]);
  else await una(c,'UPDATE subunidades SET es_ancla=? WHERE id=?',[f.ancla,f.id]);
 }
 await una(c,'UPDATE manifestaciones SET determinacion=? WHERE nucleo_id=? AND clave_local=?',[t.determinacion,'n12','obediencia']);
 for(const [i,id] of docs.entries())await una(c,'UPDATE documentos SET contenido=? WHERE clave=?',[t.documentos[i],id]);
}
