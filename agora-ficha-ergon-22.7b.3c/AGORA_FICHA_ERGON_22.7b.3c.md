# Ágora · 22.7b.3c — Ficha comparativa del argumento del érgon

Base comprobada en GitHub: `sinnlos-jmb/aristopen00`, rama `updating`, commit `ecb2ac98c3787a7a2151742df260509ffab06e54`. Incremento posterior a 22.7b.3b, validado localmente por el usuario. Solo lectura; no se modifica el remoto, MariaDB, el texto, el tagueo, las fichas publicadas ni los catálogos proposicionales anteriores.

## Decisión editorial

Una ficha es una unidad hermenéutica que integra articulaciones, núcleos de referencia, fundamentos y otras fichas, sin confundirse con ninguno de ellos. La ficha principal `ficha.ergon.comparativa` organiza tres subfichas propuestas: nuestra reconstrucción textual, Gómez-Lobo (descripción y valoración), Achtenberg (función y consumación). Las interpretaciones son nuestras elaboraciones sobre las reconstrucciones parciales de 22.7b.3b. No se efectúa una nueva lectura exhaustiva de los artículos en este incremento: se reutilizan las referencias ya verificadas en esa etapa. No se atribuyen nuevas proposiciones a los autores, ni se crean equivalencias, contradicciones o inferencias entre voces. No se incluye el enlace privado de Drive.

Se conserva íntegra la reconstrucción abierta de 1098a8–16: no se infiere p04 de p03 ni se importan automáticamente las premisas de un comentarista a nuestra lectura. Las determinaciones del bien humano (virtud completa en una vida entera) permanecen en `prop.ergon.p04` y sus dos evidencias de n04. Se conserva el condicional de p03. La comparación de los recortes de Gómez-Lobo (III, A1–B2) y Achtenberg (silogismo y completitudes) no equivale a reconstruir ambos artículos completos. El horizonte de naturaleza, potencia, disposición y actividad se mantiene abierto; las partes del alma, la actividad contemplativa y lo divino son direcciones ulteriores, no conclusiones.

## Modelo y proyección

- `ficha-ergon-comparativa.json`: cuatro fichas locales, tres observaciones comparativas propias, tres preguntas de comprensión con opciones unívocas y tres interrogantes abiertos (uno formulado como enigma de investigación). Todas las observaciones y preguntas remiten a identidades existentes en la red. Los IDs nuevos son locales y propuestos.
- `ergonComparativeSheet.js`: `buildErgonSheet({data,argument,base})` recibe modelos previamente verificados por los loaders de 3a-r2 y 3b, comprueba la revisión y huella, identidades, composición, procedencia, cobertura de articulaciones y referencias de examinación. No copia ni modifica proposiciones, núcleos o lemas. Para este piloto asigna cada articulación a una subficha de su propia procedencia; no es una prohibición general de reutilizar articulaciones en otras fichas. La raíz agrupa las tres voces sin producir una cuarta interpretación atribuida a un autor.
- Proyección: 31 nodos con todo desplegado (4 fichas, 5 articulaciones, 13 proposiciones, 2 núcleos de referencia n02/n04, 7 nexos), 32 conexiones estructurales y 15 entradas/salidas dirigidas de nexos. Las relaciones estructurales no son inferencias. Cada nexo posee identidad compuesta por articulación e ID local; el nexo del silogismo de Achtenberg conserva ambas premisas como apoyo conjunto. No se crean dos inferencias binarias. Los demás nexos conservan su tipo y justificación. Las conexiones dirigidas solo se muestran cuando la articulación está desplegada y todos sus extremos están visibles. La reconstrucción abierta no tiene nexos.
- `projectErgonSheet` mantiene los nodos compartidos mientras exista un camino estructural abierto. `revealErgonNode` abre la rama mínima necesaria para seleccionar un destino de la ficha o de la examinación sin cerrar otras ramas ni ajustar la cámara. El visor de educación acepta un proyector, rótulos y estilos adicionales; los valores por defecto conservan su comportamiento original. Reutiliza `educationSheetViewport.js`, el cargador local de Cytoscape y los estilos confinados a `.education-integrated`.

## Interfaz

Laboratorio → Investigación y diálogo → Ficha comparativa · argumento del érgon (`/#/lab/ficha-ergon`). También enlace desde Argumentos y explicaciones. Cuatro solapas internas:

1. Ficha comparativa: interpretación principal, tres subfichas, comparación con referencias inspeccionables. Los textos comparativos son nuestros.
2. Red de fichas: raíz y subfichas al abrir; desplegar/retraer mediante doble toque o controles accesibles. Inspector de fichas, articulaciones, proposiciones, nexos y núcleos. Reutiliza el árbol sintáctico de 3a-r2; una ocurrencia muestra identidad léxica. Apoyos bilingües y localizadores de los intérpretes. Roles locales en las conexiones de pertenencia; nexos como nodos intermedios. Los rótulos largos se abrevían en el grafo, con formulación completa en el inspector. Lista navegable disponible incluso si falla Cytoscape. Zoom, pan y arrastre conservados durante expansión/contracción y al cambiar de solapa; primer fit solo al abrir por primera vez, luego únicamente mediante Centrar grafo. Referencias de la lectura abren ramas sin centrar automáticamente.
3. Examinación: tres mini-enigmas de comprensión con devolución y referencias a la red. No certifican dominio filosófico, no envían datos a un modelo y no guardan notas o resultados de forma permanente.
4. Interrogantes: phúsis/excelencia, vida entera, razón y virtud. Enlaces a sus fundamentos; campo de elaboración personal voluntario. Respuestas abiertas, sin evaluación automática. Estado de examen y notas en memoria mientras dure el montaje de la ficha, también durante cambios de solapa. Se pierden al abandonar la ruta o recargar. No se crean notas en el archivo personal existente.

