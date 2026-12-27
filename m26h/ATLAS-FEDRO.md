# Atlas de Fedro · Propuesta para los próximos paseos

Documento de diseño. M2.6h prepara el acceso desde las fichas del SVG a la lectura del piloto. El atlas común, la investigación histórica y la persistencia de episodios quedan pendientes.

## Una pregunta para entrar

¿En qué lugares aprendió Fedro a escuchar una objeción? En la palestra se la hace un muchacho herido. En un episodio futuro podría oírla en su casa de parte de quien prepara el alimento. En la ciudad quizá la formule alguien que soporta una carga pública que los demás no han advertido. Se puede seguir esta pregunta aun cuando los tres episodios transcurran en tiempos y lugares diferentes.

## Geografía y tiempo

Antes de fijar itinerarios conviene elegir el intervalo de vida del Fedro ficticio y las edades en que lo acompañaremos. La identificación con un personaje histórico no está presupuesta. Olimpia ya aparece en el relato como lugar de una visita. Dejemos sin localizar la palestra del piloto hasta tomar una decisión fundada.

En cada ficha distinguir el lugar de la escena del lugar al que se refiere una evocación. Distinguir asimismo cuándo vive Fedro el episodio, cuándo ocurrió el hecho recordado y a qué fecha corresponde la fuente. Una línea de viaje exige que el relato haya establecido un desplazamiento. Cuando solo se recuerda un acontecimiento, el mapa señalará una evocación. No inventar fechas ni coordenadas para rellenar lagunas.

## Siete posibilidades narrativas

Los lugares son candidatos de ficción. Faltan verificar las fuentes, la cronología y las prácticas concretas antes de redactar las escenas definitivas. La tabla no asigna aún temas a los siete paseos pendientes.

| Lugar candidato | Escena que podríamos escribir | Pregunta que la justifica |
|---|---|---|
| Atenas, un oîkos | Mientras se reparte la comida, Fedro observa quién puede sentarse y quién sigue preparando la mesa. Pregunta por el trabajo de mujeres, dependientes y personas esclavizadas. | ¿Qué se vuelve visible cuando miramos quién hace posible el ocio de otros? |
| Maratón o Salamina, evocados en otra ciudad | Dos narradores explican de manera diferente un retroceso en una batalla decisiva. Uno conoce el resultado y el otro recuerda lo que podía verse al decidir. | ¿Cuánto del juicio sobre el coraje depende de conocer de antemano el desenlace? |
| Atenas, el teatro | Después de una representación de una obra de Esquilo, Fedro y un compañero discrepan sobre qué temía un personaje. | ¿Cómo aprendemos a juzgar motivos que el actor solo puede sugerir? |
| Olimpia y la ciudad del vencedor | Fedro escucha un recitado de Píndaro asociado a una victoria. Se pregunta por qué la memoria pública celebra unas acciones y deja otras de lado. | ¿Qué distingue la victoria, su celebración y la excelencia del vencedor? |
| Una ciudad en deliberación | Un sofista y un interlocutor examinan los recursos de un discurso prominente. Un oyente prueba a defender la posición contraria. | ¿Cuándo ayuda la habilidad para argumentar a corregir una opinión propia? |
| Mileto, Éfeso, Elea o Agrigento, como lugares visitados o evocados | Fedro escucha una exposición atribuida a una tradición de investigación de la φύσις. Examinar por separado las vías de transmisión de Anaximandro, Heráclito, Parménides y Empédocles. | ¿Qué clase de explicación buscamos cuando preguntamos por la naturaleza de una capacidad? |
| Delfos u otro santuario | Un visitante cumple un rito. Fedro oye dos explicaciones de su acción, una familiar y otra que recuerda un bien recibido. | ¿Cómo distinguir la costumbre, la reverencia, la gratitud y el juicio sobre lo divino? |

Usar un discípulo directo, una transmisión oral, una lectura o una conversación imaginada según la cronología y la evidencia disponibles. Evitar que la denominación physikoí borre diferencias filosóficas o afirme filiaciones no comprobadas. Para el teatro y la poesía, distinguir representación, reposición, recitado y recuerdo. Para un discurso, distinguir las palabras que transmite la fuente de las que imaginamos en boca de un oyente.

## Dos vistas coordinadas

**Mapa SVG.** Mostrar los lugares, las etapas de vida y los viajes narrados. Al seleccionar una localidad, abrir una ficha con los episodios, el período propuesto y las fuentes. Las escenas sin lugar identificado siguen accesibles en una lista. Arrastrar una etiqueta no modifica la posición geográfica.

**Cytoscape.** Centrar la exploración en el episodio elegido. Abrir primero los vecinos inmediatos y filtrar por motivo, personaje, pasaje o problema. El lector puede mover nodos, consultar la ficha de una relación y recorrerla en ambos sentidos sin perder su dirección conceptual.

**Continuidad.** Un mismo identificador lleva del mapa a la ficha, al texto del episodio y al grafo. Al volver, recuperar el episodio, el encuadre y los filtros. Permitir la misma navegación por listas, sin depender del ratón o del color.

## Prueba de contenido con el piloto

| Del episodio | Relación propuesta | Al episodio | Ficha de la arista |
|---|---|---|---|
| Volver a luchar | Se contrasta con | El relevo | En la primera escena interviene una orden. En la segunda Fedro se adelanta. ¿Basta esa diferencia para conocer su motivo? |
| El último trozo de pan | Hace visible | Los turnos | Guardar la parte de uno resuelve el hambre de hoy. La repetición permite ver quién carga cada día con la tarea. |
| Organizar los turnos | Recibe una objeción | La mano lastimada | El muchacho utiliza la razón con que Fedro impugnó la costumbre. ¿Puede el deseo de ayudar impedir el aprendizaje? |
| La piedra | Obliga a releer | Volver a luchar | Si retroceder puede proteger al compañero, ¿qué se podía afirmar del coraje de Fedro cuando volvió a la arena? |
| Fedro enseña | Cambia quién escucha | La primera indicación | La vuelta al maestro introduce a otro discípulo. ¿Qué se transmite cuando Fedro responde con una pregunta? |

## Datos para M2.7

- Episodio con ID estable, título, versión, etapa vital, texto común, alternativas, personajes y referencias a paradas. Una parada puede incluir varios episodios y un episodio puede reaparecer en varios paseos.
- Lugar con topónimo, variantes y ubicación opcional. Relación del episodio con el lugar mediante presencia, recuerdo, viaje o relato ajeno.
- Testimonio con autor, obra, localizador, edición, lengua y estado de revisión. Separar testimonio histórico, lectura del equipo, diálogo ficticio e hipótesis abierta.
- Arista con origen, destino, tipo, ficha propia, pregunta, referencias y grado de certeza. La proximidad geográfica por sí sola no acredita una relación.
- Mantener el identificador aunque cambien el título, el orden o la ubicación del nodo. Las claves p0 a p8 del SVG son locales. No conviene usarlas como identificadores globales.
