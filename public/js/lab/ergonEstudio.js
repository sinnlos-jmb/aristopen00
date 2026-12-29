import {montarNotas} from './notasLaterales.js';
const ok=(v,msg)=>{if(!v)throw Error('Érgon · '+msg)};
export const F='ficha.ergon.texto';
export const papelesE={
 identidad:'Identidad en género',criterio:'Criterio de excelencia',ejemplo:'Ejemplo',reformulacion:'Reformulación',
 calificacion:'Modo de obrar',regla_propia:'Virtud propia',antecedente:'Antecedente',resultado_textual:'Resultado textual'
};
export const nexosE={ilustra:'Ilustra',reformula:'Reformula',aplica:'Aplica al hombre',apoyo_parcial:'Fundamenta parcialmente'};
export function ampliar(m,base,doc,matches,buildGrammar){
 const cat=base.corpus?.catalog,R=cat?.ergon_revisado;
 if(!R)return m;
 ok(R.version==='M2.7a.5'&&R.gramatica.proposiciones.length===6&&R.articulaciones.length===2,'edición incompleta');
 const g=m.grammar;
 for(const [i,p] of R.gramatica.proposiciones.entries()){
  const ev=p.evidencias[0],sub=base.unit.subunidades.find(s=>s.id===ev.subunidad),moment=base.moments.find(z=>z.subs.includes(ev.subunidad));
  const paragraph=doc.check.paragraphs.get(27),passage=doc.passages.get(ev.subunidad);
  ok(p.id==='prop.ergon.p'+String(i+5).padStart(2,'0')&&p.voz==='nuestra'&&p.fuenteId==='fuente.en'&&!m.props.has(p.id)&&p.corchetes===(i>=3),'procedencia de '+p.id);
  ok(sub&&moment&&passage?.paragraphs.includes(27)&&matches(passage.gr,ev.gr_ancla)&&matches(paragraph.gr,ev.gr_ancla)&&p.alineaciones.every(x=>matches(passage.gr,x.formaGr)),'ancla de '+p.id+' · '+ev.subunidad);
  m.props.set(p.id,{p,sourceId:p.fuenteId,original:false,revision:R.version,supports:[{evidence:ev,sub,moment,paragraph,passage}]});
 }
 for(const d of R.partes)ok(matches(doc.passages.get(d.subunidad)?.gr,d.gr),"ancla de "+d.id);
 m.grammar=buildGrammar({lexico:[...g.lex.values(),...R.gramatica.lexico],ocurrencias:[...g.occurrences.values(),...R.gramatica.ocurrencias],sintagmas:[...g.phrases.values(),...R.gramatica.sintagmas],proposiciones:[...m.props.values()].map(x=>x.p)});
 for(const [i,a] of R.articulaciones.entries()){
  const ids=a.miembros.map(z=>z.proposicionId);
  ok(a.fuenteId==='fuente.en'&&!m.articulations.has(a.id)&&a.id==='art.ergon.lectura_'+(i?'b':'a')&&a.tipo==='reconstruccion_parcial'&&a.nexos.length===(i?5:3),'lectura inválida');
  ok(ids.map(k=>k.split('.').at(-1)).join(' ')===(i?'p03 p05 p06 p07 p08 p09 p10 p04':'p03 p05 p06 p07 p04'),'miembros o corchetes');
  for(const z of a.miembros){
   const k=z.proposicionId;
   ok(m.props.get(k)?.sourceId===a.fuenteId&&Object.hasOwn(papelesE,z.rol),'rol o fuente de '+k);
   if(!m.uses.has(k))m.uses.set(k,[]);
   m.uses.get(k).push({articulacionId:a.id,rol:z.rol});
  }
  const covered=new Set(),adj=new Map();
  for(const n of a.nexos){
   ok(Object.hasOwn(nexosE,n.tipo)&&n.desde.length&&ids.includes(n.hacia)&&n.desde.every(k=>ids.includes(k)&&k!==n.hacia)&&n.justificacion,'nexo '+n.id);
   ok((n.tipo==='apoyo_parcial')===(n.hacia==='prop.ergon.p04')&&(n.tipo!=='apoyo_parcial'||n.desde.length>1),'no se deriva p04 de p03 sola');
   for(const k of n.desde){covered.add(k);adj.set(k,[...adj.get(k)||[],n.hacia])}covered.add(n.hacia);
  }
  function visit(k,seen=[]){ok(!seen.includes(k),'ciclo inferencial');for(const t of adj.get(k)||[])visit(t,[...seen,k])}
  ids.forEach(k=>visit(k));ok(covered.size===ids.length,'proposición desconectada');m.articulations.set(a.id,a);
 }
 for(const d of R.partes)ok(matches(doc.passages.get(d.subunidad)?.gr||'',d.gr),'determinación '+d.id);
 Object.assign(m.articulations.get('art.ergon.abierto'),{pendiente:'Compará las lecturas A y B. Queda abierto qué justifica el paso desde la función hasta la mejor virtud y una vida entera.'});
 m.estudio=R;return m;
}
export function revisarFicha(data,m){
 if(!m.estudio)return data;
 const d=structuredClone(data),f=d.fichas.find(x=>x.id===F);
 f.nucleos=Object.keys(m.estudio.nucleos);
 f.articulaciones.push(...m.estudio.articulaciones.map(a=>a.id));
 f.limite='Las lecturas A y B ofrecen apoyos parciales. Conservamos abierta la relación entre la excelencia de cada actividad y la de una vida entera.';
 d.comparaciones[2].texto='El silogismo abreviado de Achtenberg deja fuera la pluralidad de virtudes y la vida entera. La ficha desarrolla ambas determinaciones en p04 y compara dos reconstrucciones parciales.';
 const q=d.examinacion.find(x=>x.id==='exam.ergon.3');
 q.pregunta='¿Puede deducirse p04 de p03 por sí sola en nuestra reconstrucción?';
 q.opciones.find(x=>x.id==='a').texto='No. Las lecturas A y B aportan razones que aún debemos examinar.';
 q.explicacion='Se conserva el argumento abierto. Los nexos nuevos distinguen ilustración, aplicación y apoyo parcial.';
 return d;
}
export function preguntasE(net){
 const R=net.argument.estudio;
 if(!R)return [];
 const hs=net.base.corpus.catalog.horizontes_abiertos;
 return R.preguntas.map((key,i)=>{
  const h=key.startsWith('ergon:')?net.horizons.find(x=>'ergon:'+x.id===key):hs.find(x=>'horizonte:'+x.id===key);
  ok(h&&['pendiente','abierto'].includes(h.estado),'interrogante '+key);
  return {...h,key,eje:i<6?'Caminos del argumento':i===11?'Felicidad y tiempo':'Formación humana',destacada:[3,8,10].includes(i)};
 });
}
export function estudio(panel,net,show){
 const m=net.argument,R=m.estudio;if(!R)return;
 const add=(p,tag,t,c)=>{const el=p.ownerDocument.createElement(tag);if(t)el.textContent=t;if(c)el.className=c;p.append(el);return el};
 const btn=(p,t,fn)=>{const b=add(p,'button',t);b.type='button';b.onclick=fn;return b};
 const detail=(p,t)=>{const d=add(p,'details');add(d,'summary',t);return d};
 const block=add(panel,'section',null,'panel');
 add(block,'p','I.7 · §§25–27 · Estudio de la ficha textual','eyebrow');
 add(block,'h2',R.pregunta);
 const caso=R.lectura_fedro;
 if(!caso)add(block,'p','Caso nuestro · '+R.fedro);
 else{
  add(block,'h3',caso.titulo+' · Caso nuestro');
  for(const parrafo of R.fedro.split('\n\n')){
   const p=add(block,'p',parrafo);
   p.style.whiteSpace='pre-line';
  }
  add(block,'p',caso.criterio);
  const nota=detail(block,'Nota nuestra · La virtud completa y el ejercicio del λόγος');
  add(nota,'p',caso.propuesta);
  add(nota,'p',caso.alcance);
  add(nota,'h4','Pasajes para volver a examinar el caso');
  const refs=add(nota,'ul');
  for(const ref of caso.referencias)add(refs,'li',ref);
  montarNotas(block,F,{reemplazar:nota});
 }
 add(block,'h3','De la función al bien humano');
 add(block,'p','La ficha reúne interpretaciones. Un núcleo identifica qué se sostiene y qué lo respalda. Cada articulación asigna un papel a las proposiciones y cada nexo explica qué apoyo aportan. En la primera articulación procuramos explicar p03. En las siguientes la tomamos como antecedente.');
 const tools=add(block,'div',null,'tools'),out=add(block,'div');
 out.setAttribute('aria-live','polite');
 const tabs=R.articulaciones.map((a,i)=>btn(tools,i?'B · Con el pasaje':'A · Sin el pasaje',()=>select(i)));
 const note=add(block,'p',null,'small');
 function select(i){
  tabs.forEach((b,j)=>{b.setAttribute('aria-pressed',String(j===i));b.style.fontWeight=i===j?'bold':'normal';b.style.textDecoration=i===j?'underline':'none'});
  out.replaceChildren();const a=R.articulaciones[i];
  add(out,'h3',a.titulo);add(out,'p',a.alcance);
  const panel=add(out,'ol');
  for(const {proposicionId:k,rol} of a.miembros){
   const p=m.props.get(k).p,entry=add(panel,'li');
   add(entry,'strong',k.split('.').at(-1)+' · '+papelesE[rol]+(p.corchetes?' · Entre corchetes':''));
   add(entry,'p',rol==='antecedente'?'Si '+p.formulacion[0].toLowerCase()+p.formulacion.slice(1,-1)+'…':p.formulacion);
   if(p.corchetes)add(entry,'p',p.forma.alcance,'small');
   btn(entry,'Ver análisis y evidencia',()=>show('red',k));
  }
  for(const t of a.nexos)add(out,'p',t.desde.map(k=>k.slice(-3)).join(' + ')+' → '+t.hacia.slice(-3)+' · '+nexosE[t.tipo]+' · '+t.justificacion);
  add(out,'p',a.pendiente,'pending');
  btn(out,'Explorar esta articulación',()=>show('red',a.id));
  note.textContent=a.limite;
 }
 select(0);
 add(block,'h3','p04 · Tres determinaciones de una misma conclusión');
 for(const d of R.partes){
  add(block,'strong',d.titulo);const t=add(block,'p',d.gr);t.lang='grc';add(block,'p',d.subunidad+' · '+d.pregunta,'small');
 }
 add(block,'h3','Hipótesis abierta');add(block,'p',R.hipotesis);
 const lect=detail(block,'Once recortes bilingües · §§25–27');
 for(const k of R.subs){
  const v=net.base.documentary.passages.get(k),box=detail(lect,k+' · '+net.base.unit.subunidades.find(x=>x.id===k).titulo);
  const cols=add(box,'div');cols.style.cssText='display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:1em;overflow-wrap:anywhere';
  add(cols,'p',v.es);const gr=add(cols,'p',v.gr);gr.lang='grc';gr.style.fontSize='calc(1em - 1pt)';
 }
 const q=detail(block,'Doce interrogantes abiertos · tres ejes');
 const ol=add(q,'ol');for(const h of preguntasE(net)){const row=add(ol,'li',(h.destacada?'★ ':'')+h.pregunta);add(row,'p',h.eje,'small')}
}

