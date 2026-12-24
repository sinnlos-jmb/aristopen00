import {readFileSync,writeFileSync,mkdirSync,lstatSync} from 'node:fs';
import {resolve,join,dirname} from 'node:path';
import {homedir} from 'node:os';
import {sha,exige as ok} from '../m22a/anclas.mjs';

import {leerTablas as evidencias} from '../m22c/evidencias.repository.mjs';
import {leerTablas as manifestaciones} from '../m23b/manifestaciones.repository.mjs';
import {proyectar,docs,puente,ed,PRE} from './plan.mjs';
import {archivo,lf} from './archivo.mjs';
import {simularApp} from './grafo.mjs';
import {revisar} from '../m23b/laboratorio.mjs';
const tablas=['documentos','subunidades','evidencias','nucleo_evidencia','sentidos','concepto_sentido','subunidad_conceptos','manifestaciones','subunidad_relaciones','relacion_destinos'];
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
 return join(homedir(),'.agora','respaldos','M23n-'+sha([resolve('.'),host,port,database]).slice(0,20)+'.json');
}
export function respaldo(config,a,datos){
 const path=ruta(config);
 if(datos&&!lstatSync(path,{throwIfNoEntry:false})){
   ok(a.original,'Archivo modificado sin respaldo anterior');
   mkdirSync(dirname(path),{recursive:true,mode:0o700});
   writeFileSync(path,JSON.stringify({datos,huella:sha(datos)}),{flag:'wx',mode:0o600,flush:true});
 }
 ok(lstatSync(path,{throwIfNoEntry:false})?.isFile(),'Falta el respaldo privado M2.3n');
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
 const datos=await c.query('SELECT r.id, r.voz, r.cond AS condicion, d.tipo, d.t FROM subunidad_relaciones r JOIN relacion_destinos d ON d.relacion_id=r.id AND d.orden=0 WHERE r.subunidad_id=? AND r.orden=0'+(lock?' FOR UPDATE':''),[puente]);
 ok(datos.length===1,'Falta la relación de §18');
 const row=datos[0],relacion=[row.voz,row.condicion,row.tipo,row.t];
 const clave=await valor(c,'subunidades','claves','id',puente,lock);
 const ev=await evidencias(c),ma=await manifestaciones(c),ss=await app.sentidos.leerTablas(c);
 ss.vinculos.sort((a,b)=>a.concepto_id<b.concepto_id?-1:a.concepto_id>b.concepto_id?1:a.orden-b.orden);
 let bundle;
 const s=await sql.snapshotEnConexion(c,async conn=>bundle=await contenido.buildBundle(conn));
 const revision=sha(s),activa=revision!==PRE;
 const raw=JSON.parse(documentos[0]),subs=s.tags.unidades.flatMap(u=>u.subunidades);
 ok(sha(JSON.parse(documentos[1]))===sha(s.tags.parrafos),'Párrafos divergentes');
 const u=subs.find(t=>t.id===puente),r=u.relaciones[0],d=r.destinos[0];
 ok(sha(JSON.parse(clave))===sha(u.claves)&&sha(relacion)===sha([r.voz,r.cond,d.tipo,d.t]),'Datos divergentes en §18');
 const actual={documentos,clave,relacion};
 let x,b;
 if(!activa){
   ok(ev.evidencias.length===74&&ev.vinculos.length===75,'Se esperaba M2.3m');
   ok(ma.manifestaciones.length===75,'Revisá el estado inicial de las manifestaciones');
   const p=proyectar(s,raw,ev,ma,mod,ss);
   x=p.x;
   b={pre:PRE,post:sha(x),ed:sha(ed),archivo:a.antes,proyeccion:sha(a.despues.map(lf)),
      original:actual,destino:p.destino,altas:p.altas,modelo:sha([p.sent,p.ev,p.ma])};
 }else{
   ok(a.instalado,'La base no coincide con M2.3m y falta el ajuste de Árboles. Comprobar versión.');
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
 ok(g.nodos===2720&&g.aristas===7431+b.altas.subunidad_conceptos.length,'Revisar totales del grafo '+g.nodos+' / '+g.aristas);
 return {a,x,b,activa,revision,g};
 }finally{hook.deregister()}
}
async function una(c,q,args){
 const r=await c.query(q,args);
 ok(r.affectedRows===1&&!r.warningStatus,'Escritura inesperada en '+q.split(' ').slice(0,3).join(' '));
}
export async function escribir(c,b,rev){
 const t=rev?b.original:b.destino;
 const tablasAlta={sentidos:['id'],concepto_sentido:['concepto_id','clave_local'],subunidad_conceptos:['subunidad_id','orden','concepto_id'],evidencias:['id'],nucleo_evidencia:['nucleo_id','evidencia_id'],manifestaciones:['id']};
 const lista=Object.keys(tablasAlta);
 for(const tabla of rev?lista.reverse():lista){
  for(const row of b.altas[tabla]){
   const cols=rev?tablasAlta[tabla]:Object.keys(row);
   ok(cols.every(k=>/^[a-z_]+$/.test(k)),'Columna inesperada');
   const q=rev?'DELETE FROM '+tabla+' WHERE '+cols.map(k=>k+'=?').join(' AND '):
     'INSERT INTO '+tabla+' ('+cols.join(',')+') VALUES ('+cols.map(()=>'?').join(',')+')';
   await una(c,q,cols.map(k=>row[k]));
  }
 }
 const [voz,cond,tipo,txt]=t.relacion;
 await una(c,'UPDATE subunidad_relaciones SET voz=?, cond=? WHERE subunidad_id=? AND orden=0',[voz,cond,puente]);
 await una(c,'UPDATE relacion_destinos SET tipo=?, t=? WHERE relacion_id=(SELECT id FROM subunidad_relaciones WHERE subunidad_id=? AND orden=0) AND orden=0',[tipo,txt,puente]);
 await una(c,'UPDATE subunidades SET claves=? WHERE id=?',[t.clave,puente]);
 for(const [i,id] of docs.entries())await una(c,'UPDATE documentos SET contenido=? WHERE clave=?',[t.documentos[i],id]);
}
