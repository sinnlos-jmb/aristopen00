import {sha,exige} from '../m22b/evidencias.mjs';
import {TEXTO} from './firmas.mjs';
export const casos=[
  {id:'1101a6-8',cap:10,p:40,es:'Y si esto es así, jamás será desgraciado',gr:'εἰ δ᾽ οὕτως, ἄθλιος μὲν οὐδέποτε',anterior:'εἰ δ᾽ οὕτως'},
  {id:'1101a19-21',cap:10,p:41,es:'Y si esto es así, llamaremos bienaventurados',gr:'εἰ δ᾽ οὕτω, μακαρίους ἐροῦμεν',anterior:'εἰ δ᾽ οὕτω'},
  {id:'1102a18-23',cap:13,p:47,es:'Y si esto es así, es evidente que el político',gr:'εἰ δὲ ταῦθ᾽ οὕτως',anterior:'εἰ δὲ ταῦθ᾽ οὕτως'}
];
const buscar=tags=>Object.fromEntries(tags.unidades.flatMap(u=>u.subunidades.map(t=>[t.id,t])));
export function lector(lectura,mod){
  const {txt,tags}=lectura;
  exige(sha(txt)===TEXTO,'El texto bilingüe no corresponde a la revisión de referencia');
  const book=mod.parseBook(txt);
  const SUB=buscar(tags);
  const lib=mod.buildLibrary([book],{repo:{libroTagueado:()=>book.id},SUB});
  return {book,SUB,lib};
}
export function validarLectura(lectura,mod){
  const {lib,book,SUB}=lector(lectura,mod);
  const ps=book.chapters.flatMap(c=>c.paragraphs);
  const norm=t=>mod.normalizeWithOffsets(t).value;
  const fichas=Object.values(lib.passages);
  exige(Object.keys(SUB).length===175&&fichas.length===175&&lib.issues.length===0,'Se esperaba resolver las 175 subunidades');
  for(const t of fichas){
    for(const l of ['es','gr'])exige(t[l].length&&t[l].every(r=>r.end>r.start),'Rango vacío en '+t.id);
  }
  for(const x of casos){
    const t=lib.passages[x.id];
    for(const l of ['es','gr']){
      const a=SUB[x.id][l+'_ancla'], inicio=norm(a.inicio);
      exige(a.inicio===x[l]&&ps.reduce((n,p)=>n+norm(p[l]).split(inicio).length-1,0)===1,'Inicio ambiguo '+x.id+' '+l);
      exige(t.chapter===x.cap&&t[l].length===1&&t[l][0].paragraph===x.p,'Párrafo incorrecto '+x.id);
      const v=norm(mod.passageText(book,t,l));
      exige(v.startsWith(inicio)&&v.endsWith(norm(a.fin)),'Extremos incorrectos en '+x.id+' '+l);
    }
  }
  return {lib,book};
}
