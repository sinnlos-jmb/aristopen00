// Léxico y sintaxis editorial del piloto. No es un analizador automático ni una ontología.
const need=(ok,msg)=>{if(!ok)throw Error(msg);};
const str=x=>typeof x==='string'&&!!x.trim();
const arr=x=>Array.isArray(x)?x:[];
const categories=new Set(['sustantivo','adjetivo','articulo','determinante','relativo','verbo','pronombre','preposicion','conjuncion','adverbio']);
const roleTypes={
 pronominal:{nucleo:'ocurrencia',modificador:'ocurrencia'},eliptico:{determinante:'ocurrencia',modificador:'ocurrencia',complemento_nombre:'sintagma'},
 copulativo:{miembro:'sintagma',conector:'ocurrencia'},adjetival:{nucleo:'ocurrencia',modificador:'sintagma'},adverbial:{nucleo:'ocurrencia'},
 paralelo:{conector:'ocurrencia',complemento:'sintagma',sujeto:'sintagma'},
 nominal:{determinante:'ocurrencia',nucleo:'ocurrencia',modificador:'ambos',complemento_nombre:'sintagma'},
 verbal:{pronombre:'ocurrencia',auxiliar:'ocurrencia',nucleo:'ocurrencia',clitico:'ocurrencia',complemento_directo:'sintagma',atributo:'sintagma',modificador:'sintagma'},
 preposicional:{nucleo:'ocurrencia',termino:'sintagma'},
 relativa_semilibre:{determinante:'ocurrencia',relativo:'ocurrencia',predicado:'sintagma'},
 coordinado:{alternativa:'sintagma',conector:'ocurrencia'},
 negacion:{negador:'ocurrencia',alcance:'sintagma'}
};
function indexed(xs,pattern,label){need(Array.isArray(xs)&&xs.length,`Falta ${label}.`);const m=new Map();for(const x of xs){need(pattern.test(x?.id||'')&&!m.has(x.id),`Identidad ${label} inválida o repetida: ${x?.id}`);m.set(x.id,x);}return m;}
function norm(s){return String(s).normalize('NFC').trim().replace(/\s+/g,' ');}
export function buildGrammar(pilot){
 const lex= indexed(pilot.lexico,/^lex\.(es|grc)\.[a-z][a-z0-9_.]*$/,'léxica');
 const occurrences=indexed(pilot.ocurrencias,/^oc\.[a-z][a-z0-9_.]*$/,'de ocurrencia');
 const phrases=indexed(pilot.sintagmas,/^sint\.[a-z][a-z0-9_.]*$/,'de sintagma');
 const lemmaKeys=new Set();
 for(const l of lex.values()){
  need(['es','grc'].includes(l.idioma)&&l.id.startsWith(`lex.${l.idioma}.`)&&str(l.lema)&&categories.has(l.categoria),`Entrada léxica inválida: ${l.id}`);
  const key=JSON.stringify([l.idioma,norm(l.lema),l.categoria,l.homonimo??null]);need(!lemmaKeys.has(key),`Lema duplicado sin distinción de homónimo: ${l.id}`);lemmaKeys.add(key);
 }
 for(const o of occurrences.values()){
  need(lex.get(o.lexemaId)?.idioma==='es'&&str(o.forma)&&o.rasgos&&typeof o.rasgos==='object'&&!Array.isArray(o.rasgos),`Ocurrencia sin lema castellano o forma: ${o.id}`);
 }
 const children=s=>s.componentes;
 const byRole=(s,r)=>children(s).filter(c=>c.rol===r);
 const count=(s,r,n)=>need(byRole(s,r).length===n,`Rol ${r} inválido en ${s.id}`);
 const lexOf=c=>lex.get(occurrences.get(c.refId)?.lexemaId);
 const category=(c,allowed)=>need(allowed.includes(lexOf(c)?.categoria),`Categoría gramatical incompatible en ${c.refId}`);
 for(const s of phrases.values()){
  need(Object.hasOwn(roleTypes,s.tipo)&&arr(s.componentes).length,`Tipo de sintagma inválido: ${s.id}`);
  for(const c of children(s)){
   const expected=roleTypes[s.tipo][c.rol];need(Object.hasOwn(roleTypes[s.tipo],c.rol)&&['ocurrencia','sintagma'].includes(c.tipo)&&(expected===c.tipo||expected==='ambos'),`Rol o tipo inválido: ${s.id}/${c.rol}`);
   need((c.tipo==='ocurrencia'?occurrences:phrases).has(c.refId),`Referencia gramatical ausente: ${c.refId}`);
  }
  if(['nominal','verbal','preposicional'].includes(s.tipo)){count(s,'nucleo',1);category(byRole(s,'nucleo')[0],{nominal:['sustantivo'],verbal:['verbo'],preposicional:['preposicion']}[s.tipo]);}
  if(['pronominal','adjetival','adverbial'].includes(s.tipo)){count(s,'nucleo',1);category(byRole(s,'nucleo')[0],[{pronominal:'pronombre',adjetival:'adjetivo',adverbial:'adverbio'}[s.tipo]])}
  if(s.tipo==='eliptico'){count(s,'determinante',1);need(children(s).length===2,'Elipsis incompleta')}
  if(s.tipo==='verbal')for(const c of byRole(s,'pronombre'))category(c,['pronombre']);
  if(['copulativo','paralelo'].includes(s.tipo)){
   need(children(s).map(c=>c.rol).join(',')===(s.tipo==='copulativo'?'miembro,conector,miembro':'conector,complemento,sujeto')&&lexOf(byRole(s,'conector')[0]).id==='lex.es.y','Coordinación o elipsis inválida');
  }
  if(s.tipo==='nominal'){
   need(byRole(s,'determinante').length<=1,`Determinantes repetidos: ${s.id}`);
   for(const c of byRole(s,'determinante'))category(c,['articulo','determinante']);
   for(const c of byRole(s,'modificador').filter(c=>c.tipo==='ocurrencia'))category(c,['adjetivo']);
   for(const c of byRole(s,'complemento_nombre'))need(phrases.get(c.refId).tipo==='preposicional',`Complemento del nombre no preposicional: ${s.id}`);
  }
  if(s.tipo==='preposicional'){count(s,'termino',1);need(['nominal','relativa_semilibre','pronominal'].includes(phrases.get(byRole(s,'termino')[0].refId).tipo),`Término preposicional inválido: ${s.id}`);}
  if(s.tipo==='verbal'){
   for(const c of byRole(s,'auxiliar'))category(c,['verbo']);for(const c of byRole(s,'clitico'))category(c,['pronombre']);
   need(byRole(s,'atributo').length<=1&&byRole(s,'complemento_directo').length<=1,`Complementos repetidos: ${s.id}`);
   if(byRole(s,'atributo').length){need(lexOf(byRole(s,'nucleo')[0]).id==='lex.es.ser'&&byRole(s,'complemento_directo').length===0,`Atributo incompatible con predicado: ${s.id}`);}
  }
  if(s.tipo==='relativa_semilibre'){for(const r of ['determinante','relativo','predicado'])count(s,r,1);category(byRole(s,'determinante')[0],['articulo']);category(byRole(s,'relativo')[0],['relativo']);need(phrases.get(byRole(s,'predicado')[0].refId).tipo==='verbal',`Predicado relativo inválido: ${s.id}`);}
  if(s.tipo==='coordinado'){need(s.operador==='disyuncion_no_especificada'&&children(s).map(c=>c.rol).join(',')==='alternativa,conector,alternativa',`Coordinación inválida: ${s.id}`);need(lexOf(byRole(s,'conector')[0]).id==='lex.es.o',`Conector inválido: ${s.id}`);}
  if(s.tipo==='negacion'){count(s,'negador',1);count(s,'alcance',1);need(lexOf(byRole(s,'negador')[0]).id==='lex.es.no',`Negador inválido: ${s.id}`);}
  if(s.contraccion!==undefined){need(s.tipo==='preposicional'&&['de_el','a_el'].includes(s.contraccion)&&lexOf(byRole(s,'nucleo')[0]).id===(s.contraccion==='a_el'?'lex.es.a':'lex.es.de'),`Contracción inválida: ${s.id}`);const term=phrases.get(byRole(s,'termino')[0].refId);const first=children(term)[0];need(term.tipo==='nominal'&&first.rol==='determinante'&&lexOf(first)?.id==='lex.es.articulo_definido'&&occurrences.get(first.refId).forma==='el',`Contracción sin artículo el: ${s.id}`);}
 }
 // Las apariciones y sintagmas pertenecen a una ocurrencia proposicional; los lemas se reutilizan.
 // Validación de ciclos ANTES de cualquier recorrido recursivo para renderizar.
 const done=new Set(),stack=new Set();
 function visit(id){if(done.has(id))return;need(!stack.has(id),`Ciclo sintáctico: ${id}`);stack.add(id);for(const c of children(phrases.get(id)))if(c.tipo==='sintagma')visit(c.refId);stack.delete(id);done.add(id);}
 for(const id of phrases.keys())visit(id);
 const surfaces=new Map();
 function surface(id){if(surfaces.has(id))return surfaces.get(id);const s=phrases.get(id);need(s,`Sintagma no resuelto: ${id}`);let out='';for(const c of children(s)){const t=c.tipo==='ocurrencia'?occurrences.get(c.refId).forma:surface(c.refId);out+=(out&&c.rol!=='clitico'?' ':'') +t+(c.tipo==='ocurrencia'&&occurrences.get(c.refId).comaDespues?',':'');}if(s.contraccion==='a_el'){need(out.startsWith('a el '),'Contracción a + el');out='al '+out.slice(5)}else if(s.contraccion==='de_el'){need(out.startsWith('de el '),`Contracción no realizable: ${id}`);out='del '+out.slice(6);}surfaces.set(id,out);return out;}
 const byProp=new Map(),owned=new Set();
 for(const p of arr(pilot.proposiciones)){
  const f=p.forma;
  const par=p.id==='prop.ergon.p07',suj=p.id==='prop.ergon.p05'?'copulativo':par?'verbal':'nominal';
  need(phrases.get(f?.sujetoId)?.tipo===suj&&phrases.get(f?.predicadoId)?.tipo==='verbal'&&Array.isArray(f.orden)&&(par?(f.orden.join(',')==='predicado,sujeto,paralelo'&&phrases.get(f.paraleloId)?.tipo==='paralelo'):(f.orden.length===2&&new Set(f.orden).size===2&&f.orden.every(x=>['sujeto','predicado'].includes(x)))),`Funciones sintácticas no resueltas: ${p.id}`);
  const tokens=[],localPhrases=[];
  function walk(id){need(!owned.has(id),`Ocurrencia o sintagma compartido indebidamente: ${id}`);owned.add(id);localPhrases.push(id);for(const c of children(phrases.get(id))){if(c.tipo==='sintagma')walk(c.refId);else{need(!owned.has(c.refId),`Ocurrencia compartida indebidamente: ${c.refId}`);owned.add(c.refId);tokens.push(occurrences.get(c.refId));}}}
  for(const rol of f.orden)walk(f[rol+'Id']);
  const rendered=f.orden.map(r=>surface(f[r+'Id'])).join(' ')+'.';need(norm(rendered)===norm(p.formulacion),`Formulación no coincide con su estructura: ${p.id}`);
  const tokenIds=new Set(tokens.map(o=>o.id));const aligns=arr(p.alineaciones);need(Array.isArray(p.alineaciones),`Faltan alineaciones editoriales: ${p.id}`);
  const seenAlign=new Set();for(const a of aligns){need(tokenIds.has(a.ocurrenciaId)&&lex.get(a.lexemaGrId)?.idioma==='grc'&&str(a.formaGr)&&Number.isInteger(a.evidencia)&&a.evidencia>=0&&a.evidencia<arr(p.evidencias).length,`Alineación léxica inválida: ${p.id}`);const k=JSON.stringify([a.ocurrenciaId,a.lexemaGrId,a.evidencia,a.formaGr]);need(!seenAlign.has(k),`Alineación repetida: ${p.id}`);seenAlign.add(k);}
  const ids=new Set([...tokens.map(t=>t.lexemaId),...aligns.map(a=>a.lexemaGrId)]);
  need(!byProp.has(p.id),`Identidad proposicional repetida: ${p.id}`);
  byProp.set(p.id,{tokens,localPhrases,aligns,lexemaIds:ids,rendered});
 }
 need(owned.size===occurrences.size+phrases.size,'Sintagmas u ocurrencias sin pertenencia proposicional.');
 return {lex,occurrences,phrases,byProp,surface};
}
export function propositionsByLexeme(grammar,lexemaId){return [...grammar.byProp].filter(([,r])=>r.lexemaIds.has(lexemaId)).map(([id])=>id);}
export function phraseHead(grammar,id){const s=grammar.phrases.get(id),head=s?.componentes.find(c=>c.rol==='nucleo'&&c.tipo==='ocurrencia');return head?grammar.occurrences.get(head.refId).lexemaId:null;}
export function subjectHead(grammar,p){return phraseHead(grammar,p.forma.sujetoId);}
export function predicateHead(grammar,p){return phraseHead(grammar,p.forma.predicadoId);}
export function attributeHead(grammar,p){const predicate=grammar.phrases.get(p.forma.predicadoId);return phraseHead(grammar,predicate?.componentes.find(c=>c.rol==='atributo')?.refId);}

// El alcance condicional y la negación local son condiciones editoriales de este caso.
export function inspectErgonConditional(grammar,p){
 const f=p.forma, pred=grammar.phrases.get(f.predicadoId),attr=pred.componentes.find(c=>c.rol==='atributo');
 const phrase=attr&&grammar.phrases.get(attr.refId);
 const coords=phrase?.componentes.filter(c=>c.rol==='modificador'&&grammar.phrases.get(c.refId)?.tipo==='coordinado')||[];
 need(f.modalidad==='antecedente_condicional'&&f.polaridad==='afirmativa'&&coords.length===1,'Se perdió el carácter condicional o la coordinación de la fórmula negativa.');
 const [a,,b]=grammar.phrases.get(coords[0].refId).componentes,neg=grammar.phrases.get(b.refId);
 need(grammar.surface(a.refId)==='según razón'&&neg.tipo==='negacion'&&grammar.surface(neg.id)==='no sin razón'&&grammar.surface(neg.componentes.find(c=>c.rol==='alcance').refId)==='sin razón','Se perdió la fórmula negativa o su alcance.');
}
