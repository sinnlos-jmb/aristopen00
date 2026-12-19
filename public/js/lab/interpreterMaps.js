// Lector compartido del banco de bots y el Playground. Solo literales de datos.
export const specs=[
 ['berti-1','grafo-berti-1','berti-il-bene','Enrico Berti','Il bene · mapa general'],
 ['berti-2','grafo-berti-2','berti-il-bene','Enrico Berti','Il bene · propuestas superadoras'],
 ...[['teleologia','Teleology of Nature in Aristotle'],['empedocles','Aristotle on Empedocles'],['cognicion','Cognition a Way of Being'],['sabiduria','Aristotle’s Notion of Wisdom'],['alma','Aristotle’s Definition of Soul']].map(([id,title],i)=>[`owens-${i+1}`,`grafo-owens-${i+1}`,`owens-${id}`,'Joseph Owens',title])
];
const id=s=>typeof s==='string'&&/^[\w.:-]{1,160}$/.test(s);
const str=s=>typeof s==='string';
const own=(o,k)=>Object.hasOwn(o,k);
// Gramática de literales JS: objetos, arrays, strings, números y comentarios.
// No funciones, expresiones, interpolación, getters, asignaciones ni eval.
export function readGraphLiteral(raw,name){
 const m=new RegExp('^const '+name+' = ', 'm').exec(raw);
 if(!m||raw.length>250000)throw Error('Declaración ausente o archivo demasiado grande');
 let i=m.index+m[0].length, count=0;
 const bad=()=>{throw Error('Literal de grafo no admitido en '+name+' @'+i);};
 const skip=()=>{while(i<raw.length){const r=/^(?:\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/)/.exec(raw.slice(i));if(!r)break;i+=r[0].length;}};
 function quoted(){const q=raw[i++];let out='';while(i<raw.length){const c=raw[i++];if(c===q)return out;if(c==='\n'||c==='\r')bad();if(c!=='\\'){out+=c;continue;}const e=raw[i++];if(e==='u'||e==='x'){const len=e==='u'?4:2,s=raw.slice(i,i+len);if(s.length!==len||!/^[0-9a-f]+$/i.test(s))bad();out+=String.fromCharCode(parseInt(s,16));i+=len;}else{const esc={n:'\n',r:'\r',t:'\t',b:'\b',f:'\f',v:'\v','\\':'\\','/':'/','"':'"',"'":"'"};if(!own(esc,e))bad();out+=esc[e];}}bad();}
 function value(depth=0){skip();if(depth>12||++count>30000)bad();const c=raw[i];if(c==='"'||c==="'")return quoted();if(c==='['||c==='{'){i++;const arr=c==='[',end=arr?']':'}',o=arr?[]:Object.create(null);skip();while(raw[i]!==end){if(arr)o.push(value(depth+1));else{skip();let k;if(raw[i]==='"'||raw[i]==="'")k=quoted();else{const t=/^[A-Za-z_$][\w$]*/.exec(raw.slice(i));if(!t)bad();k=t[0];i+=k.length;}if(['__proto__','prototype','constructor'].includes(k)||own(o,k))bad();skip();if(raw[i++]!==':')bad();o[k]=value(depth+1);}skip();if(raw[i]===end)break;if(raw[i++]!==',')bad();skip();}i++;return o;}
 const n=/^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(raw.slice(i));if(n){i+=n[0].length;return Number(n[0]);}for(const [word,v] of [['true',true],['false',false],['null',null]])if(raw.startsWith(word,i)){i+=word.length;return v;}bad();}
 const out=value();skip();if(!Array.isArray(out)||raw[i]!==';')bad();return out;
}
const clipped=(s,n=1800)=>str(s)?s.slice(0,n):'';
export function buildInterpreterGraph(spec,raw,corpus){
 const [graph,file,corpusId,author,title]=spec;
 const ns=readGraphLiteral(raw,'NODES'),es=readGraphLiteral(raw,'EDGES');
 if(!ns.length||ns.length>200||es.length>500)throw Error('Tamaño de mapa inválido');
 const nodes=new Map(),edges=new Map(),paragraphs=new Map();
 for(const n of ns){if(!id(n.id)||!str(n.label)||nodes.has(n.id))throw Error('Nodo inválido');nodes.set(n.id,n);}
 for(const e of es){if(!id(e.id)||edges.has(e.id)||!nodes.has(e.source)||!nodes.has(e.target))throw Error('Arista inválida');edges.set(e.id,e);}
 const owens=graph.startsWith('owens-');
 if(owens){if(corpus.id!==corpusId||!Array.isArray(corpus.secciones))throw Error('Corpus incompatible');for(const s of corpus.secciones)for(const p of s.pars){if(!Number.isSafeInteger(p.n)||p.n<1||!str(p.text)||paragraphs.has(String(p.n)))throw Error('Párrafo ambiguo');paragraphs.set(String(p.n),{text:p.text,section:s.n,reference:`§${p.n}`});}}
 else{for(const [section,s] of Object.entries(corpus))for(const p of s.paras){if(!id(p.id)||!str(p.text)||paragraphs.has(p.id))throw Error('Párrafo ambiguo');paragraphs.set(p.id,{text:p.text,section,reference:p.id});}}
 return {graph,file,corpusId,author,title,owens,nodes,edges,paragraphs};
}
export function parIds(g,n){if(!g.owens||!str(n.par))return [];const out=new Set();for(const r of n.par.split(',')){const m=/^\s*(\d+)(?:-(\d+))?\s*$/.exec(r);if(!m)continue;const a=+m[1],b=+(m[2]||m[1]);if(b<a||b-a>150)continue;for(let k=a;k<=b;k++)if(g.paragraphs.has(String(k)))out.add(String(k));}return [...out];}
export function nodeCard(g,n){const ref=clipped(n.ref),desc=clipped(n.desc);return {id:n.id,label:n.label,greek:n.gr||'',reference:ref,voice:/lectura propia/i.test(ref)||n.type==='originary'?'lectura_propia':'sintesis_editorial_del_mapa',ficha:desc,...(n.propia?{lectura_propia:clipped(n.propia)}:{}),...(n.berti?{contacto_con_berti:clipped(n.berti)}:{}),paragraphIds:parIds(g,n),url:`/grafos/textos/${g.file}.html#${encodeURIComponent(n.id)}`};}
export function edgeCard(e){return {id:e.id,source:e.source,target:e.target,label:e.label||e.title||e.rel||'',relation:e.rel||'',reference:e.ref||'',voice:/lectura propia|capa propia/i.test(`${e.ref} ${e.rel} ${e.desc}`)?'lectura_propia':'sintesis_editorial_del_mapa',ficha:clipped(e.desc)};}
