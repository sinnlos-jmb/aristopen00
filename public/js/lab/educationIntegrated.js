// 22.7b.1 · Proyección editorial de solo lectura. Sin persistencia ni nuevas aristas.
const need=(ok,msg)=>{if(!ok)throw Error(msg)};
const norm=s=>String(s??'').normalize('NFC').trim().replace(/\s+/g,' ');
const arr=x=>Array.isArray(x)?x:[];
export const SUMMARY='La educación pertenece a la tarea de la ciudad porque procurar el bien humano implica cultivar las condiciones para su realización excelente, sin garantizar la felicidad de cada ciudadano.';
// Propuestas locales de examinación, no entradas del catálogo ni respuestas únicas.
export const EXAM=Object.freeze({
 p1:{question:'¿Por qué la educación no sería solamente un bien de utilidad individual? ¿Qué parte de nuestra respuesta es una elaboración interpretativa?',guide:'Distinguir la finalidad arquitectónica de la política del traslado propuesto del érgon a la pólis. Los ejemplos de bienes públicos son nuestros.'},
 p2:{question:'¿En qué sentido la buena formación permite comenzar la investigación práctica? ¿Por qué no vuelve innecesaria la búsqueda del porqué?',guide:'Distinguir el hecho suficientemente manifiesto del porqué; considerar hábitos y experiencia, sin identificar ambos con una demostración causal.'},
 p3:{question:'¿Cómo puede alguien tener aptitud para la virtud sin realizar todavía el bien humano? ¿Qué puede aportar la educación?',guide:'Distinguir capacidad, disposición y ejercicio; aprendizaje y esmerado cultivo no garantizan la felicidad.'},
 p4:{question:'¿Es lo mismo obedecer a la razón que concordar con ella? ¿Qué papel puede cumplir la palabra?',guide:'Distinguir resistencia, obediencia y concordancia. La exhortación no garantiza virtud ni reemplaza el ejercicio.'},
 p5:{question:'¿Por qué el legislador debe conocer el alma? ¿Basta la obediencia a la ley para ser un buen ciudadano?',guide:'Relacionar el fin formativo de la política con el examen del alma; dejar abierta la diferencia entre obediencia y excelencia.'}
});
export function buildIntegratedEducation({data,catalog,lectura,check,contractIssues=[],hashError=''}){
 need(!hashError,hashError);need(!contractIssues.length&&!check?.issues?.length&&!check?.graph?.issues?.length,'Incidencias de integridad del catálogo activo.');
 need(check?.nodes instanceof Map&&check.concepts instanceof Map&&check.paragraphs instanceof Map&&check.transitions instanceof Map,'Falta catálogo semántico comprobado.');
 need(lectura?.revision&&lectura.revision===catalog?.revision_catalogo&&lectura.revision===check.graph?.revision,'Revisión del catálogo incompatible.');
 need(lectura.sha256_texto&&lectura.sha256_texto===catalog.texto?.sha256,'Huella del texto incompatible.');
 const faqs=arr(lectura.tags?.faqs).filter(f=>norm(f.pregunta)===norm(data.pregunta));
 need(faqs.length===1&&faqs[0].id&&arr(lectura.tags.faqs).filter(f=>f.id===faqs[0].id).length===1,'FAQ de educación ausente o ambigua.');
 const subs=new Map();for(const u of arr(lectura.tags?.unidades))for(const s of arr(u.subunidades))subs.set(s.id,subs.has(s.id)?null:{unit:u.id,sub:s});
 const notes=data.notas_laterales||{},usedNotes=new Set(),usedNuclei=new Set(),stepIds=new Set();
 need(arr(data.pasos).length===5,'El piloto debe conservar sus cinco pasos.');
 const steps=data.pasos.map(p=>{
  need(p.id&&!stepIds.has(p.id)&&EXAM[p.id]&&p.exposicion&&p.pendiente,`Paso inválido: ${p.id}`);stepIds.add(p.id);
  need(arr(p.subunidades).length&&p.subunidades.every(id=>subs.get(id)),`Subunidad ausente o ambigua: ${p.id}`);
  need(arr(p.nucleos).length&&new Set(p.nucleos).size===p.nucleos.length&&p.nucleos.every(id=>check.nodes.has(id)),`Núcleo no resuelto: ${p.id}`);
  for(const id of p.nucleos)usedNuclei.add(id);
  for(const id of arr(p.notas_laterales)){need(notes[id]?.texto&&!usedNotes.has(id),`Nota ausente o repetida: ${id}`);usedNotes.add(id)}
  return {step:p,supports:p.subunidades.map(id=>subs.get(id)),nuclei:p.nucleos.map(id=>check.nodes.get(id)),antecedent:p.id==='p5',exam:EXAM[p.id]};
 });
 need(usedNuclei.size===8&&usedNotes.size===10&&usedNotes.size===Object.keys(notes).length,'El piloto no conserva ocho núcleos y diez notas.');
 const horizons=arr(catalog.horizontes_abiertos).filter(h=>usedNuclei.has(h.desde)&&h.estado==='pendiente');
 const transitions=[...check.transitions.values()].filter(t=>usedNuclei.has(t.de)&&usedNuclei.has(t.a));
 const enigmaId='piloto.educacion.enigma';need(usedNotes.has(enigmaId),'Enigma editorial no localizado.');
 const deseo=catalog.formacion_deseo;
 const preguntasDeseo=(deseo?.preguntas||[]).map(id=>catalog.horizontes_abiertos.find(h=>h.id===id));
 if(deseo){
  need(preguntasDeseo.length===11&&new Set(deseo.preguntas).size===11&&preguntasDeseo.every(h=>h?.estado==='pendiente'),'Revisá los once interrogantes sobre el deseo');
  need(deseo.articulaciones.length===3&&deseo.articulaciones.flatMap(a=>a.miembros).length===13,'Revisá las articulaciones sobre el deseo');
  for(const h of preguntasDeseo)if(!horizons.includes(h))horizons.push(h);
 }
 return {deseo,preguntasDeseo,faq:faqs[0],steps,notes,horizons,transitions,enigmaId,usedNuclei,revision:lectura.revision,textHash:lectura.sha256_texto,check};
}
