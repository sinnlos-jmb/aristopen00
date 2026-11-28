// Ágora · diagnóstico de identidad textual. Node 18+, solo lectura.
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
const sha = v => createHash('sha256').update(v).digest('hex');
const historical = '2835eb0936dc6228fda7696610bdb9f09e3f20317ea30844a710f4041728186d';
const canonical = s => s.replace(/^\uFEFF/, '').replace(/\r\n|\r/g, '\n');
function variants(raw) {
  const lf = canonical(raw);
  const map = new Map();
  for (const [ending, body] of [['final intacto',lf],['sin salto final',lf.replace(/\n+$/,'')],['un salto final',lf.replace(/\n+$/,'')+'\n']]) {
    for (const [newline, value] of [['LF',body],['CRLF',body.replace(/\n/g,'\r\n')],['CR',body.replace(/\n/g,'\r')]]) {
      for (const bom of [false,true]) {
        const text = (bom?'\uFEFF':'')+value;
        const key = sha(text);
        const label = `${newline}, ${bom?'con':'sin'} BOM, ${ending}`;
        if (!map.has(key)) map.set(key, {hash:key,labels:[]});
        map.get(key).labels.push(label);
      }
    }
  }
  return [...map.values()];
}
async function main() {
  const base = new URL(process.argv[2] || 'http://localhost:3000');
  if (!['http:','https:'].includes(base.protocol)) throw Error('Indicá una URL HTTP(S) de tu instalación.');
  async function get(path) {
    const response = await fetch(new URL(path,base), {cache:'no-store',signal:AbortSignal.timeout(15000)});
    if (!response.ok) throw Error(`${path}: HTTP ${response.status}`);
    return response.json();
  }
  const [lectura,pilot] = await Promise.all([get('/api/labo/lectura'),get('/lab/n1u1935e-nucleos-semanticos.json')]);
  const raw = lectura.txt;
  if (typeof raw !== 'string' || !raw.trim()) throw Error('La API no devolvió el texto bilingüe.');
  const expected = pilot?.texto?.sha256;
  if (!/^[0-9a-f]{64}$/.test(expected || '')) throw Error('El catálogo no contiene un hash válido.');
  const current = sha(raw);
  const crlf = (raw.match(/\r\n/g)||[]).length;
  const lf = (raw.match(/\n/g)||[]).length-crlf;
  const cr = (raw.match(/\r/g)||[]).length-crlf;
  console.log('Ágora · diagnóstico de solo lectura');
  console.log('Revisión activa:',lectura.revision);
  console.log('Revisión histórica:',pilot.revision_catalogo);
  console.log('SHA-256 activo (calculado):',current);
  console.log('SHA-256 anunciado por API:',lectura.sha256_texto || '(ausente)');
  console.log('SHA-256 esperado:',expected);
  console.log('Catálogo histórico conocido:',expected===historical?'sí':'no');
  console.log('Bytes UTF-8:',Buffer.byteLength(raw,'utf8'));
  console.log('BOM inicial:',raw.startsWith('\uFEFF')?'sí':'no');
  console.log(`Saltos de línea: LF=${lf}; CRLF=${crlf}; CR=${cr}`);
  console.log('Hash normalizado (LF, sin BOM):',sha(canonical(raw)));
  if (lectura.sha256_texto && lectura.sha256_texto!==current) {
    console.log('RESULTADO: INCONSISTENCIA_API. El hash anunciado no corresponde al texto devuelto.');
    process.exitCode=2; return;
  }
  const vs=variants(raw);
  const match=vs.find(v=>v.hash===expected);
  console.log('Variantes distintas comprobadas:',vs.length);
  if (current===expected) console.log('RESULTADO: COINCIDENCIA_EXACTA.');
  else if (match) console.log('RESULTADO: COINCIDENCIA_FORMATO. Variante(s):',match.labels.join(' / '));
  else console.log('RESULTADO: SIN_COINCIDENCIA_FORMATO. Hace falta comparar con el texto histórico; no se ha probado una diferencia filológica.');
  if(process.argv[3]) {
    const reference=await readFile(process.argv[3]);
    const referenceHash=sha(reference);
    console.log('SHA-256 archivo de referencia:',referenceHash);
    if(referenceHash!==expected) console.log('Archivo de referencia NO autentificado por el hash esperado.');
    else {
      const decoded=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(reference);
      const a=canonical(raw),b=canonical(decoded);
      console.log('Comparación tras LF y BOM:',a===b?'idéntico':'distinto');
      if(a!==b){let i=0;while(i<Math.min(a.length,b.length)&&a[i]===b[i])i++;console.log('Primera diferencia (posición UTF-16, base 0):',i,'; línea:',a.slice(0,i).split('\n').length);}
    }
  }
  console.log('No se modificó ningún dato. No se llamó a OpenRouter.');
}
main().catch(e=>{console.error('No se pudo completar el diagnóstico:',e.message);process.exitCode=1;});
