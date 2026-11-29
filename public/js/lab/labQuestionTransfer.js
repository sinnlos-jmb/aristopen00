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
  if (pending?.target !== target) return null;
  const {question} = pending; pending = null; return question;
}
export function transferLabQuestion(target, question) {
  queueLabQuestion(target, question);
  globalThis.location.hash = '#/lab/' + target;
}
