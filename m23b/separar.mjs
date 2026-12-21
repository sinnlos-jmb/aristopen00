import {VERSION,ok} from './manifestaciones.repository.mjs';

// Los identificadores nuevos se asignan una sola vez durante la migración inicial.
const siguiente=(prefijo,lista)=>prefijo+String(lista.length+1).padStart(4,'0');
export function separar(doc){
  ok(!Object.hasOwn(doc,'modeloManifestaciones'),'El documento ya está separado');
  const documento=structuredClone(doc),cat=documento.catalogo;
  documento.modeloManifestaciones=VERSION;
  const familias=[...new Set(Object.values(cat.familias_relacion))].sort().map(id=>({id}));
  const tipos=Object.entries(cat.familias_relacion).map(([id,familia_id],orden)=>({id,familia_id,orden}));
  cat.familias_relacion=null;
  const ms=[],rs=[];
  for(const n of cat.nucleos){
    const ids=new Map();
    for(const [orden,m] of n.manifestaciones.entries()){
      const id=siguiente('ma',ms);
      ok(/^estatico:[a-z0-9_]+$/.test(m.concepto)&&!ids.has(m.id)&&typeof m.expreso==='boolean','Revisá '+n.id+'/'+m.id);
      ids.set(m.id,id);
      ms.push({id,nucleo_id:n.id,clave_local:m.id,concepto_id:m.concepto.slice(9),sentido_clave:m.sentido,
        evidencia_id:m.evidencia,ancla:m.ancla,expreso:Number(m.expreso),papel_local:m.papel_local,
        determinacion:m.determinacion,funcion_sintactica:m.funcion_sintactica??null,
        justificacion_implicito:m.justificacion_implicito??null,sentido_candidato:m.sentido_candidato??null,orden});
    }
    for(const [orden,r] of n.relaciones.entries()){
      ok(ids.has(r.de)&&ids.has(r.a),'Relación sin extremos locales en '+n.id);
      rs.push({id:siguiente('rc',rs),nucleo_id:n.id,manifestacion_origen_id:ids.get(r.de),
        manifestacion_destino_id:ids.get(r.a),tipo_id:r.rel,justificacion:r.justificacion,voz:r.voz,estado:r.estado,orden});
    }
    n.manifestaciones=null;n.relaciones=null;
  }
  return {documento,filas:{familias_relacion_contextual:familias,tipos_relacion_contextual:tipos,manifestaciones:ms,relaciones_contextuales:rs}};
}
