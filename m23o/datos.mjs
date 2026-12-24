import {readFileSync,writeFileSync,mkdirSync,lstatSync} from 'node:fs';
import {resolve,join,dirname} from 'node:path';
import {homedir} from 'node:os';
import {sha,exige as ok} from '../m22a/anclas.mjs';

import {leerTablas as evidencias} from '../m22c/evidencias.repository.mjs';
import {leerTablas as manifestaciones} from '../m23b/manifestaciones.repository.mjs';
import {proyectar,docs,vida,cid,ed,PRE} from './plan.mjs';
import {archivo,lf} from './archivo.mjs';
import {simularApp} from './grafo.mjs';
import {revisar} from '../m23b/laboratorio.mjs';
const tablas=['documentos','conceptos','subunidades','sentidos','concepto_sentido','subunidad_conceptos','manifestaciones'];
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
 return join(homedir(),'.agora','respaldos','M23o-'+sha([resolve('.'),host,port,database]).slice(0,20)+'.json');
}
export function respaldo(config,a,datos){
 const path=ruta(config);
 if(datos&&!lstatSync(path,{throwIfNoEntry:false})){
   ok(a.original,'Archivo modificado sin respaldo anterior');
   mkdirSync(dirname(path),{recursive:true,mode:0o700});
   writeFileSync(path,JSON.stringify({datos,huella:sha(datos)}),{flag:'wx',mode:0o600,flush:true});
 }
 ok(lstatSync(path,{throwIfNoEntry:false})?.isFile(),'Falta el respaldo privado M2.3o');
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
 const intro=await valor(c,'subunidades','intro','id',vida,lock);
 const label=await valor(c,'conceptos','label','id',cid,lock),def=await valor(c,'conceptos','def','id',cid,lock);
 const ev=await evidencias(c),ma=await manifestaciones(c),ss=await app.sentidos.leerTablas(c);
 ss.vinculos.sort((a,b)=>a.concepto_id<b.concepto_id?-1:a.concepto_id>b.concepto_id?1:a.orden-b.orden);
 let bundle;
 const s=await sql.snapshotEnConexion(c,async conn=>bundle=await contenido.buildBundle(conn));
 const revision=sha(s),activa=revision!==PRE;
 const raw=JSON.parse(documentos[0]),subs=s.tags.unidades.flatMap(u=>u.subunidades);
 ok(JSON.parse(documentos[1])===s.textRaw&&sha(JSON.parse(documentos[2]))===sha(s.tags.parrafos)&&sha(JSON.parse(documentos[3]))===sha(s.funcional),'Fuentes divergentes');
 const todos=xs=>xs.flatMap(v=>[v,...todos(v.hijos||[])]),concepto=todos(s.estatico.raices).find(v=>v.id===cid);
 ok(intro===subs.find(t=>t.id===vida).intro&&concepto.label===label&&concepto.def===def,'Datos divergentes en §10 o en la decisión');
 const actual={documentos,intro,label,def};
 let x,b;
 if(!activa){
   ok(ev.evidencias.length===75&&ev.vinculos.length===76,'Se esperaba M2.3n');
   ok(ma.manifestaciones.length===76,'Revisá el estado inicial de las manifestaciones');
   const p=proyectar(s,raw,ev,ma,mod,ss);
   x=p.x;
   b={pre:PRE,post:sha(x),ed:sha(ed),archivo:a.antes,proyeccion:sha(a.despues.map(lf)),
      original:actual,destino:p.destino,altas:p.altas,etiquetas:p.etiquetas,modelo:sha([p.sent,p.ev,p.ma])};
 }else{
   ok(a.instalado,'La base no coincide con M2.3n y falta el ajuste de Árboles. Comprobar versión.');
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
 ok(g.nodos===2740&&g.aristas===7531+b.altas.subunidad_conceptos.length+b.etiquetas.length+Number(b.etiquetas.includes(46)),'Revisar totales del grafo '+g.nodos+' / '+g.aristas);
 return {a,x,b,activa,revision,g};
 }finally{hook.deregister()}
}
async function una(c,q,args){
 const r=await c.query(q,args);
 ok(r.affectedRows===1&&!r.warningStatus,'Escritura inesperada en '+q.split(' ').slice(0,3).join(' '));
}
export async function escribir(c,b,rev){
 const t=rev?b.original:b.destino;
 const tablasAlta={sentidos:['id'],concepto_sentido:['concepto_id','clave_local'],subunidad_conceptos:['subunidad_id','orden','concepto_id'],manifestaciones:['id']};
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
 await una(c,'UPDATE conceptos SET label=?, def=? WHERE id=?',[t.label,t.def,cid]);
 await una(c,'UPDATE subunidades SET intro=? WHERE id=?',[t.intro,vida]);
 for(const [i,id] of docs.entries())await una(c,'UPDATE documentos SET contenido=? WHERE clave=?',[t.documentos[i],id]);
}
