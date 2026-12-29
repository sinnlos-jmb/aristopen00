import {ampliar} from './ergonEstudio.js';
import {buildGrammar,inspectErgonConditional} from './propositionGrammar.js';
const need=(ok,msg)=>{if(!ok)throw Error(msg);};
const str=x=>typeof x==='string'&&!!x.trim();
const list=x=>Array.isArray(x)?x:[];
function index(xs,label,pattern){need(Array.isArray(xs)&&xs.length,`Falta ${label}`);const m=new Map();for(const x of xs){need(pattern.test(x?.id||'')&&!m.has(x.id),`Identidad inválida o repetida de ${label}: ${x?.id}`);m.set(x.id,x);}return m;}
const roleByType={explicacion:new Set(['contexto','determinacion','explanandum']),argumento:new Set(['base_inductiva','generalizacion','premisa','conclusion']),argumento_abierto:new Set(['antecedente','resultado_textual'])};
const rules={contextualiza:{tipo:'explicacion',from:['contexto'],to:['explanandum','determinacion'],n:1},precisa:{tipo:'explicacion',from:['determinacion'],to:['explanandum'],n:1},apoyo_inductivo:{tipo:'argumento',from:['base_inductiva'],to:['generalizacion'],n:1},inferencia_propuesta:{tipo:'argumento',from:['premisa'],to:['conclusion'],n:2}};
// El modelo base proviene del loader 3a-r2. No valida verdad, inferencia ni equivalencias.
export function buildArgumentPilot({extension,base,documentary,anchorMatches}){
 const x=extension;
 need(x?.schema==='agora.articulaciones.proposicionales.piloto.v1'&&x.estado==='propuesto'&&x.unidad==='ergon','Contrato de articulaciones incompatible.');
 need(base?.revision===x.revision_catalogo&&base?.textHash===x.sha256_texto&&documentary?.check?.graph?.revision===base.revision&&/^[a-f0-9]{64}$/.test(base.textHash||''),'Revisión o huella incompatible.');
 need(typeof anchorMatches==='function'&&documentary.passages instanceof Map&&documentary.check.nodes instanceof Map&&documentary.check.paragraphs instanceof Map,'Falta evidencia documental comprobada.');
 const sources=index(x.fuentes,'fuentes',/^(fuente\.en|bib\.[a-z0-9.-]+)$/);
 need(sources.size===3&&sources.get('fuente.en')?.tipo==='textual','Fuentes del piloto incompatibles.');
 for(const s of sources.values()){
  need(str(s.autor)&&str(s.titulo)&&str(s.referencia),'Fuente incompleta.');
  if(s.id!=='fuente.en'){const b=base.bibliography.find(b=>b.id===s.id);need(s.tipo==='comentarista'&&s.estado==='reconstruccion_parcial'&&b?.autor===s.autor&&b?.titulo===s.titulo,'Fuente bibliográfica incompatible.');}
 }
 const props=new Map(base.records.map(r=>[r.proposition.id,{p:r.proposition,sourceId:'fuente.en',supports:r.supports,original:true}]));
 need(props.size===3,'Falta la base proposicional de 3a-r2.');
 const added=index(x.proposiciones,'proposiciones',/^prop\.(ergon|gl89|ach89)\.[a-z0-9]+$/);
 for(const p of added.values()){
  const s=sources.get(p.fuenteId),f=p.forma;
  need(!props.has(p.id)&&s&&p.estado==='propuesto'&&str(p.formulacion)&&str(p.limite)&&str(f?.alcance)&&f.polaridad==='afirmativa'&&Array.isArray(p.alineaciones)&&p.alineaciones.length===0&&list(p.evidencias).length,'Proposición adicional inválida: '+p.id);
  const supports=[];
  if(s.tipo==='comentarista'){
   need(p.voz==='comentarista'&&f.modalidad==='tesis_interpretativa'&&((s.id==='bib.gomez-lobo.1989'&&p.id.startsWith('prop.gl89.'))||(s.id==='bib.achtenberg.1989'&&p.id.startsWith('prop.ach89.'))),'Procedencia de comentarista incompatible: '+p.id);
   for(const e of p.evidencias){need(e.fuenteId===s.id&&str(e.localizador)&&Object.keys(e).length===2,'Localizador bibliográfico inválido: '+p.id);supports.push({bibliografico:true,localizador:e.localizador});}
  }else{
   need(p.id==='prop.ergon.p04'&&p.voz==='nuestra'&&f.modalidad==='consecuente_condicional'&&p.formulacion==='El bien humano es actividad del alma según la virtud completa en una vida entera.','Se perdió la formulación condicional del bien humano.');
   const n=documentary.check.nodes.get('n04');need(n?.unidad==='ergon'&&p.evidencias.length===2&&p.evidencias[0].indice===0&&p.evidencias[1].indice===1,'Faltan los apoyos de n04.');
   for(const r of p.evidencias){need(r.nucleoId==='n04'&&Object.keys(r).length===2,'Referencia n04 inválida.');const e=n.evidencias[r.indice],passage=documentary.passages.get(e?.subunidad),paragraph=documentary.check.paragraphs.get(e?.parrafo_local),sub=base.unit.subunidades.find(s=>s.id===e?.subunidad),moment=base.moments.find(m=>m.subs.includes(e?.subunidad));need(e?.unidad==='ergon'&&sub&&moment&&str(passage?.es)&&str(passage?.gr)&&passage.paragraphs.includes(e.parrafo_local)&&anchorMatches(paragraph?.gr||'',e.gr_ancla)&&anchorMatches(passage.gr,e.gr_ancla),'Ancla n04 no resuelta.');supports.push({evidence:e,sub,moment,paragraph,passage});}
  }
  props.set(p.id,{p,sourceId:s.id,supports,original:false});
 }
 need(props.has('prop.ergon.p04'),'Falta la conclusión textual condicionada.');
 const merged={lexico:[...base.grammar.lex.values(),...list(x.lexico)],ocurrencias:[...base.grammar.occurrences.values(),...list(x.ocurrencias)],sintagmas:[...base.grammar.phrases.values(),...list(x.sintagmas)],proposiciones:[...props.values()].map(r=>r.p)};
 const grammar=buildGrammar(merged);inspectErgonConditional(grammar,props.get('prop.ergon.p03').p);
 const articulations=index(x.articulaciones,'articulaciones',/^art\.[a-z0-9_.]+$/),uses=new Map();
 for(const a of articulations.values()){
  need(Object.hasOwn(roleByType,a.tipo)&&a.estado==='propuesto'&&str(a.titulo)&&str(a.alcance)&&str(a.limite)&&sources.has(a.fuenteId)&&list(a.miembros).length>=2&&Array.isArray(a.nexos),'Articulación inválida: '+a.id);
  const roles=new Map();for(const m of a.miembros){const p=props.get(m.proposicionId);need(p&&p.sourceId===a.fuenteId&&!roles.has(m.proposicionId)&&roleByType[a.tipo].has(m.rol),'Miembro o voz incompatible: '+a.id);roles.set(m.proposicionId,m.rol);if(!uses.has(m.proposicionId))uses.set(m.proposicionId,[]);uses.get(m.proposicionId).push({articulacionId:a.id,rol:m.rol});}
  if(a.tipo==='argumento_abierto'){need(a.nexos.length===0&&str(a.pendiente)&&[...roles.values()].includes('antecedente')&&[...roles.values()].includes('resultado_textual'),'Reconstrucción abierta no admite inferencia.');continue;}
  need(a.nexos.length>0,'Articulación sin nexos: '+a.id);const ids=new Set(),covered=new Set(),adj=new Map();
  for(const e of a.nexos){const rule=rules[e.tipo];need(Object.hasOwn(rules,e.tipo)&&rule.tipo===a.tipo&&str(e.id)&&!ids.has(e.id)&&str(e.justificacion)&&Array.isArray(e.desde)&&e.desde.length===rule.n&&new Set(e.desde).size===e.desde.length&&e.desde.every(id=>roles.has(id)&&id!==e.hacia&&rule.from.includes(roles.get(id)))&&rule.to.includes(roles.get(e.hacia)),'Nexo o roles incompatibles: '+a.id+'/'+e.id);ids.add(e.id);covered.add(e.hacia);for(const id of e.desde){covered.add(id);if(!adj.has(id))adj.set(id,[]);adj.get(id).push(e.hacia);}}
  need(covered.size===roles.size,'Miembro sin nexo: '+a.id);const visiting=new Set(),done=new Set();function visit(id){need(!visiting.has(id),'Ciclo de articulación: '+a.id);if(done.has(id))return;visiting.add(id);for(const t of adj.get(id)||[])visit(t);visiting.delete(id);done.add(id);}for(const id of roles.keys())visit(id);
 }
 need(uses.size===props.size,'Proposición sin articulación.');
 // Contrato específico del ejemplo: las dos premisas de Achtenberg deben mantenerse juntas.
 const syll=articulations.get('art.ach89.silogismo');need(syll?.nexos.length===1&&syll.nexos[0].tipo==='inferencia_propuesta'&&syll.nexos[0].hacia==='prop.ach89.conclusion'&&['prop.ach89.mayor','prop.ach89.menor'].every(p=>syll.nexos[0].desde.includes(p)),'Se perdió el apoyo conjunto del silogismo.');
 const open=articulations.get('art.ergon.abierto');need(open?.tipo==='argumento_abierto'&&open.miembros.some(m=>m.proposicionId==='prop.ergon.p03')&&open.miembros.some(m=>m.proposicionId==='prop.ergon.p04'),'Se perdió la reconstrucción abierta.');
 return ampliar({revision:base.revision,textHash:base.textHash,sources,props,articulations,uses,grammar},base,documentary,anchorMatches,buildGrammar);
}
export function articulationsByProposition(model,id){return model.uses.get(id)||[];}
