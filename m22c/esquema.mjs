import {exigir as ok} from './evidencias.repository.mjs';

export const tablas=['nucleos','evidencias','nucleo_evidencia'];
const claves=[['nucleos','unidad_id','unidades'],['evidencias','subunidad_id','subunidades'],
  ['nucleo_evidencia','nucleo_id','nucleos'],['nucleo_evidencia','evidencia_id','evidencias']];
const base=['unidades','subunidades','documentos'];

export async function estructura(c,ddl){
  const info=await c.query('SELECT TABLE_NAME AS tabla, ENGINE AS motor, TABLE_COMMENT AS nota FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN (?,?,?,?,?,?)',[...base,...tablas]);
  const ya=new Set(info.map(r=>r.tabla));
  ok(base.every(t=>ya.has(t))&&info.every(r=>r.motor==='InnoDB'),'Se necesitan las tablas de origen en InnoDB');
  const tr=await c.query('SELECT EVENT_OBJECT_TABLE AS tabla FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA=DATABASE() AND EVENT_OBJECT_TABLE IN (?,?,?,?)',['documentos',...tablas]);
  ok(!tr.length,'Hay disparadores pendientes de revisión');
  const [cfg]=await c.query('SELECT @@SESSION.foreign_key_checks AS activas');
  ok(Number(cfg.activas)===1,'Se requieren las claves foráneas activas');
  const ids=await c.query("SELECT TABLE_NAME AS tabla, COLUMN_TYPE AS tipo, COLLATION_NAME AS cotejo, COLUMN_KEY AS clave FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN (?,?) AND COLUMN_NAME='id'",base.slice(0,2));
  const tipo=tabla=>{
    const r=ids.find(x=>x.tabla===tabla);
    ok(r&&/^(var)?char\([1-9][0-9]{0,2}\)$/.test(r.tipo)&&/^utf8mb4_[a-zA-Z0-9_]+$/.test(r.cotejo)&&r.clave==='PRI','Revisar el tipo o el cotejo de '+tabla+'.id');
    return r.tipo+' CHARACTER SET utf8mb4 COLLATE '+r.cotejo;
  };
  const sentencias=ddl.replace('{{unidad}}',tipo('unidades')).replace('{{subunidad}}',tipo('subunidades')).split(';').map(s=>s.trim()).filter(Boolean);
  ok(sentencias.length===3&&tablas.every((t,i)=>sentencias[i].startsWith('CREATE TABLE '+t+' (')),'Plantilla de tablas inesperada');
  const presentes=tablas.filter(t=>ya.has(t));
  if(presentes.length){
    for(const t of presentes)ok(info.some(r=>r.tabla===t&&r.nota==='agora.m22c.v1.'+t),'Tabla preexistente ajena a M2.2c: '+t);
    const fk=await c.query(`SELECT TABLE_NAME AS tabla,COLUMN_NAME AS campo,REFERENCED_TABLE_NAME AS destino,
      REFERENCED_COLUMN_NAME AS columna FROM information_schema.KEY_COLUMN_USAGE
      WHERE TABLE_SCHEMA=DATABASE() AND REFERENCED_TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN (?,?,?)`,tablas);
    const esperadas=claves.filter(([t])=>ya.has(t));
    ok(fk.length===esperadas.length&&esperadas.every(([t,k,d])=>fk.some(r=>r.tabla===t&&r.campo===k&&r.destino===d&&r.columna==='id')),'Revisar las referencias de M2.2c');
    const indices=await c.query('SELECT TABLE_NAME AS tabla, INDEX_NAME AS nombre, COLUMN_NAME AS campo, SEQ_IN_INDEX AS pos FROM information_schema.STATISTICS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN (?,?,?) AND NON_UNIQUE=0',tablas);
    const columnas=(t,k)=>indices.filter(r=>r.tabla===t&&r.nombre===k).sort((a,b)=>a.pos-b.pos).map(r=>r.campo).join();
    for(const t of presentes)ok(columnas(t,'PRIMARY')===(t===tablas[2]?'nucleo_id,evidencia_id':'id'),'Clave primaria distinta en '+t);
    if(ya.has(tablas[2]))ok(columnas(tablas[2],'uq_m22c_orden')==='nucleo_id,orden','Falta el orden único por núcleo');
  }
  return {presentes,sentencias};
}

export async function una(c,q,args){
  const r=await c.query(q,args);
  ok(r.affectedRows===1&&!r.warningStatus,'Resultado SQL inesperado en '+q.split(' ').slice(0,3).join(' '));
}
export async function insertar(c,{nucleos,evidencias,vinculos}){
  for(const n of nucleos)await una(c,'INSERT INTO nucleos (id,unidad_id) VALUES (?,?)',[n.id,n.unidad_id]);
  for(const e of evidencias)await una(c,'INSERT INTO evidencias (id,obra,libro,subunidad_id,parrafo_local,gr_ancla,es_ancla) VALUES (?,?,?,?,?,?,?)',
    [e.id,e.obra,e.libro,e.subunidad_id,e.parrafo_local,e.gr_ancla,e.es_ancla]);
  for(const v of vinculos)await una(c,'INSERT INTO nucleo_evidencia (nucleo_id,evidencia_id,orden) VALUES (?,?,?)',[v.nucleo_id,v.evidencia_id,v.orden]);
}
export async function retirar(c,{nucleos,evidencias,vinculos}){
  const deps=await c.query(`SELECT TABLE_NAME AS tabla FROM information_schema.KEY_COLUMN_USAGE
    WHERE REFERENCED_TABLE_SCHEMA=DATABASE() AND REFERENCED_TABLE_NAME IN (?,?,?)
    AND (TABLE_SCHEMA<>DATABASE() OR TABLE_NAME NOT IN (?,?,?))`,[...tablas,...tablas]);
  ok(!deps.length,'Hay otras tablas que dependen de M2.2c. Se conservan los datos.');
  for(const v of vinculos)await una(c,'DELETE FROM nucleo_evidencia WHERE nucleo_id=? AND evidencia_id=? AND orden=?',[v.nucleo_id,v.evidencia_id,v.orden]);
  for(const e of evidencias)await una(c,'DELETE FROM evidencias WHERE id=?',[e.id]);
  for(const n of nucleos)await una(c,'DELETE FROM nucleos WHERE id=?',[n.id]);
}
