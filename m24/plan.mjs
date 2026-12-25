// M2.4 · Solo las decisiones editoriales del cierre. Sin material nuevo del II.
import {sha,exige as ok} from '../m22a/anclas.mjs';
import {proyectar as documentar} from '../m22c/evidencias.repository.mjs';
import {proyectar as manifestar} from '../m23b/manifestaciones.repository.mjs';
import {lector} from '../m23f/plan.mjs';
import {validarLectura as anterior,docs as previos} from '../m23s/plan.mjs';

export const PRE='bd7267a73fb50cc07736fc5a7da1e8c8309f3e1979d746176741a12abfb37537';
export const docs=[...previos,'tags.tradicion','tags.decisiones'];
export const limite='1098a12-16',mitad='1098b7-8';
export const ed={
 decision:'M2.4 · Cierre del Libro I. Queda resuelta la revisión de n01 pendiente en D52. Conservamos las dos relaciones de fin en contexto en §1. Dejamos abierto el sentido de ἐνέργεια en n01 y n04. En §§1–2 la etiqueta de actividad remite al concepto. Las remisiones de §§16, 18, 31 y 33 conservan sus contextos. Se mantiene abierta la pregunta por la formación de las disposiciones y su ejercicio.',
 regla:'Quien ya es justo puede ejercer la justicia que posee. Pero ¿qué hacía mientras llegaba a ser justo? Al principio, un niño puede devolver lo ajeno porque alguien se lo indica. Más adelante puede decidir devolverlo porque reconoce que es justo. Queda por investigar qué cambia en su deseo, en su juicio y en su manera de decidir al formarse la disposición. Véanse §§32 y 52 y EN II.1, 1103a26–b2.',
 criterio:'En §1, βελτίω πέφυκε se traduce «son por naturaleza mejores». En §2 se conserva «preferibles» en la comparación entre fines. En §23, «merece ser elegido» recoge el valor de αἱρετόν.',
 ubicacion:'cf. Platón, Leyes VI, 753e–754a',
 proverbio:'El proverbio dice que el comienzo es la mitad de la obra. En Leyes VI, 753e–754a, el Ateniense lo recuerda y añade que un buen comienzo vale más de la mitad. En EN I.7, el principio aclara lo que investigamos. Queda abierta la relación entre ambos pasajes. En Trabajos y días 40, Hesíodo compara la mitad con el todo.',
 lectura:'El paralelo con el comienzo de una obra permite preguntar por los dos valores de ἀρχή, comienzo y principio. ¿En qué medida lo que se hace al comenzar condiciona lo que viene después?',
 referencia:'El comienzo y el principio. Véase el paralelo de Leyes VI, 753e–754a, en la ficha de tradición «El principio parece ser más de la mitad del todo».',
 inciso:['otra cosa — pues así se seguiría','otra cosa —pues así se seguiría'],
 cierre:['vacío y vano, es evidente','vacío y vano—, es evidente'],
 atribucion:['del todo (Hes.), y que por él','del todo y que por él']
};
const par=(x,i)=>x.tags.parrafos.find(t=>t.parrafo===i);
const nuc=(x,id)=>x.catalogo.nucleos.find(n=>n.id===id);
const una=(xs,pr,m)=>{const a=xs.filter(pr);ok(a.length===1,m+' · '+a.length);return a[0]};
const cambia=(s,[a,b])=>{ok(s.split(a).length===2,'Revisar fragmento «'+a+'»');return s.replace(a,()=>b)};
const edita=(s,n)=>n===3?cambia(cambia(s,ed.inciso),ed.cierre):n===29?cambia(s,ed.atribucion):s;
const texto=t=>t.replace(/\b\d{4}[ab]\b|\[\d+\]/g,'').match(/\p{L}/gu)?.join('')||'';
const frases=l=>l.book.chapters.flatMap(c=>c.paragraphs);
export function cobertura(l){
 const ps=frases(l),rs=Object.entries(l.lib.passages);
 ok(l.book.chapters.length===13&&ps.length===52&&ps.every((p,i)=>p.number===i+1)&&rs.length===175,'Dimensiones del Libro I');
 for(const p of ps)for(const lang of ['es','gr']){
  let pos=0;
  const rangos=rs.flatMap(([id,r])=>r[lang].filter(t=>t.paragraph===p.number).map(t=>({...t,id}))).sort((a,b)=>a.start-b.start);
  for(const r of [...rangos,{start:p[lang].length,id:'fin'}]){
   const hueco=p[lang].slice(pos,r.start);
   ok(r.start>=pos&&!texto(hueco),'Recortes §'+p.number+' '+lang+' antes de '+r.id+' · '+(pos>r.start?'solapamiento':hueco.slice(0,65)));
   pos=r.end;
  }
 }
}
export function comprobarFAQ(x){
 const pregunta='qué muestran el continente y el incontinente sobre la virtud?';
 const filas=x.textRaw.split(/\r?\n/).filter(s=>s.includes(pregunta)&&s.includes('parrafo_nro')).map(t=>JSON.parse(t.trim()));
 ok(filas.length===2&&filas.every((t,i)=>t.parrafo_nro===50+i&&t.tags.filter(q=>q.rol==='faq'&&q.pregunta===pregunta).length===1),'Revisar la pregunta compartida de §§50–51');
 const entradas=x.tags.faqs.filter(t=>t.pregunta?.toLowerCase().replace(/^¿/,'')===pregunta);
 ok(entradas.length<=1,'FAQ duplicada en catálogo');
 return entradas[0]?.id||'dos referencias de cabecera, sin duplicar la FAQ en el catálogo';
}
export function validarLectura(x,mod){
 const l=anterior(x,mod),cat=x.m1.catalogo,ns=cat.nucleos;
 cobertura(l);comprobarFAQ(x);
 const norm=s=>mod.normalizeWithOffsets(s).value;
 const unica=(s,t)=>norm(t)&&norm(s).split(norm(t)).length===2;
 const ms=ns.flatMap(n=>n.manifestaciones),es=ns.flatMap(n=>n.evidencias);
 ok(ns.length===17&&ms.length===77&&ms.filter(m=>m.sentido!=null).length===48&&ms.filter(m=>m.expreso).length===71,'Revisar manifestaciones de M2.4');
 ok(es.length===87&&ns.flatMap(n=>n.relaciones).length===38,'Revisar vínculos o relaciones');
 for(const n of ns){
  for(const e of n.evidencias)ok(unica(l.texto(e.subunidad,'gr'),e.gr_ancla),'Cita '+n.id+' · '+e.subunidad);
  for(const m of n.manifestaciones)ok(unica(n.evidencias[m.evidencia].gr_ancla,m.ancla),'Ancla '+n.id+' · '+m.id);
 }
 for(const id of ['n01','n04'])ok(nuc(x.m1,id).manifestaciones.find(m=>m.id==='actividad').sentido===null,'Uso abierto '+id);
 for(const id of ['actividad','obra'])ok(nuc(x.m1,'n01').relaciones.some(r=>r.de===id&&r.a==='fin'&&r.rel==='es_fin_en_contexto'),'Relación de fin en n01');
 ok(cat.horizontes_abiertos.length===86&&cat.horizontes_abiertos.every(h=>h.estado==='pendiente'),'Red de interrogantes');
 ok(l.texto('1094a18-22','es').includes(ed.cierre[1])&&l.texto(mitad,'es').includes(ed.atribucion[1]),'Cierre en §§3 y 29');
 ok(norm(l.texto(limite,'gr')).includes(norm('εἰ δ᾽ οὕτως, [ἀνθρώπου')),'Primera condición de §27');
 ok((frases(l)[26].gr.normalize('NFC').match(/ἔργον/gu)||[]).length===4,'Cuatro menciones en §27');
 ok(x.tags.tradicion.find(t=>t.id==='principio_mitad').nota===ed.proverbio&&x.tags.tradicion.some(t=>t.id==='hesiodo_trabajos'),'Tradición de §§9 y 29');
 return l;
}
export function proyectar(base,bruto,ev,usos,mod){
 const [x,raw,ma]=structuredClone([base,bruto,usos]),antes=lector(base,mod),l=lector(x,mod);
 ok(ev.evidencias.length===86&&ev.vinculos.length===87&&ev.vinculos.some(a=>a.nucleo_id==='n04'&&ev.vinculos.some(b=>b.nucleo_id==='n10'&&a.evidencia_id===b.evidencia_id)&&ev.evidencias.some(e=>e.id===a.evidencia_id&&e.subunidad_id==='1099b25-27')),'Evidencia compartida §36');
 const m=una(ma.manifestaciones,v=>v.nucleo_id==='n01'&&v.clave_local==='actividad','Uso de n01');
 ok(m.sentido_clave==='fin'&&m.concepto_id==='energeia_actividad','Sentido de partida');
 m.sentido_clave=null;
 // §§16 y 18 son paralelos implícitos. §§31 y 33 se conservan para su propio contexto.
 for(const i of [1,2]){
  const c=una(par(x,i).conceptos,t=>t.c==='energeia_actividad','Actividad en §'+i);
  ok(c.s==='fin','Sentido de partida en §'+i);delete c.s;
 }
 const ids=x.tags.decisiones.map(d=>d.id);
 ok(ids.includes('D52')&&!ids.includes('D53'),'Revisar el registro de decisiones de cierre');
 x.tags.decisiones.push({id:'D53',estado:'acordado',texto:ed.decision});
 const notas=par(x,1).notas,regla=una(notas,n=>n.voz==='nuestra'&&/primero la areté/.test(n.t),'Nota de ejercicio en §1');
 regla.t=ed.regla;
 una(notas,n=>n.t.includes('βελτίω πέφυκε')&&n.t.includes('preferible'),'Nota de §1').t=ed.criterio;
 const a='nota:parrafo:1:'+notas.indexOf(regla),de='horizonte:h_obrar_virtuoso';
 ok(raw.catalogo.horizontes_abiertos.some(h=>'horizonte:'+h.id===de)&&!raw.red.aristas.some(r=>r.a===a&&r.de===de),'Enlace de la nota de formación');
 raw.red.aristas.push({de,a,rel:'REMITE_A',props:{voz:'nuestra',rol:'Nota de lectura'}});
 const n=nuc(raw,'n15');n.formulacion=cambia(n.formulacion,['alcanzarlo y conservarlo','alcanzarlo y preservarlo']);
 x.textRaw=edita(edita(x.textRaw,3),29);
 const trad=una(x.tags.tradicion,t=>t.id==='principio_mitad','Ficha de tradición');
 trad.fuente.loc=ed.ubicacion;trad.nota=ed.proverbio;trad.lectura=ed.lectura;
 for(const ns of [par(x,29).notas,l.SUB[mitad].notas])una(ns,t=>t.t.includes('Hesíodo')&&t.t.includes('mitad'),'Nota de §29').t=ed.referencia;
 const sub=l.SUB[limite],gr=antes.texto(limite,'gr');
 // El primer condicional puede estar cubierto aunque falte el segundo.
 const norm=t=>mod.normalizeWithOffsets(t).value;
 const faltaInicio=!norm(gr).startsWith(norm('εἰ δ᾽ οὕτως, [ἀνθρώπου'));
 const faltaFin=!norm(gr).endsWith(norm('ἀποτελεῖται· εἰ δ᾽ οὕτω,]'));
 const ajustar=faltaInicio||faltaFin;
 if(faltaInicio){
  ok(norm(gr).startsWith(norm('ἀνθρώπου δὲ τίθεμεν')),'Inicio inesperado de §27');
  sub.gr_ancla.inicio='εἰ δ᾽ οὕτως, [ἀνθρώπου δὲ τίθεμεν';
 }
 if(ajustar){
  if(faltaFin)ok(norm(gr).endsWith(norm('ἀποτελεῖται')),'Final inesperado de §27 · '+gr.slice(-70));
  sub.gr_ancla.fin='ἀποτελεῖται· εἰ δ᾽ οὕτω,]';
 }
 raw.texto=raw.catalogo.texto.sha256=sha(x.textRaw);
 raw.baseEditada=sha({...x,m1:undefined});
 x.m1=documentar(manifestar(raw,ma),ev,x.tags.unidades);
 const fin=validarLectura(x,mod);
 for(const [i,p] of frases(antes).entries()){
  const t=frases(fin)[i];ok(t.gr===p.gr&&t.es===edita(p.es,p.number),'Diferencia en §'+p.number);
 }
 for(const id of Object.keys(fin.SUB)){
  const esperado=edita(antes.texto(id,'es'),id==='1094a18-22'?3:id===mitad?29:0);
  ok(fin.texto(id,'es')===esperado,'Límite castellano '+id);
  const inicio=id===limite&&faltaInicio?'εἰ δ᾽ οὕτως, ':'';
  const cola=id===limite&&faltaFin?'· εἰ δ᾽ οὕτω,]':'';
  ok(texto(fin.texto(id,'gr'))===texto(inicio+antes.texto(id,'gr')+cola),'Límite griego '+id);
 }
 return {x,ma,ajustar,destino:{documentos:[raw,x.textRaw,x.tags.parrafos,x.tags.tradicion,x.tags.decisiones].map(x=>JSON.stringify(x)),
  gr:JSON.stringify(sub.gr_ancla),notas:JSON.stringify(l.SUB[mitad].notas),sentido:null}};
}
