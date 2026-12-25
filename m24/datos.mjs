import {readFileSync,writeFileSync,mkdirSync,lstatSync} from 'node:fs';
import {resolve,join,dirname} from 'node:path';
import {homedir} from 'node:os';
import {sha,exige as ok} from '../m22a/anclas.mjs';

import {leerTablas as evidencias} from '../m22c/evidencias.repository.mjs';
import {leerTablas as manifestaciones} from '../m23b/manifestaciones.repository.mjs';
import {proyectar,docs,limite,mitad,ed,PRE,validarLectura} from './plan.mjs';
import {archivo,lf} from './archivo.mjs';
import {simularApp} from './grafo.mjs';
import {revisar} from '../m23b/laboratorio.mjs';
const tablas=['documentos','subunidades','manifestaciones'];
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
 return join(homedir(),'.agora','respaldos','M24-'+sha([resolve('.'),host,port,database]).slice(0,20)+'.json');
}
export function respaldo(config,a,datos){
 const path=ruta(config);
 if(datos&&!lstatSync(path,{throwIfNoEntry:false})){
   ok(a.original,'Archivo modificado sin respaldo anterior');
   mkdirSync(dirname(path),{recursive:true,mode:0o700});
   writeFileSync(path,JSON.stringify({datos,huella:sha(datos)}),{flag:'wx',mode:0o600,flush:true});
 }
 ok(lstatSync(path,{throwIfNoEntry:false})?.isFile(),'Falta el respaldo privado M2.4');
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
 const gr=await valor(c,'subunidades','gr_ancla','id',limite,lock);
 const notas=await valor(c,'subunidades','notas','id',mitad,lock);
 const ev=await evidencias(c),ma=await manifestaciones(c),ss=await app.sentidos.leerTablas(c);
 const usos=ma.manifestaciones.filter(m=>m.nucleo_id==='n01'&&m.clave_local==='actividad');
 ok(usos.length===1,'Falta la actividad de n01');
 const {sentido_clave:sentido,id}=usos[0];
 if(lock){
  const filas=await c.query('SELECT sentido_clave FROM manifestaciones WHERE id=? FOR UPDATE',[id]);
  ok(filas.length===1&&filas[0].sentido_clave===sentido,'Otra revisión de n01');
 }
 ss.vinculos.sort((a,b)=>a.concepto_id<b.concepto_id?-1:a.concepto_id>b.concepto_id?1:a.orden-b.orden);
 let bundle;
 const s=await sql.snapshotEnConexion(c,async conn=>bundle=await contenido.buildBundle(conn));
 const revision=sha(s),activa=revision!==PRE;
 const raw=JSON.parse(documentos[0]),subs=s.tags.unidades.flatMap(u=>u.subunidades);
 ok(JSON.parse(documentos[1])===s.textRaw&&sha(JSON.parse(documentos[2]))===sha(s.tags.parrafos),'Texto o párrafos divergentes');
 ok(sha(JSON.parse(documentos[4]))===sha(s.tags.decisiones)&&sha(JSON.parse(documentos[3]))===sha(s.tags.tradicion)&&
    sha(JSON.parse(gr))===sha(subs.find(t=>t.id===limite).gr_ancla)&&
    sha(JSON.parse(notas))===sha(subs.find(t=>t.id===mitad).notas),'Datos de §27 o §29 divergentes');
 const actual={documentos,gr,notas,sentido};
 let x,b;
 if(!activa){
   const p=proyectar(s,raw,ev,ma,mod);
   x=p.x;
   if(!p.ajustar)p.destino.gr=gr;
   b={pre:PRE,post:sha(x),ed:sha(ed),archivo:a.antes,proyeccion:sha(a.despues.map(lf)),
      original:actual,destino:p.destino,uso:id,ajustar:p.ajustar,modelo:sha([ss,ev,p.ma])};
 }else{
   ok(a.instalado,'Falta instalar el ajuste de M2.4 o la revisión activa difiere de M2.3s.');
   b=respaldo(config,a);
   ok(revision===b.post&&id===b.uso&&sha(actual)===sha(b.destino)&&sha([ss,ev,ma])===b.modelo,'Cambios posteriores o edición distinta. No se sobrescribe.');
   x=s;
 }
 validarLectura(x,mod);
 const dir=config.publicDir,fuente=readFileSync(join(dir,'js/lab/semanticReview.js'),'utf8');
 ok(sha(lf(fuente))==='7980f4cfe555e5b6f12fe8d3ba0f57870bea2f471d4cada1c00be733c6e443d8','Revisión del laboratorio distinta');
 const hook=a.interceptar();
 try{
 const edicion=await import('../src/labo/edicion-m1.js');
 await revisar(dir,fuente,x.m1.catalogo,{...x,txt:x.textRaw,revision:b.post});
 const g=await simularApp(dir,x,bundle,app.servicio,edicion);
 ok(g.nodos===2948&&g.aristas===8389,'Revisar grafo '+g.nodos+' / '+g.aristas);
 return {a,x,b,activa,revision,g};
 }finally{hook.deregister()}
}
async function una(c,q,args){
 const r=await c.query(q,args);
 ok(r.affectedRows===1&&!r.warningStatus,'Escritura inesperada en '+q.split(' ').slice(0,3).join(' '));
}
export async function escribir(c,b,rev){
 const t=rev?b.original:b.destino;
 const origen=rev?b.destino:b.original;
 if(t.gr!==origen.gr)await una(c,'UPDATE subunidades SET gr_ancla=? WHERE id=?',[t.gr,limite]);
 await una(c,'UPDATE subunidades SET notas=? WHERE id=?',[t.notas,mitad]);
 await una(c,'UPDATE manifestaciones SET sentido_clave=? WHERE id=? AND nucleo_id=? AND clave_local=? AND sentido_clave <=> ?',[t.sentido,b.uso,'n01','actividad',origen.sentido]);
 for(const [i,id] of docs.entries())await una(c,'UPDATE documentos SET contenido=? WHERE clave=?',[t.documentos[i],id]);
}
