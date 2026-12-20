// Plan reversible. Sólo se conservan las columnas que modifica esta revisión.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
export const ed=JSON.parse(readFileSync(new URL('edicion.json',import.meta.url),'utf8'));
export const sha=v=>createHash('sha256').update(typeof v==='string'?v:JSON.stringify(v)).digest('hex');
export const clave='labo.edicion.EN.I.7.27.v1';
export function exigir(ok,msg){if(!ok)throw new Error(msg)}
const uno=(xs,k)=>{exigir(xs.length===1,'Registro ausente o ambiguo en '+k);return xs[0]};
const id=(xs,k)=>uno(xs.filter(x=>x.id===k),k);
const flatten=xs=>xs.flatMap(x=>[x,...flatten(x.hijos||[])]);
const pasar=(a,b)=>Object.assign(a,structuredClone(b));
const json=JSON.stringify;
const sub='1098a18-20',faq='faq.bios.golondrina',txt='texto.EN_libro1_v8';

export function simular(original){
  exigir(sha(original)===ed.revision,'El corpus difiere de revision02. Se requiere cotejo.');
  const s=structuredClone(original);
  exigir(sha(s.textRaw)===ed.original&&s.textRaw.split(ed.antes).length===2,'Texto base incompatible');
  s.textRaw=s.textRaw.replace(ed.antes,ed.despues);
  exigir(sha(s.textRaw)===ed.m1.texto,'Texto resultante inesperado');
  pasar(id(s.tags.unidades.flatMap(u=>u.subunidades),sub),ed.sub);
  pasar(id(s.tags.faqs,faq),ed.faq);
  pasar(id(s.tags.tradicion,'golondrina'),ed.trad);
  const p=uno(s.tags.parrafos.filter(p=>+p.parrafo===27),'§27');
  pasar(uno(p.notas.filter(n=>n.voz==='traduccion'&&n.t.includes('ὀλίγος χρόνος')),'nota'),ed.nota);
  id(flatten(s.estatico.raices),'teleios').sentidos.push(...structuredClone(ed.sentidos));
  exigir(sha(s)===ed.m1.baseEditada,'El plan no reproduce la edición prevista');
  s.m1=structuredClone(ed.m1);
  exigir(sha(s)===ed.revisionNueva,'El documento editorial no coincide');
  return s;
}

// Lista cerrada de columnas. Los datos de una copia nunca determinan el SQL.
const especificacion=[
  ['documentos','clave',txt,['contenido']],
  ['documentos','clave','tags.parrafos',['contenido']],
  ['documentos','clave','tags.tradicion',['contenido']],
  ['subunidades','id',sub,['titulo','intro','es_ancla']],
  ['faqs','id',faq,['pregunta','extra']],
  ['conceptos','id','teleios',['sentidos']]
];
export async function capturar(c){
  const filas=[];
  for(const [tabla,llave,valor,cols] of especificacion){
    const fila=uno(await c.query('SELECT '+cols.join(', ')+' FROM '+tabla+' WHERE '+llave+' = ?',[valor]),tabla);
    filas.push(cols.map(k=>fila[k]));
  }
  return filas;
}
export async function verificarClaves(c,aplicada){
  const rs=await c.query('SELECT orden, concepto_id FROM subunidad_conceptos WHERE subunidad_id = ? ORDER BY orden',[sub]);
  const esperados=ed.sub.conceptos_clave.slice(0,aplicada?4:2);
  exigir(rs.length===esperados.length&&rs.every((r,i)=>Number(r.orden)===i&&r.concepto_id===esperados[i]),'Cambiaron las claves de 1098a18-20');
  const conceptos=await c.query('SELECT id FROM conceptos WHERE id IN (?, ?)',['makarion','eudaimonia']);
  exigir(conceptos.length===2,'Faltan conceptos del §27');
}
export function valores(s,origen){
  const extra=JSON.parse(origen[4][1]||'{}');
  return [[json(s.textRaw)],[json(s.tags.parrafos)],[json(s.tags.tradicion)],
    [ed.sub.titulo,ed.sub.intro,json(ed.sub.es_ancla)],
    [ed.faq.pregunta,json({...extra,alias_editoriales:ed.faq.alias_editoriales})],
    [json(id(flatten(s.estatico.raices),'teleios').sentidos)]];
}
export async function ejecutar(c,filas,revertir){
  async function cambiar(sql,params){
    const r=await c.query(sql,params);
    exigir(r.affectedRows===1 && !r.warningStatus,'Operación inesperada o con advertencias. Se revierte.');
  }
  for(const [i,[tabla,llave,valor,cols]] of especificacion.entries()){
    exigir(filas[i].length===cols.length,'Copia incompleta');
    await cambiar('UPDATE '+tabla+' SET '+cols.map(k=>k+' = ?').join(', ')+' WHERE '+llave+' = ?',[...filas[i],valor]);
  }
  for(const i of [2,3]){
    const args=[sub,i,ed.sub.conceptos_clave[i]];
    await cambiar(revertir?'DELETE FROM subunidad_conceptos WHERE subunidad_id = ? AND orden = ? AND concepto_id = ?':
      'INSERT INTO subunidad_conceptos (subunidad_id, orden, concepto_id) VALUES (?, ?, ?)',args);
  }
  if(revertir)await cambiar('DELETE FROM documentos WHERE clave = ?',[clave]);
  else await cambiar('INSERT INTO documentos (clave, contenido) VALUES (?, ?)',[clave,json(ed.m1)]);
}
