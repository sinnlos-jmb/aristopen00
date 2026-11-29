// Borrador explícito, de una sola entrega, en memoria de la SPA.
// No conserva respuestas, fuentes, hipótesis ni historial; no inicia consultas.
const limits = Object.freeze({'consultas':1500,'consultas-semanticas':1000});
let pending = null;
export function queueLabQuestion(target, text) {
  if (!Object.hasOwn(limits,target)) throw Error('Destino de investigación inválido.');
  const question = typeof text === 'string' ? text.trim() : '';
  if (!question) throw Error('Escribí una pregunta primero.');
  if (question.length > limits[target]) throw Error(`La pregunta supera los ${limits[target]} caracteres admitidos por el destino. Acortala antes de trasladarla.`);
  pending = {target, question};
}
export function takeLabQuestion(target) {
  if (pending?.target !== target || pending.focus) return null;
  const {question} = pending; pending = null; return question;
}
export function transferLabQuestion(target, question) {
  queueLabQuestion(target, question);
  globalThis.location.hash = '#/lab/' + target;
}

// El traslado semántico utiliza el mismo buzón efímero de una sola entrega.
// Solo identidad y pregunta editable, nunca fuentes, respuestas ni afirmaciones.
export function queueSemanticFocus(target, focus) {
  if(!['nucleos','consultas-semanticas'].includes(target))throw Error('Destino semántico inválido.');
  const {id,revision,textHash,question=''}=focus||{};
  if(typeof id!=='string'||!/^n\d{2,8}$/.test(id)||typeof revision!=='string'||!revision||revision.length>128||typeof textHash!=='string'||! /^[a-f0-9]{64}$/.test(textHash)||typeof question!=='string'||question.length>1000)throw Error('Contexto semántico de traslado inválido.');
  pending={target,focus:{id,revision,textHash,question:question.trim()}};
}
export function takeSemanticFocus(target) {
  if(pending?.target!==target||!pending.focus)return null;
  const {focus}=pending;pending=null;return focus;
}
export function transferSemanticFocus(target,focus) {
  queueSemanticFocus(target,focus);globalThis.location.hash='#/lab/'+target;
}
