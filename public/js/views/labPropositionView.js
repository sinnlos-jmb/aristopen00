import {fetchLabJSON,loadLabCorpus} from '../lab/revisionI0727.js';
import {buildTagTrees} from '../lab/tagTreesGraph.js';
import {inspectNuclei,containsAnchor} from '../lab/semanticNuclei.js';
import {inspectSemanticContract,inspectProposedSenses} from '../lab/semanticContract.js';
import {inspectHorizons} from '../lab/semanticHorizon.js';
import {semanticHashStatus} from '../lab/semanticDialogueReadiness.js';
import {buildLibrary,passageText} from '../reader/text.js';
import {buildPropositionPilot} from '../lab/propositionPilot.js';
import {propositionsByLexeme,subjectHead,predicateHead,attributeHead} from '../lab/propositionGrammar.js';

export async function load(signal){
 const [pilot,catalog,{lectura,book}]=await Promise.all([fetchLabJSON('/lab/proposiciones-ergon-piloto.json',signal),fetchLabJSON('/lab/n1u1935e-nucleos-semanticos.json',signal),loadLabCorpus(signal)]);
 const graph=buildTagTrees(lectura),units=lectura.tags.unidades;
 const subs=new Set(units.flatMap(u=>u.subunidades.map(s=>`${u.id}/${s.id}`)));
 const check=inspectNuclei(catalog,graph,book,subs);
 const contractIssues=[...inspectSemanticContract(catalog),...inspectHorizons(catalog),...inspectProposedSenses(catalog,graph).filter(s=>s.estado!=='propuesto')];
 const hashError=semanticHashStatus({pilot:catalog,options:{textHash:lectura.sha256_texto}});
 const selected=units.filter(u=>u.id===pilot.unidad).flatMap(u=>u.subunidades);
 const library=buildLibrary([book],{repo:{libroTagueado:()=>book.id},SUB:Object.fromEntries(selected.map(s=>[s.id,s]))});
 const passages=new Map(Object.entries(library.passages).map(([id,p])=>[id,{es:passageText(book,p,'es'),gr:passageText(book,p,'gr'),paragraphs:p.gr.map(r=>r.paragraph)}]));
 return {...buildPropositionPilot({pilot,catalog,lectura,check,contractIssues,hashError,anchorMatches:containsAnchor,passages}),corpus:{lectura,book,catalog},documentary:{check,passages}};
}
const labels={determinacion:'Determinación',determinacion_metodologica:'Determinación metodológica',antecedente_condicional:'Antecedente condicional'};
function node(tag,value,cls){const n=document.createElement(tag);if(value!=null)n.textContent=value;if(cls)n.className=cls;return n;}
function detail(parent,title,text){const d=node('details'),s=node('summary',title);d.append(s,node('p',text));parent.append(d);return d;}
const roleLabels={nucleo:'Núcleo gramatical',complemento_nombre:'Complemento del nombre',complemento_directo:'Complemento directo',relativo:'Relativo',determinante:'Determinante',modificador:'Modificador',predicado:'Predicado',atributo:'Atributo',termino:'Término',auxiliar:'Auxiliar',clitico:'Clítico',alternativa:'Alternativa',conector:'Conector',negador:'Negador',alcance:'Alcance de negación'};
const typeLabels={copulativo:'Coordinación copulativa',paralelo:'Segundo miembro con elipsis',pronominal:'Pronombre',adverbial:'Adverbio',adjetival:'Sintagma adjetival',eliptico:'Nombre elidido',nominal:'Sintagma nominal',verbal:'Sintagma verbal',preposicional:'Sintagma preposicional',relativa_semilibre:'Relativa semilibre (análisis propuesto)',coordinado:'Coordinación disyuntiva',negacion:'Negación local'};
export function phraseTree(g,id,label,choose,depth=0){
 const s=g.phrases.get(id),d=node('details'),summary=node('summary',`${label} · ${g.surface(id)} — ${typeLabels[s.tipo]}`);d.append(summary,node('p',s.id,'hint'));d.open=depth===0;
 if(s.contraccion==='a_el')d.append(node('p','Contracción a + el → al.','hint'));else if(s.contraccion)d.append(node('p','Contracción de + el → del; ambas unidades se conservan.','hint'));
 if(s.operador)d.append(node('p','Disyunción sin fijar exclusividad lógica.','hint'));
 const ul=node('ul');for(const c of s.componentes){const li=node('li'),role=roleLabels[c.rol]||c.rol;
  if(c.tipo==='sintagma')li.append(phraseTree(g,c.refId,role,choose,depth+1));
  else{const o=g.occurrences.get(c.refId),l=g.lex.get(o.lexemaId),btn=node('button',`${o.forma} · ${l.lema}`,'btn');btn.type='button';btn.addEventListener('click',()=>choose(l.id));li.append(node('span',role+' — '),btn,node('p',`${l.categoria} · ${l.id} · ${o.id}${Object.keys(o.rasgos).length?' · '+Object.entries(o.rasgos).map(([k,v])=>k+': '+v).join(', '):''}`,'hint'));}
  ul.append(li);
 }d.append(ul);return d;
}
function render(panel,m){
 const g=m.grammar;
 panel.append(node('h2',m.unit.titulo),node('p','Unidad documental · se conservan los momentos registrados. Todos los identificadores del piloto son propuestas locales. El análisis gramatical corresponde a nuestras formulaciones castellanas; el griego se vincula por alineaciones parciales, no por equivalencias universales.'));
 const moments=node('section',null,'lab-card');moments.append(node('h3','Articulación textual'));const list=node('ol');for(const moment of m.moments){const count=m.records.filter(r=>r.supports.some(s=>s.moment.id===moment.id)).length;list.append(node('li',`${moment.id} · ${moment.titulo} — ${moment.subs.length} subunidades · ${count} proposiciones del piloto`));}moments.append(list);panel.append(moments);
 const context=node('section',null,'lab-card');context.append(node('h3','Núcleo de referencia · n02'),node('p',m.nucleus.formulacion),node('p',m.nucleus.limite));panel.append(context);
 const search=node('section',null,'lab-card');search.append(node('h3','Consultar por identidad léxica'),node('p',`${g.lex.size} lemas · ${g.occurrences.size} ocurrencias castellanas · ${g.phrases.size} sintagmas. Consulta local, sin Cypher ni IA.`));
 const select=node('select'),scope=node('select'),lexLabel=node('label','Lema (o todos) '),scopeLabel=node('label',' Ámbito '),all=node('option','Todos los lemas');all.value='';select.append(all);for(const l of [...g.lex.values()].sort((a,b)=>a.idioma.localeCompare(b.idioma)||a.lema.localeCompare(b.lema))){const o=node('option',`${l.idioma} · ${l.lema} (${l.categoria})`);o.value=l.id;select.append(o);}for(const [id,t] of [['any','Cualquier aparición o alineación griega'],['subject','Núcleo del sujeto (castellano)'],['predicate','Verbo principal (castellano)'],['attribute','Núcleo del atributo (castellano)']]){const o=node('option',t);o.value=id;scope.append(o);}lexLabel.append(select);scopeLabel.append(scope);const count=node('p');count.setAttribute('role','status');const info=node('p',null,'hint');search.append(lexLabel,scopeLabel,count,info);panel.append(search);
 const cards=new Map();
 function filter(){const id=select.value,ids=new Set(!id?m.records.map(r=>r.proposition.id):scope.value!=='any'?m.records.filter(r=>({subject:subjectHead,predicate:predicateHead,attribute:attributeHead}[scope.value])(g,r.proposition)===id).map(r=>r.proposition.id):propositionsByLexeme(g,id));for(const [key,card] of cards)card.hidden=!ids.has(key);count.textContent=`${ids.size} de ${m.records.length} proposiciones`;info.textContent=id?`Identidad consultada: ${id}`:'';}
 function choose(id){select.value=id;scope.value='any';filter();}
 select.addEventListener('change',filter);scope.addEventListener('change',filter);
 for(const r of m.records){const p=r.proposition,card=node('article',null,'lab-card');card.append(node('p',`${p.id} · ${labels[p.forma.modalidad]} · propuesta nuestra`,'hint'),node('h3',p.forma.modalidad==='antecedente_condicional'?'Si '+p.formulacion.charAt(0).toLowerCase()+p.formulacion.slice(1).replace(/\.$/,'')+'…':p.formulacion));
 const dl=node('dl');for(const [key,label] of Object.entries({polaridad:'Polaridad',alcance:'Alcance'})){dl.append(node('dt',label),node('dd',p.forma[key]));}card.append(dl,node('p',p.limite));
 card.append(phraseTree(g,p.forma.sujetoId,'Sujeto',choose),phraseTree(g,p.forma.predicadoId,'Predicado',choose));
 const align=detail(card,'Alineaciones griegas parciales','Correspondencias editoriales de estas apariciones; no constituyen un análisis sintáctico griego ni una traducción universal.');
 const links=node('ul');for(const a of g.byProp.get(p.id).aligns){const o=g.occurrences.get(a.ocurrenciaId),l=g.lex.get(a.lexemaGrId),li=node('li'),b=node('button',`${a.formaGr} · ${l.lema}`,'btn');b.type='button';b.addEventListener('click',()=>choose(l.id));li.append(node('span',`${o.forma} → `),b,node('p',`${l.id}${a.manifestacionId?' · remisión contextual a n02/'+a.manifestacionId+' (no nueva ocurrencia canónica)':''}`,'hint'));links.append(li);}align.append(links);
 card.append(node('p',p.origen==='evidencia_n02'?'Apoyo reutilizado de n02':'Contexto documental adicional; no atribuido a n02','hint'));
 for(const s of r.supports){const d=detail(card,`EN I.7 · ${s.sub.id} · momento ${s.moment.id}`,s.passage.es);const gr=node('p',s.passage.gr);gr.lang='grc';d.append(gr,node('p','Ancla comprobada: '+s.evidence.gr_ancla));detail(d,`Párrafo ${s.evidence.parrafo_local} · contexto bilingüe`,s.paragraph.es).append(node('p',s.paragraph.gr));}
 if(r.manifestations.length){const d=detail(card,'Manifestaciones reutilizadas de n02','Estas remisiones no crean ocurrencias nuevas.');const ul=node('ul');for(const x of r.manifestations)ul.append(node('li',`${x.id} · ${x.concepto}${x.sentido?'#'+x.sentido:''} · ${x.determinacion}`));d.append(ul);}cards.set(p.id,card);panel.append(card);}
 filter();
 const bib=node('section',null,'lab-card');bib.append(node('h3','Bibliografía para la futura ficha comparativa'),node('p','Referencias bibliográficas verificadas. Reconstrucción argumentativa pendiente; ninguna proposición del piloto se atribuye a estos intérpretes.'));const ul=node('ul');for(const b of m.bibliography){const li=node('li'),a=node('a',b.titulo);a.href=b.url;a.target='_blank';a.rel='noopener noreferrer';li.append(node('span',b.autor+' · '),a,node('p',b.publicacion+' · pendiente de reconstrucción','hint'));ul.append(li);}bib.append(ul);panel.append(bib);
 panel.append(node('p','Este catálogo conserva las tres proposiciones originales sin roles inferenciales. La articulación de argumentos y explicaciones se desarrolla en el siguiente instrumento.','hint'));const next=node('a','Continuar: Argumentos y explicaciones · érgon');next.href='#/lab/argumentos-ergon';panel.append(next);
}
export function createLabPropositionView(){
 const el=node('div',null,'view-lab scrollable has-scroll'),panel=node('section'),status=node('p','Comprobando revisión, texto y referencias…','hint');status.setAttribute('role','status');el.append(node('h1','Léxico, sintagmas y proposiciones · función humana'),status,panel);panel.hidden=true;
 const controller=new AbortController();const active=()=>!controller.signal.aborted;const ready=Promise.resolve().then(()=>active()?load(controller.signal):null).then(m=>{if(!active()||!m)return;render(panel,m);status.textContent=`Revisión comprobada: ${m.revision} · solo lectura`;panel.hidden=false;}).catch(e=>{if(!active())return;panel.replaceChildren();panel.hidden=true;status.textContent='Piloto bloqueado: '+e.message;status.setAttribute('role','alert');});
 return {el,ready,destroy(){controller.abort();panel.replaceChildren();}};
}
