// N1-U.20.3a: una sola instantánea por apertura. No caché global ni fallback.
import { parseBook } from '../reader/text.js';
export async function fetchLabJSON(url, signal, request = globalThis.fetch) {
  const response = await request(url, {cache:'no-store', signal});
  if (!response.ok) throw Error(`${url}: HTTP ${response.status}`);
  return response.json();
}
export async function loadLabCorpus(signal, request = globalThis.fetch) {
  const lectura = await fetchLabJSON('/api/labo/lectura', signal, request);
  if (typeof lectura?.revision !== 'string' || !lectura.revision.trim()) throw Error('La API de lectura no devolvió una revisión activa.');
  if (typeof lectura.txt !== 'string' || !lectura.txt.trim()) throw Error('La API de lectura no devolvió el texto bilingüe.');
  const book = parseBook(lectura.txt);
  const ids = book.chapters.flatMap(c => c.paragraphs.map(p => p.number));
  if (!ids.length || ids.some(id => !Number.isInteger(id) || id < 1) || new Set(ids).size !== ids.length) throw Error('Identidad de párrafo inválida o ambigua en el Libro I.');
  return {lectura, book};
}
