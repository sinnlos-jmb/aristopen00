// N1-U.20.3c. Opciones editoriales, nunca inferencias ni perfiles del interlocutor.
import {runSemanticQuery,buildSemanticContext} from './semanticQuery.js';
import {verifySemanticFocus} from './semanticResearch.js';
import {TRANSITION_NOTES} from './semanticReview.js';

const labels = Object.freeze({retorno:'Retorno a los fundamentos',apertura:'Apertura hacia los fines',otras:'Otras continuaciones registradas'});
const category = note => ['Retorno a una distinción','Retorno al principio del conocer'].includes(note?.movimiento)?'retorno':note?.movimiento==='Apertura al fin'?'apertura':'otras';
const unique = xs => [...new Set(xs)];
const checkedIds = rows => unique(rows.flatMap(r=>[r.n.id,...(r.s?[r.s.id]:[])]));

export function selectedTransitionQuery(from,to){
  if(![from,to].every(x=>typeof x==='string'&&/^n\d{2,8}$/.test(x)))throw Error('Identidad de transición inválida.');
  return `MATCH (n:Nucleo)-[:CONTINUA_CON]->(s:Nucleo) WHERE n.id = '${from}' AND s.id = '${to}' RETURN n, s LIMIT 12`;
}

// Reconstruye el alcance del turno, sin utilizar su respuesta como evidencia.
export function continuationChoices(data,trace,revision){
  const {pilot,check,options}=data;
  if(trace?.schema!=='agora.semantic-dialogue.v1'||revision!==options.revision||trace.sha256!==options.textHash||trace.revision_catalogo!==pilot.revision_catalogo)throw Error('El turno no coincide con el catálogo activo.');
  const result=runSemanticQuery(trace.consulta,pilot,check,options);
  buildSemanticContext(result,check); // mismos límites y condiciones documentales del diálogo
  const ids=checkedIds(result.rows);
  if(!Array.isArray(trace.nucleos)||trace.nucleos.length!==ids.length||ids.some(id=>!trace.nucleos.includes(id))||trace.filas!==result.rows.length||trace.total!==result.total||trace.truncado!==result.truncado)throw Error('No se pudo confirmar el alcance del turno.');
  return ids.map(id=>{
    verifySemanticFocus({id,revision,textHash:trace.sha256},{...options,pilot,check});
    const n=check.nodes.get(id);
    const groups={retorno:[],apertura:[],otras:[]};
    for(const t of pilot.transiciones.filter(t=>t.de===id)){
      const note=TRANSITION_NOTES[`${t.de}/${t.a}`]??null;
      const target=check.nodes.get(t.a);
      if(!target)throw Error('Destino editorial no localizado.');
      groups[category(note)].push({transition:t,note,target});
    }
    return {id,nucleus:n,groups:Object.entries(groups).map(([key,items])=>({key,label:labels[key],items})),horizons:(pilot.horizontes_abiertos||[]).filter(h=>h.desde===id&&h.estado==='pendiente')};
  });
}

// Una selección explícita abre un contexto nuevo, no el historial del LLM.
export function prepareEditorialContinuation(data,trace,revision,from,to){
  const node=continuationChoices(data,trace,revision).find(x=>x.id===from);
  const choices=node?.groups.flatMap(g=>g.items).filter(x=>x.transition.a===to)||[];
  if(choices.length!==1)throw Error('La transición elegida no pertenece a las opciones verificadas de este turno.');
  const choice=choices[0],query=selectedTransitionQuery(from,to);
  const result=runSemanticQuery(query,data.pilot,data.check,data.options);
  if(result.rows.length!==1||result.total!==1)throw Error('La transición no es inequívoca en el catálogo activo.');
  const question=choice.transition.pregunta;
  if(typeof question!=='string'||!question.trim())throw Error('Falta la pregunta editorial.');
  buildSemanticContext(result,data.check,question);
  return {query,question,from,to,note:choice.note};
}

export function renderContinuationChoices(choices,esc){
  return `<details class="semantic-editorial-continuations"><summary>¿Por dónde seguir? · propuestas editoriales</summary>
    <p class="nuc-note">Opciones del catálogo, no sugerencias inferidas por el modelo. Podés examinar fundamentos, fines u otras continuaciones, sin que se te atribuya ningún presupuesto. Al elegir se prepara una nueva consulta con ambos núcleos; no se genera una respuesta.</p>
    ${choices.map(c=>`<details><summary>${esc(c.id)} · ${esc(c.nucleus.unidad)}</summary><p>${esc(c.nucleus.formulacion)}</p>
      ${c.groups.filter(g=>g.items.length).map(g=>`<section><h4>${esc(g.label)}</h4>${g.items.map(({transition:t,note,target})=>`<div class="nuc-choice"><button type="button" data-editorial-from="${esc(t.de)}" data-editorial-to="${esc(t.a)}">${esc(t.pregunta)}</button><p><small>${esc(t.de)} → ${esc(t.a)} · ${esc(t.tipo)} · ${esc(t.voz)} · ${esc(t.estado)}</small></p><p>${esc(t.justificacion)}</p>${note?`<p class="nuc-note">${esc(note.movimiento)}: ${esc(note.nota)}</p>`:''}<details><summary>Destino y límite</summary><p>${esc(target.formulacion)}</p><p>${esc(target.limite)}</p></details></div>`).join('')}</section>`).join('')}
      ${c.groups.every(g=>!g.items.length)?'<p>No hay continuaciones registradas para este núcleo.</p>':''}
      ${c.horizons.length?`<section><h4>Horizontes abiertos · pendientes de elaboración</h4>${c.horizons.map(h=>`<p>${esc(h.pregunta)} <small>${esc(h.referencias.join('; '))}</small></p>`).join('')}<p class="nuc-note">Referencias para investigar; no son fuentes recuperadas ni consultas ejecutables.</p></section>`:''}</details>`).join('')}</details>`;
}
