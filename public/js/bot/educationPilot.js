// Fallback acotado a una FAQ existente. Un trayecto de MariaDB tiene prioridad.
import { normalizeTrayecto, validateTrayecto } from '../content/trayecto.js';
import { EDUCATION_PILOT } from './educationPilotData.js';
const norm = s => String(s ?? '').normalize('NFC').trim().replace(/\s+/g, ' ');
export function educationPilot(S, faqId) {
  const faq = S?.repo?.faq(faqId);
  if (!faq || norm(faq.pregunta) !== norm(EDUCATION_PILOT.pregunta)) return null;
  const matches = S.repo.faqs().filter(f => norm(f.pregunta) === norm(EDUCATION_PILOT.pregunta));
  if (matches.length !== 1 || matches[0].id !== faqId) return null;
  const notas_laterales = structuredClone(EDUCATION_PILOT.notas_laterales);
  const context = { FAQ: { [faqId]: faq }, SUB: S.SUB || {}, manual: { notas_laterales } };
  const trayecto = normalizeTrayecto({ id: 'tr.piloto.educacion-ciudad.v1', faq: faqId,
    titulo: EDUCATION_PILOT.pregunta, estado: 'borrador', version: 1,
    origen: EDUCATION_PILOT.origen, pasos: EDUCATION_PILOT.pasos }, context);
  return { trayecto, ...validateTrayecto(trayecto, context), notas_laterales };
}
