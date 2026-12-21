// M2.3b. Proyectar antes de resolver los índices históricos de las evidencias.
export const VERSION='M2.3b/v1';
export function ok(cond,mensaje){if(!cond)throw Error(mensaje)}

export const columnas={
  familias_relacion_contextual:'id',
  tipos_relacion_contextual:'id,familia_id,orden',
  manifestaciones:'id,nucleo_id,clave_local,concepto_id,sentido_clave,evidencia_id,ancla,expreso,papel_local,determinacion,funcion_sintactica,justificacion_implicito,sentido_candidato,orden',
  relaciones_contextuales:'id,nucleo_id,manifestacion_origen_id,manifestacion_destino_id,tipo_id,justificacion,voz,estado,orden'
};
export async function leerTablas(c){
  const filas={};
  for(const [t,campos] of Object.entries(columnas)){
    const orden=campos.includes('nucleo_id')?'nucleo_id,orden':campos.includes('orden')?'orden':'id';
    filas[t]=await c.query('SELECT '+campos+' FROM '+t+' ORDER BY '+orden);
  }
  return filas;
}

function manifestacion(m){
  const {clave_local:id,ancla,evidencia_id:evidencia,papel_local,determinacion}=m;
  const expreso=Boolean(m.expreso);
  const base={id,concepto:'estatico:'+m.concepto_id,sentido:m.sentido_clave,ancla};
  // En M1 los dos predicados del §27 se firmaron con otro orden de claves.
  const predicado=m.nucleo_id==='n04'&&['feliz','bienaventurado'].includes(id);
  const uso=predicado?{...base,expreso,evidencia,papel_local,determinacion}
    :{...base,papel_local,determinacion,evidencia,expreso};
  for(const k of ['sentido_candidato','funcion_sintactica','justificacion_implicito'])
    if(m[k]!=null)uso[k]=m[k];
  return uso;
}

export function proyectar(doc,filas){
  ok(doc.modeloManifestaciones===VERSION,'Versión de manifestaciones desconocida');
  const copia=structuredClone(doc),cat=copia.catalogo;
  delete copia.modeloManifestaciones;
  ok(cat.familias_relacion===null,'Dos fuentes de tipos de relación');
  const familias=new Set(filas.familias_relacion_contextual.map(f=>f.id));
  const tipos=new Map(),nucleos=new Map(),usos=new Map();
  for(const t of filas.tipos_relacion_contextual){
    ok(familias.has(t.familia_id)&&t.orden===tipos.size&&!tipos.has(t.id),'Tipo o familia inválida '+t.id);
    tipos.set(t.id,t.familia_id);
  }
  cat.familias_relacion=Object.fromEntries(tipos);
  const propuestas=new Set(cat.propuestas_sentidos.map(x=>x.concepto+'#'+x.id));
  for(const n of cat.nucleos){
    ok(n.manifestaciones===null&&n.relaciones===null&&!nucleos.has(n.id),'Dos fuentes de usos en '+n.id);
    n.manifestaciones=[];n.relaciones=[];
    nucleos.set(n.id,n);
  }
  for(const m of filas.manifestaciones){
    const n=nucleos.get(m.nucleo_id);
    ok(n&&!usos.has(m.id)&&n.manifestaciones.length===m.orden&&[0,1].includes(m.expreso),'Uso u orden inválido '+m.id);
    const u=manifestacion(m);
    if(u.sentido_candidato!=null){
      ok(u.sentido==null&&!u.expreso&&u.justificacion_implicito?.trim()&&n.estado!=='confirmado'
        &&propuestas.has(u.concepto+'#'+u.sentido_candidato),'Candidato sin propuesta válida en '+m.id);
    }
    n.manifestaciones.push(u);
    usos.set(m.id,m);
  }
  for(const r of filas.relaciones_contextuales){
    const n=nucleos.get(r.nucleo_id),de=usos.get(r.manifestacion_origen_id),a=usos.get(r.manifestacion_destino_id);
    ok(n&&n.relaciones.length===r.orden&&de?.nucleo_id===n.id&&a?.nucleo_id===n.id&&tipos.has(r.tipo_id),
      'Relación fuera de contexto o de orden '+r.id);
    n.relaciones.push({de:de.clave_local,a:a.clave_local,rel:r.tipo_id,justificacion:r.justificacion,voz:r.voz,estado:r.estado});
  }
  for(const n of cat.nucleos)ok(n.manifestaciones.length&&n.relaciones.length,'Núcleo incompleto '+n.id);
  return copia;
}
export async function reconstruirUsos(c,doc){
  if(!Object.hasOwn(doc,'modeloManifestaciones'))return doc;
  return proyectar(doc,await leerTablas(c));
}
