import {registrarTeleios,proyectarTeleios} from './teleiosI0727.js';
// Edición de lectura de EN I.7 §27. Se aplica a la instantánea recién recibida,
// antes de construir los índices. La revisión de MariaDB sigue identificando la base.
const revision='3e94a2a6f73eca6b2772a3cd97e3b046b2c2db52a8d4713b4472e14abb2d02a8';
const original='c31d40397e27f9898ba6df220ef6f9ead8722a11b95c3bf46b17792f5ff4a333';
const revisado='aed308d1396fcf6ab75ae7c82d5ca82b8e4a9f3ed6dd669bc17d5c42166f0e93';
const antes='Porque una golondrina no hace verano, ni un solo día, y así tampoco hace bienaventurado y feliz un solo día ni poco tiempo.';
const proverbio='Pues una sola golondrina no hace primavera, ni tampoco un solo día.';
const fin='Del mismo modo, ni un solo día ni un breve tiempo hacen a nadie bienaventurado y feliz.';
const despues=proverbio+' '+fin;
const sub='1098a18-20', pasaje='subunidad:'+sub, faq='faq.bios.golondrina';
const titulo='Una sola golondrina no hace primavera';
const intro='La imagen de la golondrina ilustra la exigencia de una vida entera. Ni un solo día ni un breve tiempo hacen a nadie bienaventurado y feliz.';
const pregunta='¿Por qué la felicidad pide una vida entera? Una sola golondrina no hace primavera';
const nota='El griego dice «primavera» (ἔαρ). El refrán castellano dice «Una golondrina no hace verano».';
const lectura='Una golondrina o un solo día no bastan para hacer primavera. La repetición de «un solo día» enlaza la imagen con la felicidad. Tampoco un día o un breve lapso bastan para llamar a alguien bienaventurado y feliz.';
const ancla='μακάριον καὶ εὐδαίμονα';
const usos=[
 ['bienaventurado','makarion','μακάριον','Bienaventurado'],
 ['feliz','eudaimonia','εὐδαίμονα','Feliz']
].map(([id,c,forma,glosa])=>({
 id,concepto:'estatico:'+c,sentido:null,ancla:forma,expreso:true,evidencia:2,
 papel_local:'predicado',determinacion:glosa+' · «'+ancla+'». Un solo día o un breve tiempo no bastan. Queda abierta la relación entre ambos términos.'
}));
function exigir(ok){if(!ok)throw Error('EN I.7 §27 · La copia no coincide con la edición de referencia. Revisá las fuentes antes de combinar datos.');}
function unico(lista,test){const filas=lista.filter(test);exigir(filas.length===1);return filas[0];}
async function editarLectura(r){
 exigir(r.txt.split(antes).length===2 && r.txt.split(ancla).length===2);
 const txt=r.txt.replace(antes,despues);
 if(globalThis.crypto?.subtle){
  const digest=await globalThis.crypto.subtle.digest('SHA-256',new TextEncoder().encode(txt));
  exigir(Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')===revisado);
 }
 const t=r.tags,s=unico(t.unidades.flatMap(u=>u.subunidades),s=>s.id===sub);
 exigir(antes.endsWith(s.es_ancla.fin)&&s.titulo==='Una golondrina no hace verano');
 const f=unico(t.faqs,x=>x.id===faq),trad=unico(t.tradicion,x=>x.id==='golondrina');
 const p=unico(t.parrafos,x=>Number(x.parrafo)===27);
 const n=unico(p.notas,x=>x.voz==='traduccion'&&x.t.includes('ὀλίγος χρόνος'));
 n.t='οὐδ᾽ ὀλίγος χρόνος se traduce «ni un breve tiempo». '+nota;
 Object.assign(s,{titulo,intro,conceptos_clave:[...new Set([...s.conceptos_clave,'makarion','eudaimonia'])]});
 s.es_ancla.fin=fin;
 Object.assign(trad,{es:proverbio,lectura,nota});
 f.alias_editoriales=[...new Set([...(f.alias_editoriales||[]),f.pregunta,'Una golondrina no hace verano'])];
 f.pregunta=pregunta;
 registrarTeleios(r.estatico.raices);
 r.txt=txt;
}
function editarNucleo(c){
 const n=unico(c.nucleos,x=>x.id==='n04');
 exigir(n.evidencias.length===2&&n.evidencias[1].subunidad===sub&&n.manifestaciones.length===4);
 n.evidencias.push({obra:'EN',libro:1,unidad:'ergon',subunidad:sub,parrafo_local:27,gr_ancla:ancla});
 n.manifestaciones.push(...usos.map(m=>({...m})));
}
function editarArbol(m){
 const {D,P}=m.data,{X}=m.terms,ev='evidencia:n04:2',core='nucleo:n04';
 proyectarTeleios(X);
 exigir(D[pasaje].p===27&&P[27].esLength===D[pasaje].es[1]&&P[27].esLength===1205&&!X[ev]);
 P[27].esLength+=despues.length-antes.length;
 D[pasaje].es[1]=P[27].esLength;
 for(const d of [D[pasaje],X[pasaje]])Object.assign(d,{title:titulo,desc:intro+'\n\n'+nota});
 X[pasaje].alias=[X[pasaje].alias,'Una golondrina no hace verano ἔαρ χελιδὼν'].filter(Boolean).join(' ');
 Object.assign(D['faq:'+faq],{title:pregunta,desc:lectura+'\n\n'+nota});
 X[ev]={kind:'Evidencia',title:'EN I · '+sub,desc:ancla+'\n\nLibro I · §27',meta:'Textual',ref:sub,links:[{k:pasaje,v:'Pasaje documentado'}]};
 X[core].links.push({k:ev,v:'Evidencia'});
 for(const u of usos){
  const k='manifestacion:n04:'+u.id,base='concepto:'+u.concepto,c=X[base];
  exigir(!X[k]&&c&&!c.tags.some(t=>t.k===pasaje));
  X[k]={kind:'Manifestación',title:u.ancla,desc:u.determinacion,meta:'Bien humano',base,mode:0,ref:sub,
   links:[{k:ev,v:'Evidencia'},{k:core,v:'Núcleo'}]};
  X[core].links.push({k,v:'Manifestación'});
  X[ev].links.push({k,v:'Uso'});
  c.tags.unshift({k:pasaje,v:'Etiqueta de pasaje'});
  c.links.unshift({k,v:'Uso sin sentido asignado'});
  c.uses++;
 }
}
const dependencias=new Set(['/lab/proposiciones-ergon-piloto.json','/lab/articulaciones-ergon-piloto.json','/lab/ficha-ergon-comparativa.json']);
export async function edicionI0727(url,r){
 if(!r || (r.revision??r.revision_catalogo)!==revision)return r;
 let destino=r,campo='sha256_texto',editar;
 if(url==='/api/labo/lectura')editar=editarLectura;
 else if(url==='/lab/n1u1935e-nucleos-semanticos.json'){destino=r.texto;campo='sha256';editar=editarNucleo;}
 else if(url==='/lab/arboles-lectura.json'){campo='textHash';editar=editarArbol;}
 else if(!dependencias.has(url))return r;
 if(destino?.[campo]!==original)return r;
 if(editar)await editar(r);
 destino[campo]=revisado;
 r.edicion_lectura={id:'EN.I.7.27.r01',sha256_base:original};
 return r;
}

// Solo para las vistas de lectura que optan por esta edición. Los otros usos
// del Laboratorio, por ejemplo los paseos guardados, siguen usando la base.
import {fetchLabJSON as obtenerBase,loadLabCorpus as cargarBase} from './labCorpus.js';
import {parseBook} from '../reader/text.js';
export async function fetchLabJSON(url,signal,request){
 return edicionI0727(url,await obtenerBase(url,signal,request));
}
export async function loadLabCorpus(signal,request){
 const corpus=await cargarBase(signal,request);
 const lectura=await edicionI0727('/api/labo/lectura',corpus.lectura);
 if(lectura.edicion_lectura)corpus.book=parseBook(lectura.txt);
 return corpus;
}
