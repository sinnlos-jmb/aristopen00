// Ágora · M2.2c. El documento conserva el orden de las propiedades que firma el lector.
export const VERSION='M2.2c/v1';
export function exigir(cond,mensaje){if(!cond)throw Error('M2.2c · '+mensaje)}
const indice=(filas,nombre)=>{
  const m=new Map(filas.map(x=>[x.id,x]));
  exigir(m.size===filas.length,'Identidades repetidas en '+nombre);
  return m;
};

// Conversión inicial del catálogo de M2.2b. Los IDs se asignan una sola vez.
// La lectura habitual siempre toma las identidades persistidas en SQL.
export function separar(m1){
  exigir(!Object.hasOwn(m1,'modeloEvidencias'),'El documento ya fue separado');
  const documento=structuredClone(m1);
  const filas={nucleos:[],evidencias:[],vinculos:[]};
  documento.modeloEvidencias=VERSION;
  for(const n of documento.catalogo.nucleos){
    filas.nucleos.push({id:n.id,unidad_id:n.unidad});
    const ids=n.evidencias.map((e,orden)=>{
      const id='ev'+String(filas.evidencias.length+1).padStart(4,'0');
      filas.evidencias.push({id,obra:e.obra,libro:e.libro,subunidad_id:e.subunidad,
        parrafo_local:e.parrafo_local,gr_ancla:e.gr_ancla,es_ancla:e.es_ancla??null});
      filas.vinculos.push({nucleo_id:n.id,evidencia_id:id,orden});
      return id;
    });
    for(const m of n.manifestaciones){
      exigir(Number.isInteger(m.evidencia)&&ids[m.evidencia],'Referencia ausente en '+n.id+'/'+m.id);
      m.evidencia=ids[m.evidencia];
    }
    n.unidad=null;
    n.evidencias=null;
  }
  return {documento,filas};
}

export function proyectar(documento,filas,unidades){
  exigir(documento.modeloEvidencias===VERSION,'Versión desconocida del catálogo');
  const m1=structuredClone(documento);
  delete m1.modeloEvidencias;
  const nucleos=indice(filas.nucleos,'nucleos'),evidencias=indice(filas.evidencias,'evidencias');
  const us=indice(unidades,'unidades'),sub=new Map(),listas=new Map();
  for(const u of unidades)for(const s of u.subunidades){
    exigir(!sub.has(s.id),'Subunidad duplicada '+s.id);
    sub.set(s.id,u.id);
  }
  for(const v of filas.vinculos){
    exigir(nucleos.has(v.nucleo_id)&&evidencias.has(v.evidencia_id),'Vínculo huérfano');
    if(!listas.has(v.nucleo_id))listas.set(v.nucleo_id,[]);
    listas.get(v.nucleo_id).push(v);
  }
  const vistos=new Set();
  for(const n of m1.catalogo.nucleos){
    const fila=nucleos.get(n.id);
    exigir(fila&&us.has(fila.unidad_id)&&!vistos.has(n.id),'Identidad o unidad incorrecta '+n.id);
    exigir(n.evidencias===null&&n.unidad===null,'Se detectaron dos fuentes para '+n.id);
    vistos.add(n.id);
    n.unidad=fila.unidad_id;
    const lista=listas.get(n.id)||[],pos=new Map();
    exigir(lista.length>0,'Sin evidencias en '+n.id);
    n.evidencias=lista.sort((a,b)=>a.orden-b.orden).map((v,i)=>{
      const e=evidencias.get(v.evidencia_id);
      exigir(v.orden===i&&!pos.has(e.id),'Orden discontinuo o evidencia repetida en '+n.id);
      exigir(sub.has(e.subunidad_id)&&e.gr_ancla?.trim()&&e.libro>0&&e.parrafo_local>0,'Evidencia incompleta '+e.id);
      pos.set(e.id,i);
      return {obra:e.obra,libro:e.libro,unidad:sub.get(e.subunidad_id),subunidad:e.subunidad_id,
        parrafo_local:e.parrafo_local,gr_ancla:e.gr_ancla,...(e.es_ancla==null?{}:{es_ancla:e.es_ancla})};
    });
    for(const m of n.manifestaciones){
      exigir(pos.has(m.evidencia),'La manifestación perdió su contexto '+n.id+'/'+m.id);
      m.evidencia=pos.get(m.evidencia);
    }
  }
  exigir(vistos.size===nucleos.size,'Núcleo SQL sin documento');
  return m1;
}

export async function leerTablas(db){
  const nucleos=await db.query('SELECT id, unidad_id FROM nucleos ORDER BY id');
  const evidencias=await db.query('SELECT id, obra, libro, subunidad_id, parrafo_local, gr_ancla, es_ancla FROM evidencias ORDER BY id');
  const vinculos=await db.query('SELECT nucleo_id, evidencia_id, orden FROM nucleo_evidencia ORDER BY nucleo_id, orden');
  return {nucleos,evidencias,vinculos};
}
export async function reconstruir(db,m1,unidades){
  if(!Object.hasOwn(m1,'modeloEvidencias')){
    exigir(m1.catalogo?.nucleos?.every(n=>Array.isArray(n.evidencias)),'Documento incompleto sin versión');
    return m1;
  }
  exigir(m1.modeloEvidencias===VERSION,'Versión desconocida del catálogo');
  return proyectar(m1,await leerTablas(db),unidades);
}
