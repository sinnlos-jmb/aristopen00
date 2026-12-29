import {montarNotas} from './notasLaterales.js';
// M2.7a.4 · Proyección del catálogo editorial en Educación y en el Playground libre.
export const ID='ficha:piloto.educacion-ciudad.deseo';
const filter="WHERE f.id = '"+ID+"'\n";
export const consultas=[
 ['Composición editorial','Compará la función de «Formación del oyente» en las dos fichas que la incorporan.',
 "MATCH (f:Ficha)-[r:SUBFICHA]->(s:Ficha)\nWHERE s.id = 'ficha:piloto.educacion-ciudad.oyente'\nRETURN f.titulo, r.rol, s.titulo"],
 ['Apoyos de Educar el deseo','Volvé al conflicto del §50, la escucha del §51 y la disposición del §52. El §33 aporta el contraste del placer.',
 "MATCH (f:Ficha)-[:CONTIENE_PASO]->(p:Paso)-[:SE_APOYA_EN]->(s:Subunidad)\n"+filter+"RETURN p.titulo, s.id LIMIT 20"],
 ['Tres articulaciones','Leé el papel que cumple cada afirmación. Las hipótesis quedan abiertas.',
 "MATCH (f:Ficha)-[:USA_ARTICULACION]->(a:Articulacion)-[r:CONTIENE_PROPOSICION]->(p:Proposicion)\n"+filter+"RETURN a.titulo, r.rol, p.formulacion, p.clase LIMIT 20"],
 ['Del enunciado al texto','Examiná qué pasajes motivan la hipótesis de transformación. Probá también prop.deseo.06 y prop.deseo.07.',
 "MATCH (p:Proposicion)-[:FUNDAMENTADO_EN]->(e:Evidencia)-[:LOCALIZADO_EN]->(s:Subunidad)\nWHERE p.id = 'prop.deseo.09'\nRETURN p.formulacion, e.ancla, s.id"],
 ['Deseo y razón','Compará las cuatro lecturas con la participación ya registrada. Elegí cada flecha para revisar su justificación.',
 "MATCH (d:Manifestacion)-[r:RELACION_CONTEXTUAL]->(l:Manifestacion)\nWHERE d.nucleo = 'n16' AND d.concepto = 'estatico:orektikon' AND l.concepto = 'estatico:logos'\nRETURN d.titulo, r.tipo, r.justificacion, l.titulo"],
 ['Once interrogantes','Seguí la pregunta sobre la formación previa y compará las dos direcciones de la reciprocidad.',
 "MATCH (f:Ficha)-[:ABRE_PREGUNTA]->(h:Interrogante)\n"+filter+"RETURN h.titulo_breve, h.pregunta, h.estado LIMIT 20"]
].map(([title,guide,query])=>({title,guide,query}));
export const lecturas={
 oposicion_al_logos:['puede oponerse a','puede hallar resistencia en'],
 acata_al_logos:['puede acatar a','puede ser acatada por'],
 persuadible_por_logos:['puede dejarse persuadir por','puede persuadir a'],
 consonancia_logos:['puede concordar con','puede hallar consonancia en']
};
export const papeles={
 planteamiento:['plantea','abre'],confirmacion:['encuentra confirmación en','confirma un aspecto de'],
 interpretacion:['propone interpretar','es una interpretación de'],
 punto_de_partida:['parte de','es punto de partida de'],primer_caso:['considera primero','es el primer caso de'],
 segundo_caso:['contrasta con','es el segundo caso de'],distincion:['propone distinguir','es una distinción de'],
 hipotesis:['deja en estudio','es una hipótesis de']
};
export function incorporar(model,add,link,nodes){
 const f=model.deseo;if(!f)return;
 const {articulaciones,preguntas,anclas,...fields}=f;
 Object.assign(nodes.get(ID).props,fields);
 for(const a of articulaciones){
  const {miembros,...rest}=a;
  const key=add(a.id,'Articulacion',{...rest,voz:'nuestra',estado:'propuesto'});
  link(ID,key,'USA_ARTICULACION',{voz:'nuestra',estado:'propuesto'});
  for(const item of miembros){
   const {refs,rol,...p}=item;
   const k=add(p.id,'Proposicion',p);
   link(key,k,'CONTIENE_PROPOSICION',{rol,voz:'nuestra',estado:p.estado});
   for(const ref of refs)link(k,'evidencia:n'+ref,'FUNDAMENTADO_EN',{rol:p.voz==='textual'?'base de la paráfrasis':'apoyo para el examen',voz:'nuestra',estado:'propuesto',nota:p.voz==='textual'?'La formulación resume el pasaje.':'El pasaje motiva la lectura propuesta. Su justificación sigue abierta.'});
  }
 }
 preguntas.forEach((id,i)=>{
  const h=model.preguntasDeseo[i];
  const key=add('horizonte:'+id,'Interrogante',{...h,titulo:h.pregunta});
  link(ID,key,'ABRE_PREGUNTA',{orden:i+1,voz:'nuestra',estado:'propuesto'});
 });
}
export function mostrarFicha(parent,p,options={}){
 const add=(host,tag,text)=>{const el=host.ownerDocument.createElement(tag);if(text)el.textContent=text;host.append(el);return el};
 const row=(host,label,body)=>{if(!body)return;const line=add(host,'p');add(line,'strong',label+' · ');add(line,'span',body)};
 const section=title=>{const d=add(parent,'details');add(d,'summary',title);return d};
 row(parent,'Problema',p.problema);
 row(parent,'Primera respuesta',p.respuesta);
 row(parent,'Lectura nuestra',p.interpretacion);
 row(parent,'Nueva dificultad',p.dificultad);
 montarNotas(parent,ID);
 const hyp=section('Dos hipótesis abiertas · El alma, el deseo y el λόγος');
 row(hyp,'Reciprocidad',p.hipotesis);row(hyp,'El placer y lo noble',p.placer);row(hyp,'Límites',p.limite);
 if(!p.articulaciones)return;
 const args=section('Tres articulaciones · Trece proposiciones');
 for(const a of p.articulaciones){
  add(args,'h4',a.titulo);
  for(const item of a.miembros){
   row(args,'P'+item.orden+' · '+item.rol.replaceAll('_',' ')+' · '+item.clase,item.formulacion);
   const refs=item.refs.map(ref=>{const [n,i]=ref.split(':');const e=options.check.nodes.get('n'+n).evidencias[i];return '§'+e.parrafo_local+' · '+e.subunidad+' · '+e.gr_ancla});
   add(args,'small',refs.join(' / '));
  }
  row(args,'Pendiente',a.pendiente);
 }
 const list=add(section('Once interrogantes abiertos'),'ol');
 for(const h of options.preguntasDeseo){
  const li=add(list,'li',(h.destacada?'★ ':'')+h.pregunta);
  add(li,'small',' · '+h.eje_candidato+' · '+h.referencias.join(' / '));
 }
}
