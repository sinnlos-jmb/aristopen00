// Identificadores narrativos independientes de la numeración de párrafos.
// El orden p0...p8 coincide con historiaFedro. El enlace se limita al paseo actual.
export const hitosFedro=[
 ['escucha',-1],['lucha',0],['sueno',1],['pan',2],['deseo',2],
 ['decision',3],['turnos',3],['piedra',3],['maestro',3]
]
export function guiaFedro(i){
 const partes=['Planteo','1 · La obra','2 · La disposición','3 · El deseo','4 · La decisión','Desenlace']
 return '<nav class="itinerario26" aria-label="Paradas de Fedro">'+partes.map((s,k)=>
 '<button class="btn" type="button" data-cierre="tramo-'+k+'"'+(i===k-1?' aria-current="step"':'')+'>'+s+'</button>').join('')+'</nav>'
}
export function cierreFedro(vistos,revision,frases,esc){
 const primera=vistos.values().next().value
 const opcion=n=>'<blockquote>'+esc(frases[n])+'</blockquote>'
 return `<details class="balance26"><summary>Al volver a la primera escena, ¿qué cambió en tu juicio?</summary>
 <p>${primera==null?'Imaginá que solo viste volver a Fedro a la arena. ¿Qué podrías decirle?':'Esta fue la primera respuesta que exploraste.'}</p>
 ${primera==null?'':opcion(primera)}
 ${revision==null?'':('<p>Al reconsiderar el elogio exploraste esta respuesta.</p>'+opcion(revision))}
 <p>${primera!=null&&primera===revision?'Volviste a las mismas palabras. ¿Las dirías por las mismas razones?':'¿Qué sabés ahora de Fedro que entonces solo podías conjeturar? ¿Qué seguís sin saber?'}</p>
 <p><strong>Probá tu criterio en otro caso.</strong> Mañana el muchacho se mantiene firme. Al preguntarle por qué, responde «Porque Fedro me enseñó a decidir por mí mismo». ¿Qué le preguntarías para averiguar si ha aprendido a juzgar el peligro?</p>
 <p>Volvé a la piedra. El hecho de que hubiera peligro para el compañero y la posibilidad de que Fedro temiera por sí mismo pueden ser verdaderos a la vez. ¿Qué explicación de su acción estarías dispuesto a revisar?</p>
 <button type="button" class="btn" data-cierre="tramo-1">Volver a la lucha · §45</button>
 <button type="button" class="btn" data-cierre="consultas">Consultas IA · Repaso y diálogo</button></details>`
}
