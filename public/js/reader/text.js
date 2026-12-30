// La fuente conserva el texto y los párrafos originales. Las anclas se comparan
// sin diacríticos, puntuación ni marcas Bekker, conservando sus offsets originales.
export function normalizeWithOffsets(text) {
  let value = '';
  const offsets = [];
  const ignored = /\[\d+\]|\b\d{4}[ab]\b/g;
  const clean = text.replace(ignored, match => ' '.repeat(match.length));
  for (let i = 0; i < clean.length;) {
    const char = String.fromCodePoint(clean.codePointAt(i));
    const normalized = char.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/ς/g, 'σ');
    for (const letter of normalized) {
      if (/[\p{L}\p{N}]/u.test(letter)) { value += letter; offsets.push(i); }
    }
    i += char.length;
  }
  offsets.push(text.length);
  return { value, offsets };
}

export function parseBook(text, { id = 'I', title = 'El bien humano y la felicidad' } = {}) {
  const chapters = [];
  let chapter = null, paragraph = null, greek = false;
  const finish = () => {
    if (!paragraph) return;
    paragraph.es = paragraph.es.join('\n').trim();
    paragraph.gr = paragraph.gr.join('\n').trim();
    if (!paragraph.es || !paragraph.gr) throw new Error(`Párrafo ${paragraph.number}: falta una de las lenguas.`);
    chapter.paragraphs.push(paragraph);
    paragraph = null;
  };
  for (const raw of text.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const line = raw.trim();
    if (/^\d+$/.test(line)) {
      finish();
      chapter = { number: Number(line), book: id, paragraphs: [] };
      chapters.push(chapter);
    } else if (/^\{\s*"parrafo_nro"/.test(line)) {
      finish();
      if (!chapter) throw new Error('Párrafo sin capítulo.');
      const metadata = JSON.parse(line);
      paragraph = { number: metadata.parrafo_nro, chapter: chapter.number, book: id, es: [], gr: [] };
      greek = false;
    } else if (paragraph && line && !/^[─═]+$/.test(line)) {
      if (!greek && /^(?:\d{4}[ab]\s*)?(?:\[\d+\]\s*)?[\u0370-\u03ff\u1f00-\u1fff]/u.test(line)) greek = true;
      paragraph[greek ? 'gr' : 'es'].push(raw.trim());
    }
  }
  finish();
  if (!chapters.length) throw new Error('No se encontraron capítulos en el texto.');
  let page = id === "I" ? 1094 : null, column = "a", line = 1;
  const position = () => page == null ? null : page * 1000 + (column === 'b' ? 100 : 0) + line;
  for (const c of chapters) for (const p of c.paragraphs) {
    p.bekkerStart = position();
    for (const match of p.gr.matchAll(/(\d{4})([ab])|\[(\d+)\]/g)) {
      if (match[1]) { page = Number(match[1]); column = match[2]; line = 1; }
      else line = Number(match[3]);
    }
    p.bekkerEnd = position();
  }
  return { id, title, chapters };
}

function languageIndex(book, language) {
  const pieces = [];
  let text = '';
  for (const chapter of book.chapters) for (const paragraph of chapter.paragraphs) {
    const start = text.length;
    text += paragraph[language];
    pieces.push({ paragraph: paragraph.number, chapter: chapter.number, start, end: text.length });
    text += '\n';
  }
  return { text, pieces, ...normalizeWithOffsets(text) };
}

function findAnchor(index, anchor, chapterNumber = null) {
  if (!anchor?.inicio || !anchor?.fin) return null;
  const startNeedle = normalizeWithOffsets(anchor.inicio).value;
  const endNeedle = normalizeWithOffsets(anchor.fin).value;
  if (!startNeedle || !endNeedle) return null;
  let start = index.value.indexOf(startNeedle);
  while (start >= 0 && chapterNumber !== null && !index.pieces.some(p => p.chapter === chapterNumber && p.start <= index.offsets[start] && p.end > index.offsets[start])) {
    start = index.value.indexOf(startNeedle, start + 1);
  }
  if (start < 0) return null;
  const endStart = index.value.indexOf(endNeedle, start);
  if (endStart < 0) return null;
  const from = index.offsets[start];
  // El último carácter es seguido por posibles signos de puntuación, que quedan
  // fuera del mark sin alterar el texto fuente.
  const last = index.offsets[endStart + endNeedle.length - 1];
  const to = last + String.fromCodePoint(index.text.codePointAt(last)).length;
  const pieces = index.pieces.filter(p => p.start < to && p.end > from);
  if (!pieces.length || pieces.some(p => p.chapter !== pieces[0].chapter)) return null;
  return { chapter: pieces[0].chapter, ranges: pieces.map(p => ({
    paragraph: p.paragraph, start: Math.max(from, p.start) - p.start,
    end: Math.min(to, p.end) - p.start,
  })) };
}

export function buildLibrary(books, S) {
  const passages = {};
  const issues = [];
  const bookId = S.repo.libroTagueado();
  const book = books.find(b => b.id === bookId);
  if (book) {
    const indexes = { es: languageIndex(book, 'es'), gr: languageIndex(book, 'gr') };
    for (const sub of Object.values(S.SUB || {})) {
      const es = findAnchor(indexes.es, sub.es_ancla);
      const gr = findAnchor(indexes.gr, sub.gr_ancla, es?.chapter ?? null);
      const chapter = es?.chapter || gr?.chapter;
      if (!chapter) { issues.push({ id: sub.id, message: 'No se localizaron las anclas en el texto fuente.' }); continue; }
      if (es && gr && es.chapter !== gr.chapter) {
        issues.push({ id: sub.id, message: 'Las anclas de las dos lenguas apuntan a capítulos distintos.' }); continue;
      }
      if (!es || !gr) issues.push({ id: sub.id, message: `Sin ancla exacta en ${es ? 'griego' : 'castellano'}; se muestra el párrafo paralelo.` });
      passages[sub.id] = { id: sub.id, title: sub.titulo, bekker: sub.bekker,
        book: bookId, chapter, es: es?.ranges || [], gr: gr?.ranges || [] };
    }
  }
  return { books, passages, issues };
}

// Extrae el texto de un pasaje (o de un rango de pasajes) para una lengua dada.
// Los rangos de `passage[lang]` son offsets relativos al párrafo indicado.
export function passageText(book, passage, lang = 'es') {
  if (passage.book && passage.book !== book.id) return "";
  const chapter = book.chapters.find(c => c.number === passage.chapter);
  if (!chapter) return '';
  return (passage[lang] || []).map(range => {
    const paragraph = chapter.paragraphs.find(p => p.number === range.paragraph);
    return paragraph ? paragraph[lang].slice(range.start, range.end) : '';
  }).join('\n');
}

export function parseBekker(reference) {
  const matches = String(reference).replace(/[–—]/g, '-').match(/\d{4}[ab]\d+(?:-(?:\d{4})?[ab]?\d+)?/g) || [];
  return matches.map(text => {
    const m = /^(\d{4})([ab])(\d+)(?:-(?:(\d{4}))?([ab])?(\d+))?$/.exec(text);
    const position = (page, col, line) => Number(page) * 1000 + (col === 'b' ? 100 : 0) + Number(line);
    return { text, start: position(m[1], m[2], m[3]), end: position(m[4] || m[1], m[5] || m[2], m[6] || m[3]) };
  });
}

// Un párrafo pertenece al libro. La referencia estable y su revisión se guardan por separado.
const numeros = {I:1, II:2};
const positivo = n => Number.isSafeInteger(n) && n > 0;
const exigir = (ok,msg) => { if (!ok) throw Error(msg); };
const todos = book => book.chapters.flatMap(c => c.paragraphs);
export function direccion(id,n) {
  exigir(Object.hasOwn(numeros,id) && positivo(n),'Dirección de lectura inválida');
  return 'EN:'+numeros[id]+':p'+n;
}
export function mapaLectura(books) {
  const refs=new Map(), alias=new Map(), ids=new Set();
  for(const book of books){
    exigir(!ids.has(book.id)&&book.chapters.length,'Libro vacío o repetido');
    ids.add(book.id);
    let cap=0,num=0;
    for(const c of book.chapters){
      exigir(c.book===book.id&&positivo(c.number)&&c.number>cap&&c.paragraphs.length,'Capítulo vacío o fuera de orden');
      cap=c.number;
      for(const p of c.paragraphs){
        const ref=direccion(book.id,p.number);
        exigir(p.chapter===cap&&p.book===book.id&&p.number>num&&p.es?.trim()&&p.gr?.trim(),'Revisá '+ref);
        num=p.number;
        refs.set(ref,{ref,book,chapter:c,p});
        alias.set('parrafo:'+ref,ref);
        if(book.id==='I'){
          alias.set('parrafo:'+num,ref);
          alias.set('#/parrafo/'+num,ref);
        }
      }
    }
  }
  return {refs,get(k){return refs.get(alias.get(k)??k)}};
}
export function indiceLibro(book,revision,estado){
  const {refs}=mapaLectura([book]);
  const ps=todos(book);
  return {id:book.id,libro:numeros[book.id],titulo:book.title,estado,revision,
    capitulos:book.chapters.length,parrafos:refs.size,primero:ps[0].number,ultimo:ps.at(-1).number,
    inicioBekker:ps[0].bekkerStart,ultimaMarca:ps.at(-1).bekkerEnd};
}

// El II se publica por párrafos contiguos con límites explícitos. No se infieren a partir del I.
export function edicionII(doc){
  exigir(doc?.obra==='EN'&&doc.libro===2&&doc.estado==='publicado'&&Array.isArray(doc.parrafos)&&doc.parrafos.length,'Edición II incompleta');
  const chapters=[];
  const pos=s=>{
    exigir(typeof s==='string'&&/^\d{4}[ab][1-9]\d?$/.test(s),'Marca Bekker inválida');
    return parseBekker(s)[0].start;
  };
  let fin=0;
  for(const [i,v] of doc.parrafos.entries()){
    const {numero,capitulo,es,gr}=v;
    const inicio=pos(v.inicio),hasta=pos(v.fin);
    exigir(numero===i+1&&positivo(capitulo)&&(capitulo===chapters.length+1||capitulo===chapters.length)&&
      typeof es==='string'&&es.trim()&&typeof gr==='string'&&gr.trim()&&/\p{Script=Greek}/u.test(gr)&&
      inicio>=fin&&hasta>=inicio,'Revisá el párrafo '+(i+1)+' del II');
    if(capitulo>chapters.length)chapters.push({book:'II',number:capitulo,paragraphs:[]});
    chapters.at(-1).paragraphs.push({book:'II',chapter:capitulo,number:numero,es,gr,bekkerStart:inicio,bekkerEnd:hasta});
    fin=hasta;
  }
  return {id:'II',title:typeof doc.titulo==='string'&&doc.titulo.trim()||'Edición en curso',chapters};
}

function entero(book,ps,id,title,approximate=false){
  const ranges=lang=>ps.map(p=>({paragraph:p.number,start:0,end:p[lang].length}));
  return {id,title,book:book.id,chapter:ps[0].chapter,approximate,es:ranges('es'),gr:ranges('gr')};
}
export function resolveCitation(library,reference){
  if(!library)return null;
  const structured=reference&&typeof reference==='object'&&!Array.isArray(reference);
  if(structured&&reference.obra!=='EN')return null;
  const ref=structured?reference.ref:reference;
  const named=typeof ref==='string'&&ref.match(/^\s*EN\s+([IVX]+)\b/i);
  const books=library.books.filter(b=>(!named||named[1].toUpperCase()===b.id)&&
    (!structured||((reference.libro==null||numeros[b.id]===reference.libro)&&
    (reference.revision==null||b.revision===reference.revision))));

  if(!books.length)return null;
  const row=typeof ref==='string'&&/^(?:EN:|parrafo:|#\/parrafo\/)/.test(ref)?(library.mapa??mapaLectura(library.books)).get(ref):null;
  if(row)return books.includes(row.book)?entero(row.book,[row.p],row.ref,'§'+row.p.number):null;
  if(typeof ref==='string'&&/^(?:EN:|parrafo:|#\/parrafo\/)/.test(ref))return null;
  const exact=Object.hasOwn(library.passages,ref)?library.passages[ref]:null;
  const target=parseBekker(Array.isArray(ref)?ref.join('–'):ref)[0];
  if(!target)return exact&&books.some(b=>b.id===exact.book)?exact:null;
  if(target.start>target.end)return null;
  const candidates=[];
  for(const b of books){
    const own=Object.values(library.passages).filter(p=>p.book===b.id);
    const spans=own.map(p=>({p,r:parseBekker(p.id)[0]})).filter(x=>x.r);
    const ps=todos(b).filter(p=>p.bekkerStart!=null&&p.bekkerEnd!=null);
    const starts=[...spans.map(x=>x.r.start),...ps.map(p=>p.bekkerStart)];
    const ends=[...spans.map(x=>x.r.end),...ps.map(p=>p.bekkerEnd)];
    if(target.start<Math.min(...starts)||target.end>Math.max(...ends))continue;
    const hit=own.find(p=>p===exact)||spans.find(({r})=>r.start===target.start&&r.end===target.end)?.p;
    if(hit){candidates.push(hit);continue}
    const overlaps=spans.filter(({r})=>r.start<target.end&&r.end>target.start).sort((a,b)=>a.r.start-b.r.start).map(x=>x.p);
    if(overlaps.length){
      const first=overlaps[0],same=overlaps.filter(p=>p.chapter===first.chapter);
      candidates.push({...first,es:same.flatMap(p=>p.es),gr:same.flatMap(p=>p.gr)});
      continue;
    }
    const selected=ps.filter(p=>p.bekkerStart<=target.end&&p.bekkerEnd>=target.start);
    if(!selected.length)continue;
    if(b.id!=='I'&&(selected[0].bekkerStart>target.start||selected.at(-1).bekkerEnd<target.end))continue;
    const same=selected.filter(p=>p.chapter===selected[0].chapter);
    if(b.id!=='I'&&same.length!==selected.length)continue;
    candidates.push(entero(b,same,target.text,'Pasaje sin subdivisión tagueada',true));
  }
  return candidates.length===1?candidates[0]:null;
}

async function leer(url,revision,request){
  const r=await request(url,{cache:'no-store'});
  exigir(r.ok,'No se pudo abrir el texto ('+r.status+').');
  const bytesRaw=new Uint8Array(await r.arrayBuffer());
  const body=new TextDecoder('utf-8',{ignoreBOM:true,fatal:true}).decode(bytesRaw);
  exigir(revision&&revision===r.headers.get('X-Texto-SHA256'),'La revisión cambió. Volvé a cargar la biblioteca.');
  if(globalThis.crypto?.subtle){
    const bytes=await crypto.subtle.digest('SHA-256',bytesRaw);
    exigir(Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('')===revision,'La huella del texto no coincide.');
  }
  return body;
}
export async function loadLibrary(S,request=globalThis.fetch){
  const r=await request('/api/biblioteca',{cache:'no-store'});
  exigir(r.ok,'No se pudo abrir el índice ('+r.status+').');
  const {obra,libros}=await r.json();
  exigir(obra==='EN'&&Array.isArray(libros)&&new Set(libros.map(b=>b.libro)).size===libros.length,'Índice inválido');
  const uno=libros.find(b=>b.libro===1),dos=libros.find(b=>b.libro===2);
  exigir(uno?.id==='I'&&S.repo.libroTagueado()==='I','No se pudo identificar la edición del I.');
  const raw=await leer('/api/texto/EN_libro1_v8.txt',uno.revision,request);
  const I={...parseBook(raw),revision:uno.revision};
  exigir(todos(I).length===uno.parrafos&&I.chapters.length===uno.capitulos,'El índice y el Libro I no coinciden.');
  const lib=buildLibrary([I],S);
  lib.indice=libros;
  if(dos?.estado==='parcial'){
    try{
      const data=await leer('/api/biblioteca/EN/2?revision='+encodeURIComponent(dos.revision),dos.revision,request);
      const II={...JSON.parse(data),revision:dos.revision};
      exigir(II.id==='II'&&mapaLectura([II]).refs.size===dos.parrafos,'Cobertura del II incoherente.');
      lib.books.push(II);
    }catch(e){lib.avisoII=e.message}
  }else if(dos?.estado==='error')lib.avisoII='No se pudo validar la edición del II.';
  lib.mapa=mapaLectura(lib.books);
  return lib;
}