export const consultasE=[
 {
  "title": "El texto y sus momentos",
  "query": "MATCH (u:Unidad)-[:CONTIENE_MOMENTO]->(m:Momento)\n      -[:CONTIENE_SUBUNIDAD]->(s:Subunidad)\nWHERE u.id = 'ergon'\nRETURN m.titulo, s.id LIMIT 20",
  "guide": "La secuencia documental permite volver a cada recorte.",
  "total": 11
 },
 {
  "title": "Tres lecturas",
  "query": "MATCH (f:Ficha)-[:SUBFICHA]->(s:Ficha)\n      -[:USA_ARTICULACION]->(a:Articulacion)\nWHERE f.id = 'ficha.ergon.comparativa'\nRETURN s.titulo, a.titulo LIMIT 20",
  "guide": "La lectura textual incluye la reconstrucción abierta y las lecturas A y B junto con la determinación de la función.",
  "total": 7
 },
 {
  "title": "Remisiones directas",
  "query": "MATCH (f:Ficha)-[:REMITE_A_NUCLEO]->(n:Nucleo)\nWHERE f.id = 'ficha.ergon.texto'\nRETURN n.id, n.titulo",
  "guide": "Compará los roles de n02, n12, n03 y n04 en las flechas.",
  "total": 4
 },
 {
  "title": "Núcleos de la unidad",
  "query": "MATCH (n:Nucleo)-[:LOCALIZADO_EN]->(u:Unidad)\nWHERE u.id = 'ergon'\nRETURN n.id, n.titulo, n.funcion_argumentativa",
  "guide": "Localizar un núcleo es distinto de incorporarlo a la ficha.",
  "total": 4
 },
 {
  "title": "Cómo cambia el papel de p03",
  "query": "MATCH (f:Ficha)-[:USA_ARTICULACION]->(a:Articulacion)\n      -[r:CONTIENE_PROPOSICION]->(p:Proposicion)\nWHERE f.id = 'ficha.ergon.texto'\nRETURN a.titulo, r.rol, p.formulacion LIMIT 30",
  "guide": "Buscá los diferentes usos de p03. La identidad del enunciado se conserva.",
  "total": 18
 },
 {
  "title": "Qué nexos están formulados",
  "query": "MATCH (f:Ficha)-[:USA_ARTICULACION]->(a:Articulacion)\n      -[:CONTIENE_NEXO]->(x:Nexo)\nWHERE f.id = 'ficha.ergon.texto'\nRETURN a.titulo, x.tipo, x.justificacion",
  "guide": "Una articulación sin nexos queda fuera de este resultado.",
  "total": 10
 },
 {
  "title": "La contribución de n03",
  "query": "MATCH (n:Nucleo)-[:FUNDAMENTADO_EN]->(e:Evidencia)\n      -[:LOCALIZADO_EN]->(s:Subunidad)\nWHERE n.id = 'n03'\nRETURN n.titulo, e.ancla, s.id",
  "guide": "La identidad comienza en 1098a7–8, antes del ejemplo.",
  "total": 2
 },
 {
  "title": "Paso al estudio del deseo",
  "query": "MATCH (a:Nucleo)-[r:CONTINUA_CON]->(b:Nucleo)\n      -[t:CONTINUA_CON]->(c:Nucleo)\nWHERE a.id = 'n02' AND c.id = 'n16'\nRETURN a.titulo, r.pregunta, b.titulo, t.pregunta, c.titulo",
  "guide": "Seguí la distinción sobre la razón hasta la educación del deseo.",
  "total": 1
 },
 {
  "title": "Doce preguntas abiertas",
  "query": "MATCH (f:Ficha)-[r:ABRE_PREGUNTA]->(h:Interrogante)\nWHERE f.id = 'ficha.ergon.texto'\nRETURN r.orden, h.pregunta, h.estado LIMIT 20",
  "guide": "Dos proceden de la ficha comparativa y diez del catálogo de núcleos.",
  "total": 12
 },
 {
  "title": "Las tres determinaciones de p04",
  "query": "MATCH (p:Proposicion)-[:SE_PRECISA_EN]->(d:Determinacion)\n      -[:SE_APOYA_EN]->(s:Subunidad)\nWHERE p.id = 'prop.ergon.p04'\nRETURN d.titulo, d.gr, s.id",
  "guide": "Examiná las condiciones de la conclusión.",
  "total": 3
 },
 {
  "title": "El aporte del pasaje entre corchetes",
  "query": "MATCH (a:Articulacion)-[r:CONTIENE_PROPOSICION]->(p:Proposicion)\nWHERE a.id = 'art.ergon.lectura_b' AND p.corchetes = 'sí'\nRETURN p.id, r.rol, p.formulacion",
  "guide": "Revisá qué añade la reformulación al texto anterior.",
  "total": 3
 }
];