## Archivos

Cuatro nuevos: `public/lab/ficha-ergon-comparativa.json`, `public/js/lab/ergonComparativeSheet.js`, `public/js/views/labErgonSheetView.js`, `public/scripts/check-ergon-comparative-sheet.mjs`.

Cuatro modificados: `public/js/lab/labCatalogGroups.js`, `public/js/views/lab.js`, `public/js/views/labArgumentView.js` (loader compartido y enlace a la ficha), `public/js/lab/educationSheetNetworkView.js` (parametrización, defaults históricos preservados). Sin nuevas tablas, sin cambio de API, sin Cypher ni LLM.

## Instalación desde la raíz del repositorio

Descomprimir `agora-ficha-ergon-22.7b.3c.zip` y ejecutar:

```bash
node agora-ficha-ergon-22.7b.3c/instalar-22.7b.3c.mjs
git apply --check agora-ficha-ergon-22.7b.3c.patch
git apply agora-ficha-ergon-22.7b.3c.patch
```

El instalador verifica 24 hashes Git de base y dependencias (acepta CRLF solo si su normalización coincide), 15 sustituciones únicas secuenciales y la inexistencia de los archivos nuevos. En un repositorio temporal genera el parche, valida sintaxis/JSON, ejecuta pruebas y comprueba las rutas. Comprueba además `git apply --check` en la copia real antes de escribir el parche. No modifica archivos de aplicación. Ante una incompatibilidad no forzar ni cambiar hashes: informar el error exacto. En la copia real ejecutar:

```bash
node --test public/scripts/check-ergon-comparative-sheet.mjs public/scripts/check-argument-pilot.mjs public/scripts/check-proposition-pilot.mjs public/scripts/check-education-sheet-viewport.mjs public/scripts/check-lab-unification.mjs
```

## Validaciones realizadas y límites

- 16 nuevas pruebas (14 de modelo/proyección y 2 del visor compartido con dobles DOM/Cytoscape); 12 de argumentos, 22 léxicas/proposicionales y 7 de cámara/visor de educación: **57/57** ejecutadas con Node v22.16.0. Fixture documental sintética con identidades y anclas reales, no una instantánea completa de MariaDB.
- 15 sustituciones comprobadas secuencialmente contra los cuatro archivos reales de GitHub en el commit base. Verificación de hashes de dependencias recuperadas de los ZIP previos.
- Instalador completo ejecutado sobre repositorio de prueba. De los 24 archivos base, 16 tenían exactamente los hashes del commit; para los ocho restantes se usaron dobles mínimos (catálogo de navegación, registro principal lab.js y main.js, catálogo semántico, hoja de estilo, index.html, loader de corpus y comprobador de anclas). Los hashes adaptados se limitaron a la copia de prueba del instalador, nunca a la entrega. Se detectó y corrigió una dependencia indirecta de `educationSheetNetwork.js` (`educationIntegrated.js`) en el conjunto de archivos del instalador. Se generó, verificó y aplicó el parche de prueba y se repitieron las 57 pruebas satisfactoriamente.
- GitHub es accesible mediante conector, pero la clonación directa sigue bloqueada por resolución DNS. No se ejecutaron la aplicación íntegra, pruebas con navegador real, MariaDB, ni la suite completa de regresión del Lab. La apariencia visual final queda diferida según la planificación. No se ha validado formalmente la verdad de proposiciones, corrección de interpretaciones ni validez lógica de inferencias.

## Protocolo manual

1. Abrir el módulo anterior, comprobar sus cinco articulaciones y seguir el enlace nuevo. Leer ficha y subfichas, contrastar referencias. Abrir p04 y verificar los recortes de los momentos III y IV y las dos evidencias de n04. No debe aparecer un nexo inferencial p03→p04.
2. Entrar en la Red, desplegar Achtenberg y sus dos articulaciones. Seleccionar `prop.ach89.menor`: una identidad y dos roles. Retraer una articulación y comprobar que la proposición sigue visible si la otra está abierta. Seleccionar el nexo de su silogismo y comprobar las dos entradas y una salida.
3. Mover nodos, cambiar zoom/pan, expandir y contraer, navegar a otra solapa y regresar: preservar posiciones/cámara. Centrar explícitamente. Comprobar tema claro/oscuro, lista accesible y lectura de rótulos completos en inspector.
4. Seleccionar una ocurrencia léxica, abrir evidencia griega y castellana; para comentaristas comprobar autor y localizador. No debe haber mezclas de voces.
5. Completar mini-enigmas, abrir referencias y volver al examen; comprobar devolución y estado. Escribir una elaboración de un interrogante y cambiar solapa; debe conservarse en ese montaje. Abandonar la ruta y volver: notas y respuestas no persistidas (intencional).
6. Navegar fuera durante carga; no debe montarse una vista tardía. Probar la ficha de educación, especialmente zoom/arrastre/expansión. Correr pruebas de regresión.

## Siguiente incremento

22.7b.4 — Cypher Playground. Diseñar un contrato de proyección consultable común para texto, léxico, sintagmas, proposiciones, articulaciones, nexos, fichas y referencias; empezar con consultas de lectura acotadas y tutorial gradual. No equiparar la arista de pertenencia o el apoyo inductivo con inferencia. Conservar el agrupamiento de premisas. Posteriormente interacción de modelos y memoria, retagueo selectivo del Libro I, repaso integral del Laboratorio y tagueo del Libro II. Chomsky/Fodor quedan como horizonte eventual de largo plazo.
