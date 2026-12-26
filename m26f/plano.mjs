// Una lectura de las escenas. Las correspondencias con los pasajes son editoriales.
export function historiaFedro(){
 const nodos=[
 ['Escuchar al maestro','La indicación',51,'«Es tu turno. Vuelve y deja descansar a tu compañero». Fedro puede oír una orden y también una razón para cumplirla. Todavía ignoramos a cuál de las dos atiende.','¿Cuándo empieza Fedro a hacer suya la razón de otro?'],
 ['Volver a la lucha','La obra · ἔργον',45,'Fedro vuelve a la arena. El compañero descansa. El maestro puede reconocer lo que hizo y preguntarse qué buscaba al hacerlo.','¿Qué cambiaría si el maestro lo llamara ya valiente?'],
 ['Fedro duerme','La disposición · ἕξις',32,'A la noche cesa la lucha. Si Fedro ha adquirido cierta disposición, puede conservarla mientras duerme. Al despertar tendrá ocasión de ejercerla.','¿Qué diferencia hay entre tener una disposición y ejercerla?'],
 ['El pan y el relevo','El placer · ἡδονή',33,'Fedro deja el último trozo de pan. En la palestra, aun dolorido, se alegra al ver que el otro descansa. El gesto y la sonrisa todavía admiten varias lecturas.','¿Lo alegra el alivio del compañero o la perspectiva de recibir un elogio?'],
 ['Acatar o concordar','El deseo · ὀρεκτικόν',51,'Uno quiere quedarse con el pan y se domina. Otro desea que su compañero coma. En ambos casos el pan queda en la cesta. §51 permite comparar la resistencia con la concordancia.','¿Qué tiene que cambiar para que el deseo acompañe al juicio?'],
 ['Decidir por lo noble','El carácter · ἦθος',52,'Imaginemos que, sin esperar la orden, Fedro releva al compañero porque lo considera justo. §52 habla de disposiciones dignas de elogio. La pregunta por decidir la acción por ella misma anticipa II.4.','¿Qué nos permitiría reconocer la firmeza de esa decisión?'],
 ['Repartir las tareas','Una dificultad',13,'«Todos recibimos pan». Fedro descubre lo que esa respuesta deja oculto. Mientras los demás comen, siempre el mismo muchacho recoge los objetos. Hay dos repartos que examinar.','¿Qué bien puede ahora proponerse realizar junto con los demás?'],
 ['Disentir del maestro','La verdad · ἀλήθεια',13,'Fedro objeta la costumbre y propone turnos. La mano lastimada de un compañero lo obliga después a revisar su propia regla. Extendemos a la palestra el examen de lo propio de §13.','¿Se atreve a examinar su propuesta con el mismo rigor con que examinó la del maestro?'],
 ['Fedro enseña','Una nueva escucha',51,'Un muchacho le pregunta a quién le toca mañana. Antes de contestar, Fedro le pregunta qué ha advertido en sus compañeros. Quizá la alegría de ayudarlo a juzgar le deje entrever un bien mayor.','¿Qué tendría que aprender el discípulo para poder disentir también de Fedro?']
 ].map(([titulo,sub,ref,texto,pregunta],i)=>({id:'p'+i,titulo,sub,refs:i===8?[51,13,45,27]:i===6?[13,52]:[ref],texto,pregunta}))
 const enlaces=[
 ['De la palabra a la obra','La indicación del maestro da a Fedro una razón para volver. Que haya vuelto deja abierta la cuestión de si la comprendió.','¿Es posible obedecer sin haber comprendido el bien que se procura?',[51,45]],
 ['Cuando cesa la acción','Para distinguir la obra de la disposición, dejemos que Fedro duerma. Ya no vemos la actividad que nos llevó a preguntar por su carácter.','¿Qué podría permanecer al suspenderse el ejercicio?',[45,32]],
 ['Un signo al despertar','Al volver a ejercitarse, Fedro muestra algo más que lo que sabe hacer. Importa también el placer o el dolor que acompaña a su acción.','¿De qué puede ser signo su alegría?',[32,33]],
 ['Dos maneras de dejar el pan','Una misma conducta visible puede ir acompañada de lucha interior o de concordancia. La diferencia exige prestar atención a lo que Fedro desea.','¿Basta la conducta exterior para distinguir al continente del templado?',[33,51]],
 ['Hacer propia una razón','El deseo puede acompañar una indicación recibida. Queda por saber si Fedro puede reconocer en otro caso qué conviene hacer y decidirlo por sí mismo.','¿Cómo interviene el juicio en el paso de escuchar a decidir?',[51,52]],
 ['Del compañero al grupo','El cuidado de un compañero descubre un problema compartido. Si todos merecen descanso, hay que examinar quién carga habitualmente con el trabajo.','¿En qué momento la pregunta por una acción se convierte en una pregunta por una regla?',[52,13]],
 ['Pedir razones','El afecto por el maestro vuelve difícil la objeción. Fedro puede honrar lo aprendido al someter a examen una práctica que el propio maestro acepta.','¿Qué le debe al maestro cuando cree que se equivoca?',[13]],
 ['Aprender a ser corregido','Fedro acepta que otro muchacho le muestre el límite de su propuesta. Al enseñar, puede ofrecer a sus discípulos esa misma oportunidad.','¿Cómo enseñar a escuchar sin desalentar el disenso?',[13,51]]
 ].map(([titulo,texto,pregunta,refs],i)=>({id:'a'+i,de:'p'+i,a:'p'+(i+1),titulo,texto,pregunta,refs}))
 return {nodos,enlaces}
}
export function planosFedro(g,fichas,pendientes){
 const historia=historiaFedro()
 const preguntas=new Map(pendientes.map(p=>[p.id,p.pregunta]))
 const vueltas=[[2,1,'Otro ejercicio'],[5,3,'Otra alegría'],[7,6,'Revisar la regla'],[8,0,'Otro discípulo']]
 const planos=g.guias.slice(5).map((r,j)=>{
  const intro=fichas[5+j], [de,a,retorno]=vueltas[j]
  historia.enlaces.push({id:'v'+j,de:'p'+de,a:'p'+a,titulo:r.nombre,texto:intro.lectura,pregunta:r.pregunta,refs:intro.refs,retorno,circuito:j+1})
  const nodos=r.pasos.slice(0,-1).map(id=>{
   const p=g.nodes.get(id).props
   return {id,titulo:p.nombre,sub:p.griego,refs:[p.parrafo],texto:p.ficha,pregunta:preguntas.get(p.pregunta)}
  })
  const enlaces=r.tramos.map((id,i)=>{
   const e=g.edges.get(id),p=e.props
   const refs=[...new Set(Array.from(p.referencia.matchAll(/§+([\d y,–]+)/g),m=>m[1].match(/\d+/g)).flat().map(Number))]
   return {id,de:e.from,a:e.to,titulo:p.nombre,sub:p.estado==='Texto'?'Apoyo textual':p.estado,referencia:p.referencia,refs,texto:p.ficha,pregunta:preguntas.get(p.pregunta),retorno:i===r.tramos.length-1?retorno:null,circuito:j+1}
  })
  return {titulo:r.nombre,escena:intro.escena,pregunta:r.pregunta,nodos,enlaces}
 })
 return [{...historia,titulo:'El paseo de un vistazo',escena:'Seguí las nueve escenas. Elegí una flecha de color para descubrir qué cambia al volver.',pregunta:'¿Cómo llega Fedro a juzgar por sí mismo?'},...planos]
}
