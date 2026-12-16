import {buildGrammar,inspectErgonConditional} from './propositionGrammar.js';
// 22.7b.3a: proyección editorial, no registro canónico ni motor inferencial.
const arr=x=>Array.isArray(x)?x:[];
const nonempty=x=>typeof x==='string'&&!!x.trim();
const need=(condition,message)=>{if(!condition)throw Error(message);};
const unique=xs=>new Set(xs).size===xs.length;
const modalities=new Set(['determinacion','determinacion_metodologica','antecedente_condicional']);
export function buildPropositionPilot({pilot,catalog,lectura,check,contractIssues=[],hashError='',anchorMatches,passages}) {
 need(!hashError,hashError);
 need(pilot?.schema==='agora.proposiciones.piloto.v2'&&pilot.estado==='propuesto'&&pilot.voz==='nuestra','Contrato de proposiciones no reconocido.');
 need(check?.nodes instanceof Map&&check.paragraphs instanceof Map&&check.concepts instanceof Map&&typeof anchorMatches==='function'&&passages instanceof Map,'Falta verificación documental y semántica.');
 need(!arr(check.issues).length&&!arr(check.graph?.issues).length&&!contractIssues.length,'Incidencias de integridad del catálogo.');
 need(nonempty(lectura?.revision)&&lectura.revision===pilot.revision_catalogo&&lectura.revision===catalog?.revision_catalogo&&lectura.revision===check.graph?.revision,'Revisión incompatible.');
 need(/^[a-f0-9]{64}$/.test(lectura.sha256_texto||'')&&lectura.sha256_texto===pilot.sha256_texto&&lectura.sha256_texto===catalog.texto?.sha256,'Huella textual incompatible.');
 need(pilot.unidad==='ergon'&&pilot.nucleo_referencia==='n02','Piloto fuera de su alcance.');
 const units=arr(lectura.tags?.unidades).filter(u=>u.id===pilot.unidad);
 need(units.length===1,'Unidad ausente o ambigua.');const unit=units[0];
 const subList=arr(unit.subunidades),subs=new Map(subList.map(s=>[s.id,s]));
 need(subList.length&&subs.size===subList.length,'Subunidades ausentes o ambiguas.');
 const moments=arr(unit.articulacion?.momentos),bySub=new Map();
 need(moments.length&&unique(moments.map(m=>m.id)),'Momentos ausentes o ambiguos.');
 for(const m of moments){need(nonempty(m.id)&&nonempty(m.titulo)&&arr(m.subs).length,`Momento incompleto: ${m.id}`);for(const id of m.subs){need(subs.has(id)&&!bySub.has(id),`Subunidad ajena o repetida en momentos: ${id}`);bySub.set(id,m);}}
 need(bySub.size===subs.size,'La articulación no cubre todas las subunidades.');
 const nucleus=check.nodes.get(pilot.nucleo_referencia);
 need(nucleus?.unidad===unit.id&&arr(catalog.nucleos).filter(n=>n.id===nucleus.id).length===1,'Núcleo de referencia no resuelto.');
 const manifests=new Map(arr(nucleus.manifestaciones).map(m=>[m.id,m]));
 const grammar=buildGrammar(pilot);
 const seen=new Set(),records=[];
 need(arr(pilot.proposiciones).length===3,'El piloto inicial contiene tres proposiciones.');
 for(const p of pilot.proposiciones){
  need(/^prop\.ergon\.p\d{2}$/.test(p.id||'')&&!seen.has(p.id),`Identidad inválida o repetida: ${p.id}`);seen.add(p.id);
  need(p.estado==='propuesto'&&p.voz==='nuestra'&&nonempty(p.formulacion)&&nonempty(p.limite),`Estado o formulación inválida: ${p.id}`);
  const f=p.forma;need(nonempty(f?.alcance)&&['afirmativa','negativa'].includes(f.polaridad)&&modalities.has(f.modalidad),`Forma proposicional inválida: ${p.id}`);
  need(['evidencia_n02','contexto_documental'].includes(p.origen)&&arr(p.evidencias).length&&Array.isArray(p.manifestaciones)&&unique(p.manifestaciones),`Procedencia inválida: ${p.id}`);
  const supports=p.evidencias.map(e=>{
   const sub=subs.get(e.subunidad),paragraph=check.paragraphs.get(e.parrafo_local),passage=passages.get(e.subunidad),moment=bySub.get(e.subunidad);
   need(e.unidad===unit.id&&sub&&moment&&paragraph&&passage&&nonempty(passage.es)&&nonempty(passage.gr),`Evidencia no resuelta: ${p.id}/${e.subunidad}`);
   need(nonempty(e.gr_ancla)&&anchorMatches(paragraph.gr,e.gr_ancla)&&anchorMatches(passage.gr,e.gr_ancla)&&passage.paragraphs.includes(e.parrafo_local),`Ancla no localizada en párrafo y subunidad: ${p.id}`);
   if(p.origen==='evidencia_n02'){
    const n=nucleus.evidencias?.[e.indice_n02];need(Number.isInteger(e.indice_n02)&&n?.unidad===e.unidad&&n.subunidad===e.subunidad&&n.parrafo_local===e.parrafo_local&&n.gr_ancla===e.gr_ancla,`Evidencia de n02 no coincide: ${p.id}`);
   }else need(e.indice_n02===undefined,'El contexto no debe atribuirse a n02.');
   return {evidence:e,sub,moment,paragraph,passage};
  });
  const manifestationRefs=p.manifestaciones.map(id=>{const m=manifests.get(id);need(p.origen==='evidencia_n02'&&m&&check.concepts.has(m.concepto),`Manifestación no resuelta: ${id}`);return m;});
  for(const a of grammar.byProp.get(p.id).aligns){
   const s=supports[a.evidencia];need(s&&anchorMatches(s.evidence.gr_ancla,a.formaGr)&&anchorMatches(s.passage.gr,a.formaGr),`Alineación griega sin ancla: ${p.id}/${a.ocurrenciaId}`);
   if(a.manifestacionId!==undefined)need(a.tipoManifestacion==='reutilizacion_n02'&&manifestationRefs.some(m=>m.id===a.manifestacionId),`Alineación con manifestación no resuelta: ${p.id}`);
  }
  // La modalidad es parte del contenido editorial. No se infiere la verdad del antecedente.
  if(p.id==='prop.ergon.p03'){
   inspectErgonConditional(grammar,p);
   need(supports.some(s=>nonempty(s.evidence.marcador_condicional_gr)&&anchorMatches(s.paragraph.gr,s.evidence.marcador_condicional_gr)),'Marcador condicional no localizado.');
  }
  records.push({proposition:p,supports,manifestations:manifestationRefs});
 }
 need(seen.has('prop.ergon.p01')&&seen.has('prop.ergon.p02')&&seen.has('prop.ergon.p03'),'Faltan identidades del piloto.');
 const bibliography=arr(pilot.bibliografia);need(bibliography.length===3&&unique(bibliography.map(b=>b.id))&&bibliography.every(b=>nonempty(b.id)&&nonempty(b.autor)&&nonempty(b.titulo)&&nonempty(b.publicacion)&&/^https:\/\//.test(b.url)&&b.estado==='pendiente_reconstruccion'),'Bibliografía no válida o atribuida prematuramente.');
 return {revision:lectura.revision,textHash:lectura.sha256_texto,unit,nucleus,moments,records,grammar,bibliography};
}
