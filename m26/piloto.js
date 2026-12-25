// M2.6 · Lectura editorial local
function cierreUno(el,data,volver){
 const pasos=[
 ['¿Qué vimos hacer al niño?',45,'Una compañera perdió una moneda. El niño la encuentra y se la devuelve cuando la maestra se lo pide. ¿Qué le dirías?',['«Ya sos justo»','«Le devolviste lo suyo»'],'La segunda respuesta reconoce la obra. La primera atribuye una disposición a partir de un solo hecho. ¿Qué otras acciones necesitaríamos observar?','El elogio (ἔπαινος) corresponde a la virtud y el encomio (ἐγκώμιον) a las obras. Mantuvimos «obra» para ἔργον aquí y «función propia» en §25.'],
 ['¿Qué queda cuando nadie actúa?',32,'Esa noche los dos niños duermen. Si uno fuese justo y el otro no, ¿dónde estaría la diferencia?',['En lo que hacen ahora','En lo que conservan al dormir'],'La disposición puede permanecer sin ejercerse. A la inversa, ver una buena acción todavía deja abierta la pregunta por la disposición de quien la realizó.','Elegimos «disposición» para ἕξις y «actividad» para ἐνέργεια. El paralelo con posesión y uso permite distinguir tener y ejercer.'],
 ['¿Qué ocurre con el deseo?',51,'Al día siguiente, sin que nadie lo vea, el niño quiere quedarse con otra moneda. Oye en su interior la voz de la maestra y la devuelve.',['Todavía lucha con el deseo','Ya desea lo que juzga justo'],'La devolución es compatible con un conflicto. Imaginá ahora que se alegra de encontrar a la dueña. ¿En qué sentido cambió su manera de escuchar?','«Está dispuesta a escucharla y a obedecerla» recoge κατήκοον καὶ πειθαρχικόν. «Concuerda al unísono» conserva la imagen de ὁμοφωνεῖ. Obedecer y concordar permiten describir experiencias distintas.'],
 ['¿Qué significa decidir por sí mismo?',52,'La maestra se ha ido. El niño busca a la dueña y renuncia a la recompensa. ¿Qué falta saber?',['Si espera que lo admiren','Si aprecia lo justo de la acción'],'Ambas preguntas importan. Incluso renunciar al premio puede ser una manera de buscar admiración. El motivo sigue abierto a investigación.','En §52, ἦθος es «carácter». Distinguimos ἔθος, «hábito» (§9), de ἐθισμός, «habituación» (§29). En §50 traducimos el verbo de la familia de προαίρεσις por «decidimos».']]
 const nodos={
 obra:['Obra · ἔργον',45,'La devolución es visible. Nos preguntamos qué indica sobre quien actúa.','elogio ejercicio decidir'],
 elogio:['Elogio · ἔπαινος',44,'¿Qué referencia emplea quien elogia? El caso de la maestra es nuestro.','obra virtud deseo'],
 decidir:['Decisión · προαίρεσις',50,'Una decisión puede encontrar resistencia. ¿Qué media entre decidir y obrar?','deseo ejercicio virtud'],
 ejercicio:['Actividad · ἐνέργεια',32,'Una disposición puede quedar inactiva. La felicidad exige ejercicio.','obra virtud felicidad'],
 virtud:['Virtud · ἀρετή',52,'La disposición digna de elogio permite preguntar por la excelencia del ejercicio.','ejercicio alma felicidad'],
 alma:['Alma · ψυχή',47,'La formación humana lleva al político a estudiar el alma.','naturaleza irracional razon virtud'],
 irracional:['Lo irracional · ἄλογον',51,'La distinción es funcional. Lo vegetativo y lo desiderativo participan de manera distinta.','alma vegetal deseo'],
 vegetal:['Lo vegetativo',51,'No participa de la razón.','irracional naturaleza'],
 deseo:['Deseo · ὀρεκτικόν',51,'Dentro de lo irracional, lo desiderativo puede escuchar a la razón y concordar con ella.','irracional razon decidir'],
 razon:['Lo que tiene λόγος',26,'Una parte posee razón y piensa. Otra la tiene en cuanto está dispuesta a obedecerla.','alma deseo recta'],
 recta:['Recta razón · ὀρθὸς λόγος',51,'Pregunta nuestra para más adelante. ¿Cómo se aprende a concordar con la recta razón? La expresión no aparece aquí.','razon virtud'],
 naturaleza:['Naturaleza · φύσις',36,'Hipótesis nuestra. ¿Qué receptividad natural presupone la educación del deseo?','alma deseo divino'],
 felicidad:['Felicidad · εὐδαιμονία',27,'El argumento de la función conduce al ejercicio excelente en una vida entera.','ejercicio virtud divino'],
 divino:['Lo divino · τὸ θεῖον',45,'El principio y la causa de los bienes se consideran dignos de honor y divinos. ¿Cómo ilumina esto la vida humana?','felicidad naturaleza']}
 const fuente=p=>{const t=data.check.paragraphs.get(p);return '<details><summary>Leer EN I.'+t.chapter+' · §'+p+'</summary><div class="doble"><p lang="grc">'+esc(t.gr)+'</p><p>'+esc(t.es)+'</p></div></details>'}
 const h=id=>data.pilot.horizontes_abiertos.find(t=>t.id===id)?.pregunta
 let i=-1,camino=['obra'],respuestas={}
 const btn=(k,t)=>'<button type="button" class="btn" data-cierre="'+k+'">'+esc(t)+'</button>'
 function grafo(){
 const k=camino.at(-1),[nombre,p,t,vecinos]=nodos[k]
 return '<small>'+camino.map(v=>esc(nodos[v][0])).join(' → ')+'</small><h3>'+nombre+'</h3>'+t+fuente(p)+'<div class="ramas">'+vecinos.split(' ').map(v=>btn('ir-'+v,'↳ '+nodos[v][0])).join('')+'</div>'+(camino.length>1?btn('atras','← Volver un nodo')+btn('raiz','Reiniciar grafo'):'')
 }
 function pintar(){
 const s=pasos[i]
 el.innerHTML=`<main class="paseo-inner ci26"><style>
 .ci26{max-width:920px;margin:auto;padding:1rem;line-height:1.6;overflow-wrap:anywhere}.ci26 h1,.ci26 h2{line-height:1.2}.ci26 button{white-space:normal;height:auto;margin:.3rem;padding:.65rem;cursor:pointer}.ci26 details,.ci26 section,.ci26 aside{margin:1em 0;padding:1em;border:1px solid color-mix(in srgb,currentColor 24%,transparent);border-radius:12px}.ci26 summary{cursor:pointer;font-weight:bold}.ci26 .doble,.ci26 .ramas{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,215px),1fr));gap:1rem}.ci26 .doble p{white-space:pre-line}.ci26 [lang=grc]{font-family:Georgia,serif}.ci26 aside{border-left:4px solid #b18b4c}.ci26 .flujo{text-align:center;padding:.6rem}.ci26 .flujo b{display:block;border:1px solid currentColor;border-radius:8px;padding:.55rem;max-width:30em;margin:auto}.ci26 .ramas{border-top:1px solid currentColor;margin-top:1em;padding-top:.7rem}
 </style>${btn('salir','← Paseos')} <small>Cierre libro uno · Piloto editorial</small>
 <h1 tabindex="-1">De imitar a decidir</h1>
 <p>Dos niños devuelven lo ajeno. Uno busca un elogio. El otro quiere que su compañera recupere lo perdido. Si vemos la misma acción, ¿podemos reconocer la misma virtud?</p>
 <aside><strong>Nuestra primera respuesta</strong><p>La obra da una pista. Para juzgar el carácter necesitamos preguntar qué desea el niño, por qué decide y cómo obra en ocasiones distintas. Pero si necesita practicar para llegar a ser justo, ¿qué valor tienen sus primeras acciones, realizadas bajo dirección ajena?</p></aside>
 ${i<0?btn('sig','Empezar · La moneda perdida'):`<section><small>Parada ${i+1} de 4 · Ejemplo nuestro</small><h2>${s[0]}</h2><p>${s[2]}</p>${fuente(s[1])}
 ${s[3].map((t,j)=>btn('op'+j,(respuestas[i]===j?'✓ ':'')+t)).join('')}
 <div aria-live="polite" id="reflexion">${reflexion()}</div>
 ${btn('ant','← Anterior')}${i<3?btn('sig','Siguiente →'):btn('inicio','Volver al comienzo')}</section>`}
 ${i===3?`<aside><h2>La dificultad que abre la respuesta</h2><p>Conjeturamos que la aprobación inicial puede enseñar a prestar atención al bien del otro. También puede fijar la mirada del niño en quien lo aplaude. ¿Cómo retiraría la maestra su ayuda sin retirar su atención?</p><p><strong>Objeción</strong> ¿Y si buscar el juicio de una persona prudente fuera compatible con decidir por uno mismo? Compará el honor de §10 con la escucha de §51.</p>${fuente(10)}<h3>Interrogantes abiertos</h3>${['h_medida_elogio','h_obrar_virtuoso','h_hexis_capacidad'].map(id=>'<p>'+esc(h(id)||id)+'</p>').join('')}</aside>`:''}
 <details><summary>Decisiones filológicas</summary>${pasos.map(s=>'<p><b>§'+s[1]+'</b> '+s[5]+'</p>').join('')}${fuente(9)+fuente(29)+fuente(50)}</details>
 <details open><summary>El paseo de un vistazo · Hipótesis de formación</summary><div class="flujo"><b>Devolver lo ajeno por indicación</b>↓ ¿Qué reconoce el elogio?<b>La obra visible · §45</b>↓ ¿Qué permanece al dejar de actuar?<b>La disposición · §32</b>↓ ¿Qué cambia en el deseo? · §51<div class="doble"><b>Obedecer con resistencia</b><b>Concordar con la razón</b></div>↓ ¿Cómo distinguir sus motivos?<b>Decidir por lo justo mismo</b>↓ Pregunta abierta<b>¿Cómo se forma el carácter? · §52</b></div></details>
 <section><h2>Explorar las conexiones</h2><p>Elegí un nodo vecino. Las conexiones son caminos de lectura. La virtud permite preguntar por la calidad de la actividad en cada caso.</p><div id="red26" aria-live="polite">${grafo()}</div></section></main>`
 el.querySelector('h1').focus()
 }
 function reflexion(){return respuestas[i]==null?'':'<aside>'+[['¿Basta una devolución para decir que ya es justo?','¿Qué aprendemos sobre el niño al describir solo el hecho?'],['Ambos duermen. ¿En qué difieren ahora sus acciones?','¿Qué puede conservar alguien sin ejercerlo?'],['¿Qué mérito tiene resistirse a lo que uno desea?','¿Te alcanza la devolución para saber que cambió su deseo?'],['¿Y si desea que admiren su modestia?','¿Qué indicaría que le importa el bien de su compañera?']][i][respuestas[i]]+' '+pasos[i][4]+'</aside>'}
 function click(e){
 const b=e.target.closest('[data-cierre]');if(!b)return
 const k=b.dataset.cierre
 if(k==='salir'){el.removeEventListener('click',click);volver();return}
 if(k.startsWith('op')){
 respuestas[i]=Number(k[2]);el.querySelectorAll('[data-cierre^="op"]').forEach((a,j)=>{a.textContent=(j===respuestas[i]?'✓ ':'')+pasos[i][3][j];a.setAttribute('aria-pressed',String(j===respuestas[i]))})
 el.querySelector('#reflexion').innerHTML=reflexion();return}
 if(['sig','ant','inicio'].includes(k)){i=k==='inicio'?-1:i+(k==='sig'?1:-1);pintar();return}
 if(k==='raiz')camino=['obra'];else if(k==='atras')camino.pop();else camino.push(k.slice(3))
 const r=el.querySelector('#red26');r.innerHTML=grafo();r.querySelector('h3').tabIndex=-1;r.querySelector('h3').focus()
 }
 el.addEventListener('click',click);pintar()
}
