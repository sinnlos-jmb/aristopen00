# Ágora · N1-U.22.2 — FAQ y fichas editoriales desplegables

## Base y objetivo

Commit remoto comprobado: `2650d713b56458c8d352b588433c60be2c9f00c1` (22.1b). La prueba de usuario confirma 22.1b.1 instalado; su parche no modifica los dos archivos tocados por este incremento. El piloto se concentra en el visor de cierre de Paseos (perspectiva editorial y selección de Luna). No altera el Banco de bots, los proveedores, el protocolo de selección, Cypher, el corpus, los registros de MariaDB ni las rutas públicas de fichas.

## Tres niveles de lectura

1. Grafo: rótulos breves para las fichas existentes. Los subnodos están inicialmente ocultos. Un clic inspecciona; el botón «Desplegar subnodos» o doble clic en una ficha alterna su apertura. Otros nodos conservan la interacción anterior; los controles de ramas editoriales siguen disponibles en el inspector.
2. Ficha breve: comentario editorial ya registrado para el paso o explicación del apoyo (Proemio), referencia Bekker, procedencia y estado. Las palabras largas no se introducen en la etiqueta del nodo. La ficha principal muestra su primer párrafo y permite desplegar la introducción restante.
3. Ficha completa: enlace a la ruta de ficha ya existente, donde el lector selecciona el paso o apoyo indicado para abrir la lectura bilingüe. No se simula la extracción de una traducción literal ni se implementa un lector nuevo dentro del modal.

## Inventario de presentación

| Ficha | Partes |
|---|---:|
| Proemio | 4 |
| Ética | 6 |
| Sentidos del bien | 4 |
| Felicidad | 6 |
| Función propia | 6 |
| Partes del alma | 6 |
| Virtudes | 6 |
| Total | 38 |

Las etiquetas son propuestas de presentación manuales, vinculadas a las identidades reales de subunidad. Los comentarios se reutilizan literalmente de `n1u5-fichas-explicativas.json`, `n1u6-puentes-explicativos.json` y `n1u7-fichas-red-piloto.json`; no se genera otro texto con IA. Si falta el apoyo verificado o el comentario, no se crea un subnodo. Una subunidad compartida por dos fichas conserva su identidad textual pero tiene dos elementos visuales dependientes de su ficha.

## Diseño técnico

`paseoCompactFaq.js` construye una capa de presentación con IDs `visual-faq:*` y `visual-faq-edge:*`; estas identidades no entran en el grafo semántico ni en el expediente de selección. `paseoExploration.js` agrega metadatos de presentación únicamente después de verificar revisiones y apoyos. `paseoGraphView.js` añade la capa a la visibilidad subyacente; solo las fichas visibles pueden desplegar sus partes. Las líneas de apoyo son discontinuas sin flecha, y no establecen una relación argumentativa. Los estados de expansión son independientes en la vista editorial y la de Luna. Las posiciones se conservan durante la visita con el mecanismo anterior. La acción de colapsar exploración cierra también los subnodos de la perspectiva activa; las fichas seleccionadas por Luna permanecen seleccionadas. No hay llamadas adicionales a la IA por expansión, ni se permite consultar un ID de presentación con Cypher.

## Instalación

Desde la raíz del repositorio, con el incremento anterior instalado:

```powershell
git apply --check agora-n1u22.2-faq-desplegables.patch
git apply agora-n1u22.2-faq-desplegables.patch
node --test public/scripts/check-n1u22.2.mjs
```

Recargar con Ctrl+F5 (reiniciar Express si fuera necesario por el modo de despliegue). No hay variables de entorno ni dependencias nuevas. El estado del visor de cierre de Paseos muestra N1-U.22.2 tras cargar Cytoscape; el encabezado general de Paseos no cambia.

## Protocolo de comprobación local

- Realizar y cerrar un paseo que incluya el núcleo n04. Desplegar las fichas relacionadas con la pregunta. La ficha Felicidad debe presentarse por su rótulo corto.
- Seleccionar esa ficha y desplegar sus seis subnodos (botón o doble clic); verificar comentario y referencia de «Actividad y virtud» (1098a16–18).
- Abrir ficha completa y seleccionar el paso indicado para leer griego y castellano. Volver al paseo y colapsar; no deben desaparecer las otras fichas o caminos registrados.
- Seleccionar fichas con IA (Luna) y probar la expansión en esa perspectiva; no deben aparecer fichas no seleccionadas. Alternar ambas perspectivas y comprobar los estados independientes.
- Probar el teclado/índice de elementos, arrastre, encuadre, colapso general, tema claro y oscuro. Verificar que los IDs de presentación no ofrecen consultas Cypher y que la evaluación de la selección no los cuenta como nuevas fichas.
- Comprobar un paseo sin catálogo editorial compatible: el comportamiento anterior se conserva.

## Validación realizada y límites

Nueve pruebas unitarias pasaron con datos de prueba. Los 38 comentarios/apoyos se localizaron en los tres JSON reales del commit remoto. Los 14 bloques originales del parche se cotejaron por huella con sus rangos correspondientes de GitHub. Aplicación y reversión comprobadas sobre archivos reconstruidos por bloques exactos. No se pudo clonar el repositorio en este entorno (DNS sin acceso a GitHub); no se ejecutaron las regresiones completas ni el visor real, y no se modificó GitHub. El piloto no cambia todos los grafos del Lab: la extensión a otros visores queda para consolidación. Los rótulos manuales deberán revisarse editorialmente; no se presentan como citas de Aristóteles.

## Nota para la revisión general (22.1b.1)

La interacción de Sol compartida por el editor demuestra que la ronda de intérpretes funciona: se recuperan fichas y párrafos reales. En la pregunta sobre deseo/decisión, el subgrafo de la sabiduría incluye `w_instrumento` y `w_principios`, pero solo se lee el §14 de Owens y dos párrafos de Berti; la respuesta no explicita esas contribuciones. En la última repregunta se recuperan `e_delta`, `e_estatico` y, como vecino, `e_teleute`; la respuesta sí usa §§12,19,20 de Owens y distingue naturaleza de nacimiento, pero apenas desarrolla la relación entre naturaleza propia y fin que propone la ficha vecina. Esto sugiere dos problemas que no se reducen necesariamente al tagueo: pertinencia en la selección de párrafos y articulación de las capas de lectura propia con las fuentes originales. Revisar la expansión semántica, las remisiones de vecinos y la selección por pertinencia; evitar obligar a incluir comentaristas o añadir un prompt rígido al maestro. Conservar la distinción entre tesis del intérprete, lectura propia e hipótesis. También revisar la latencia (las tres pruebas con Sol xhigh registran 103–187 s por turno), y las referencias cruzadas entre turnos; no reabrir este incremento ahora.

## Próximo paso

22.3 — Evaluación de la experiencia filosófica y conversacional. Después: trayectos temáticos (22.4), curaduría de navegación (22.5), revisión integral de todos los experimentos antes del Libro II. Herramientas para agentes (MariaDB/Google Docs) y línea Empédocles–phúsis–Colli siguen registradas.
