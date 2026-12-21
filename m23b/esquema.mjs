import {readFileSync} from 'node:fs';
import {sha} from '../m22b/evidencias.mjs';
import {estructura as esquema22,una} from '../m22c/esquema.mjs';
import {plantilla} from '../m22c/archivos.mjs';
import {columnas,ok} from './manifestaciones.repository.mjs';
export const tablas=Object.keys(columnas);
const [f,t,m,r]=tablas;
const ddl=readFileSync(new URL('esquema.sql',import.meta.url),'utf8').replaceAll('\r\n','\n');
export const sentencias=ddl.split(';').map(q=>q.trim()).filter(Boolean);
const [fam,tipo,man,rel]=[
  [],
  ['familia_id>familias_relacion_contextual.id'],
  ['nucleo_id>nucleo_evidencia.nucleo_id,evidencia_id>nucleo_evidencia.evidencia_id',
    'concepto_id>conceptos.id','concepto_id>concepto_sentido.concepto_id,sentido_clave>concepto_sentido.clave_local'],
  ['nucleo_id>manifestaciones.nucleo_id,manifestacion_origen_id>manifestaciones.id',
    'nucleo_id>manifestaciones.nucleo_id,manifestacion_destino_id>manifestaciones.id','tipo_id>tipos_relacion_contextual.id']
];
const referencias={[f]:fam,[t]:tipo,[m]:man,[r]:rel};
const indices={[f]:[],[t]:['orden'],[m]:['nucleo_id,id','nucleo_id,orden','nucleo_id,clave_local'],[r]:['nucleo_id,orden']};
function grupos(xs,tabla,formato){
  const g=new Map();
  for(const x of xs.filter(x=>x.tabla===tabla)){
    if(!g.has(x.nombre))g.set(x.nombre,[]);
    g.get(x.nombre).push(x);
  }
  return [...g.values()].map(a=>a.sort((a,b)=>a.pos-b.pos).map(formato).join()).sort();
}
export async function estructura(c){
  ok(sha(ddl)==='f9ac3cc5ddf5b82c0f593814e87e9da32a4c96eacc9ee8963bd31cfacd91fee4','El esquema M2.3b fue modificado');
  ok((await esquema22(c,plantilla)).presentes.length===3,'Faltan tablas de M2.2c');
  const info=await c.query('SELECT TABLE_NAME AS tabla, ENGINE AS motor, TABLE_COMMENT AS nota FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN (?,?,?,?)',tablas);
  const presentes=tablas.filter(k=>info.some(x=>x.tabla===k));
  ok(info.length===presentes.length&&info.every(x=>x.motor==='InnoDB'&&x.nota==='agora.m23b.v1.'+x.tabla),
    'Hay tablas ajenas a M2.3b. Se conservan.');
  if(!presentes.length)return presentes;
  const tr=await c.query('SELECT EVENT_OBJECT_TABLE AS tabla FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA=DATABASE() AND EVENT_OBJECT_TABLE IN (?,?,?,?)',tablas);
  ok(!tr.length,'Hay disparadores pendientes de revisión');
  const fk=await c.query(`SELECT TABLE_NAME AS tabla,CONSTRAINT_NAME AS nombre,ORDINAL_POSITION AS pos,COLUMN_NAME AS campo,
    REFERENCED_TABLE_NAME AS destino,REFERENCED_COLUMN_NAME AS columna FROM information_schema.KEY_COLUMN_USAGE
    WHERE TABLE_SCHEMA=DATABASE() AND REFERENCED_TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN (?,?,?,?)`,tablas);
  const idx=await c.query('SELECT TABLE_NAME AS tabla, INDEX_NAME AS nombre, COLUMN_NAME AS campo, SEQ_IN_INDEX AS pos FROM information_schema.STATISTICS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN (?,?,?,?) AND NON_UNIQUE=0',tablas);
  for(const k of presentes){
    const claves=grupos(fk,k,x=>x.campo+'>'+x.destino+'.'+x.columna);
    const unicos=grupos(idx,k,x=>x.campo);
    ok(sha(claves)===sha([...referencias[k]].sort())&&sha(unicos)===sha(['id',...indices[k]].sort())&&
      idx.some(x=>x.tabla===k&&x.nombre==='PRIMARY'&&x.campo==='id'),'Claves inesperadas en '+k);
  }
  return presentes;
}
export async function insertar(c,filas){
  for(const k of tablas){
    const campos=columnas[k].split(',');
    const sql='INSERT INTO '+k+' ('+columnas[k]+') VALUES ('+campos.map(()=>'?').join()+')';
    for(const fila of filas[k])await una(c,sql,campos.map(x=>fila[x]));
  }
}
export async function retirar(c,filas){
  const deps=await c.query(`SELECT TABLE_NAME AS tabla FROM information_schema.KEY_COLUMN_USAGE
    WHERE REFERENCED_TABLE_SCHEMA=DATABASE() AND REFERENCED_TABLE_NAME IN (?,?,?,?)
    AND (TABLE_SCHEMA<>DATABASE() OR TABLE_NAME NOT IN (?,?,?,?))`,[...tablas,...tablas]);
  ok(!deps.length,'Hay otras tablas que dependen de M2.3b');
  for(const k of [...tablas].reverse())for(const x of filas[k])await una(c,'DELETE FROM '+k+' WHERE id=?',[x.id]);
}
