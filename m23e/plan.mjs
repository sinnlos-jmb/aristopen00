import {readFileSync} from 'node:fs';
import {sha,exige as ok} from '../m22a/anclas.mjs';
import {proyectar as documentar} from '../m22c/evidencias.repository.mjs';
import {proyectar as manifestar} from '../m23b/manifestaciones.repository.mjs';
import {lector as lectorAnterior} from '../m23d/plan.mjs';

export const PRE='b502d4d99c127347410d6b5ccd4ad36389a2b8e27b8b94c3bdf3a49f6efc3247';
export const ed=JSON.parse(readFileSync(new URL('editorial.json',import.meta.url),'utf8'));
export const sub=ed.subunidad;
export const docs=['texto.EN_libro1_v8','labo.edicion.EN.I.7.27.v1'];
export const cita='εἰ γὰρ καὶ ταὐτόν ἐστιν ἑνὶ καὶ πόλει, μεῖζόν γε καὶ τελειότερον τὸ τῆς πόλεως φαίνεται καὶ λαβεῖν καὶ σῴζειν';
export function lector(x,mod){
 const l=lectorAnterior(x,mod),p=l.lib.passages[sub];
 ok(p?.chapter===2&&['gr','es'].every(k=>p[k].length===1&&p[k][0].paragraph===4),'Localización incorrecta de I.2 §4');
 return l;
}
export function primera(ev){
 const enlaces=ev.vinculos.filter(v=>v.nucleo_id==='n15'&&v.orden===0);
 const fila=ev.evidencias.find(e=>e.id===enlaces[0]?.evidencia_id);
 ok(enlaces.length===1&&fila?.subunidad_id===sub&&fila.parrafo_local===4&&
    ev.vinculos.filter(v=>v.evidencia_id===fila.id).length===1,'Revisá la primera evidencia de n15');
 return fila;
}
export function proyectar(base,bruto,evidencias,usos,mod){
 const [x,raw,ev]=structuredClone([base,bruto,evidencias]);
 const {SUB,texto}=lector(x,mod),u=SUB[sub],cat=raw.catalogo;
 const fila=primera(ev);
 const gr=texto(sub,'gr');
 ok(gr.startsWith(cita)&&fila.gr_ancla==='μεῖζόν γε καὶ τελειότερον τὸ τῆς πόλεως','Cita de n15 distinta a la esperada');
 fila.gr_ancla=cita;
 const {inicio,fin}=u.es_ancla;
 const i=x.textRaw.indexOf(inicio),j=x.textRaw.indexOf(fin,i);
 ok(i>=0&&j>i&&x.textRaw.split(inicio).length===2&&ed.castellano.startsWith(inicio)&&ed.castellano.endsWith(fin),'Anclas castellanas de §4 distintas');
 const anterior=x.textRaw.slice(i,j+fin.length);
 const norm=s=>mod.normalizeWithOffsets(s).value;
 ok(norm(anterior)===norm(texto(sub,'es'))&&anterior.includes('es evidente que será mucho más grande')&&anterior.includes('alcanzar y preservar'),'Revisar el castellano de §4');
 x.textRaw=x.textRaw.slice(0,i)+ed.castellano+x.textRaw.slice(j+fin.length);
 u.intro=ed.intro;
 const n=cat.nucleos.find(n=>n.id==='n15');
 ok(n&&cat.horizontes_abiertos.some(h=>h.id==='h_mejor_causa'&&h.desde==='n10'),'Falta n15 o el interrogante de I.9');
 // La nota de modalidad viaja junto al pasaje y no crea un sentido técnico de φαίνεται.
 raw.red.atributos.push({id:'subunidad:'+sub,props:{intro:u.intro,modalidad_comparacion:'φαίνεται',ancla_preservacion:'σῴζειν'}});
 for(const {vinculos,...h} of ed.interrogantes){
  ok(!cat.horizontes_abiertos.some(v=>v.id===h.id)&&gr.includes(h.ancla),'Pregunta repetida o ancla ausente '+h.id);
  cat.horizontes_abiertos.push({...h,desde:'n15',estado:'pendiente',voz:'nuestra'});
  for(const a of vinculos){
   const rel=a.startsWith('subunidad:')?'SE_APOYA_EN':'REMITE_A';
   raw.red.aristas.push({de:'horizonte:'+h.id,a,rel,props:{voz:'nuestra',estado:'propuesto',...(a==='subunidad:'+sub?{ancla:h.ancla}:{})}});
  }
 }
 raw.texto=cat.texto.sha256=sha(x.textRaw);
 raw.baseEditada=sha({...x,m1:undefined});
 x.m1=documentar(manifestar(raw,usos),ev,x.tags.unidades);
 const actual=lector(x,mod);
 for(const id of Object.keys(SUB))for(const l of ['gr','es']){
  if(id!==sub||l==='gr')ok(actual.texto(id,l)===texto(id,l),'Cambió otro pasaje '+id+' '+l);
 }
 ok(norm(actual.texto(sub,'es'))===norm(ed.castellano),'Castellano incompleto');
 const prev=structuredClone(base.m1.catalogo.nucleos);
 prev.find(n=>n.id==='n15').evidencias[0].gr_ancla=cita;
 ok(sha(prev)===sha(x.m1.catalogo.nucleos),'Cambió otra evidencia o un uso del catálogo');
 return {x,fila,documentos:[x.textRaw,raw].map(v=>JSON.stringify(v))};
}
