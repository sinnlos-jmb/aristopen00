# Ágora · N1-U.21.2a — Memoria editorial de Paseos

## Alcance

Primer incremento de la memoria compartida. La interfaz de Paseos permanece en 21.1; el selector de reutilización llega en 21.2b. No se almacena todavía un recorrido personal, ni se implementan proveedores nuevos, PDF, grafo o enigmas. No hay escrituras remotas ni cambios en MariaDB realizados por el asistente.

Base: rama `updating`, `src/llm/gateway.js` blob `f81622e7e9d71d8ecc9d67581f85839d76826ab7`, `src/llm/semanticDialogue.js` blob `ce245adc1cbe8eb2873a48796c41a11b375118ec`, `public/js/lab/paseos.js` blob `65c3347a9ae067292884e7f5e7a32bb5dfcdb9d5`. El catálogo semántico activo sigue siendo el del Libro I. No se cambian traducción, tagueo ni relaciones.

## Instalación (en tu instalación local)

1. Extraer el ZIP en la raíz de `aristopen` (donde está `.git`). Ejecutar en una terminal:

   ```bat
   git apply --check agora-n1u21.2a-memoria-paseos.patch
   git apply agora-n1u21.2a-memoria-paseos.patch
   ```

2. Hacer un respaldo de la base configurada en `DB_NAME`. En el cliente habitual de MariaDB seleccionar esa misma base (comprobar `SELECT DATABASE();`). Abrir y ejecutar **solo** `sql/migrations/20261129_paseos_memoria.sql`. El script crea `paseo_explicaciones` si no existe, sin modificar ninguna tabla previa. No ejecutar el archivo de `sql/rollback/`. Comprobar `SHOW CREATE TABLE paseo_explicaciones;` y `SELECT COUNT(*) FROM paseo_explicaciones;`. La tabla estará vacía si es nueva. No se aplica automáticamente al arrancar Express.

3. En el archivo de configuración de entorno que ya utiliza Express, añadir `AGORA_PASEO_MEMORY_ENABLED=1`. No modificar las claves del proveedor ni subirlas a GitHub. La memoria está deshabilitada por defecto, separada de `AGORA_LLM_AUDIT_ENABLED`. Reiniciar Express y recargar con Ctrl+F5. Se guardarán las generaciones editoriales completas a partir de entonces; no se importa automáticamente el registro previo.

4. Pruebas automatizadas (desde la raíz):

   ```bat
   node --test public/scripts/check-n1u21.1.mjs public/scripts/check-n1u21.2a.mjs
   ```

   Estas pruebas no llaman a proveedores reales ni escriben en la base activa. Requieren las dependencias habituales para cargar la pasarela completa. No usar `AGORA212_FIXTURE=1` al comprobar la instalación completa.

## Prueba manual A — Generación y almacenamiento

1. Entrar en **Laboratorio → Experiencias filosóficas → Paseos · recorridos guiados**. El encabezado seguirá indicando `N1-U.21.1 · piloto`: no se ha cambiado la vista.
2. Asegurarse de estar en modo IA. Si aparece `Usar IA`, pulsarlo. Elegir **La felicidad**. Esperar la explicación a `¿Qué constituye el bien humano?`. Si no queda cupo, no se puede crear una nueva explicación hasta disponer de cupo; la lectura editorial no genera ni almacena una explicación IA.
3. Una vez que termine, ejecutar en el cliente de MariaDB:

   ```sql
   SELECT id, tipo_paso, nucleo_destino, pregunta, proveedor, modelo,
          estado_editorial, creado_en
   FROM paseo_explicaciones
   ORDER BY id DESC LIMIT 10;
   ```

   Esperado: al menos una variante con `inicio`, `n04`, la pregunta anterior, proveedor `openrouter`, modelo real y estado `propuesto`. Una respuesta incompleta o con `finish_reason` distinto de `stop` no se almacena. Si ya existe una variante idéntica, no se crea otra fila. Si falla la escritura, la respuesta sigue visible; consultar el log de Express sin publicar credenciales.

4. Opcional: pulsar **¿Depende de la suerte?**. Esperado: una fila `guiado` con `nucleo_origen=n04` y `nucleo_destino=n08`. No es necesario para comprobar la reutilización inicial.

## Prueba manual B — Recuperación sin IA (sin cambiar de experimento)

Todavía no hay botón para recuperar una variante en Paseos. Abrir una terminal en la raíz del proyecto, con Express funcionando, y ejecutar:

```bat
node public/scripts/probar-memoria-paseos.mjs
```

Si la app usa otro puerto, pasar el origen que se utiliza en el navegador (sin hash): `node public/scripts/probar-memoria-paseos.mjs http://localhost:3001`. El script crea su propia sesión de diagnóstico y no hereda el cupo del navegador. No solicita una generación; usa `semanticReuse: true` y la pregunta editorial de felicidad. Esperado: `Cupo antes y después: 6 → 6` en una sesión nueva, `Variante ...`, respuesta almacenada, número de fuentes reconstruidas y `OK: recuperación sin generación.` Un 404 significa que todavía no existe variante compatible. No hay fallback automático al proveedor. Un 503 indica memoria deshabilitada o indisponible. Un 409 indica revisión/texto incompatibles; revisar la instalación y no cambiar el hash para forzar un resultado.

## Contrato de almacenamiento y lectura

- `paseo_explicaciones`: variantes de inicio y transición dirigida, no sesiones ni paseos personales. Clave de contexto derivada de pregunta y consulta canónicas, origen/destino, revisión del corpus, SHA-256 del texto y del expediente reconstruido, revisión del catálogo y versión de prompt. El SHA del expediente permite detectar cambios en las relaciones y justificaciones aun si el corpus y su hash textual no cambiaron. Se adopta `agora.llm.semantic.v2/paseo.v1`; al cambiar el prompt, incrementar esa versión.
- Pregunta y consulta deben coincidir exactamente con una de las entradas `PASEO_THEMES` o una transición registrada; el servidor reconstruye el contexto. No se publican preguntas libres ni antecedentes, ni se admiten fuentes o respuestas suministradas por el cliente. El registro preexistente `llm_interacciones` tiene política independiente; si su auditoría está habilitada, puede registrar preguntas libres. Esta migración no modifica dicha política.
- Estado `propuesto` inicial; `aprobado` y `retirado` son estados editoriales manuales. La recuperación privilegia aprobadas y luego propuestas, desde las más recientes, nunca retiradas. Se comprueban hasta diez variantes y se devuelve la primera compatible. Una generación idéntica no resucita una variante retirada. La validez de las citas y la integridad del registro no certifican el contenido filosófico. El estado debe mostrarse explícitamente en 21.2b.
- No se duplican los pasajes bilingües en MariaDB. Se conserva el mapa de identificadores de párrafo y etiquetas canónicas; la respuesta y ese mapa forman parte de la huella de variante. Al recuperar se reconstruyen los textos y se reasignan `[E...]` de modo simultáneo a la sesión actual. No se muestran variantes con citas inválidas o fuentes incompatibles.
- `POST /api/llm/chat`: opción `semanticReuse:true` solo con `mode:'semantica'`, `semanticPresentation:'paseo'`, `semanticQuery` manual, `question`, `revision`, `semanticHash`, `requestId`, sin `semanticPreviousId`. La respuesta incluye `reused`, `memoryId`, `memoryState`, `provider`, `model`, `graphTrace`, `sources`, `remaining`, `usage:null`. No requiere clave, no reserva cupo, no planifica con IA, no registra el resultado como antecedente conversacional de la sesión. Se aplica el límite de seguridad de solicitudes por conexión. Una lectura no se convierte nunca en generación. La interfaz posterior no enviará `semanticPreviousId` apuntando a una respuesta reutilizada.
- La generación normal conserva el flujo existente, salvo que tras validar citas intenta almacenar la variante compartida si está habilitado. `memoryStored` indica si se guardó o ya existía. Si MariaDB falla, no se pierde la respuesta; se registra un error técnico sin incluir texto ni claves. La auditoría sigue independiente. Sin memoria habilitada no hay acceso a la nueva tabla.
- Por ahora la selección es determinista, no un sorteo de variantes; variedad y preferencia del usuario se abordarán en 21.2b. No hay un panel de aprobación ni políticas de retención implementadas. Los cambios de revisión del corpus invalidan conservadoramente variantes de la revisión anterior, aun si sus pasajes concretos son idénticos. Revalidación editorial selectiva futura, nunca cambio ciego de hashes.

## Reversión

Para desactivar basta eliminar o poner a 0 `AGORA_PASEO_MEMORY_ENABLED` y reiniciar. Si no hay modificaciones posteriores superpuestas: `git apply -R --check agora-n1u21.2a-memoria-paseos.patch`, `git apply -R agora-n1u21.2a-memoria-paseos.patch`. Antes de revertir conservar una copia de la documentación y de cualquier dato creado. La tabla puede quedar intacta sin afectar la app. Solo si se quiere eliminar irreversiblemente el repertorio y ya se realizó un respaldo, ejecutar de manera explícita `sql/rollback/20261129_paseos_memoria.sql` (DROP TABLE). No confundir reversión del código con borrado de datos.

## Plan actualizado — distinción de dos experiencias de cierre

21.2b: elegir generación, reutilización y lectura editorial; indicar procedencia, no consumir créditos automáticamente en caso de ausencia. Guardado voluntario de recorridos personales y su orden en un incremento posterior de persistencia. 21.3: proveedores OpenRouter, DIT.ai y NVIDIA; configuración de costos y disponibilidad. 21.4: grafo Cytoscape derivado de los pasos y propiedades versionadas de las aristas efectivamente recorridas. 21.5: PDF textual con glosario según identidades y sentidos en la knowledge base.

**21.6a — Mini-enigmas de comprensión.** Preguntas acotadas, respuesta unívoca en el contenido efectivamente recorrido. Una respuesta correcta (con posibles formulaciones equivalentes), distractores inequívocos, explicación y evidencia. Pueden formularse con Sol 6.2 y guardarse para reutilización; revisión editorial antes de publicar. No convertir debates filosóficos en preguntas de opción múltiple. Ejemplo de comprensión: «¿Para Aristóteles basta poseer una virtud sin ejercerla?» Se contrasta con el pasaje recuperado; no se mide acuerdo personal con Aristóteles.

**21.6b — Enigma en sentido propio.** Una tensión, contradicción aparente o aporía que abre la interrogación hacia los fundamentos del horizonte: φύσις (phýsis) y τὸ θεῖον (lo divino). No consiste en adivinar una palabra ni se corrige inmediatamente. Se difiere la respuesta: se puede dejar la cuestión abierta, volver a ella o iniciar otro paseo. Ejemplo editorial no aprobado: si la función propia permite indagar lo propio del ser humano y el bien se formula como actividad excelente, ¿cómo puede lo natural orientar una realización que todavía requiere formación y ejercicio? Otro ejemplo: si la felicidad humana es actividad en una vida entera y el principio de los bienes recibe la calificación de divino, ¿en qué sentido se relacionan finitud humana y lo divino sin identificarlos? EN I.7, I.10 e I.12 son puntos de partida; EN X, Física II y Metafísica Λ permanecen horizontes por incorporar. No atribuir a Aristóteles una contradicción textual no demostrada, no forzar la mención de ambos conceptos en cada enigma ni resolver una cuestión ontológica con una coincidencia de tags.

Los dos tipos tendrán contratos separados: comprensión con respuesta y explicación verificables; enigma aporético con tensión, referencias, límites y horizonte, sin campo obligatorio de solución ni evaluación correcta/incorrecta. Sol 6.2 ayudará a formularlos, no a conferir autoridad filosófica; almacenamiento y revisión editorial diferenciados. 21.7: consolidación pública y sidebar; después revisión exhaustiva del Libro I a partir de los ajustes de traducción antes del Libro II.

## Validación de esta entrega

Se reconstruyeron seis módulos base a partir de los parches anteriores y se comprobaron los hashes de los archivos contra GitHub. Los cambios en `gateway.js` proceden de los fragmentos exactos de la rama: no se dispuso de un clon completo. Pruebas ejecutadas: 11 unitarias nuevas y 9 regresiones (20 satisfactorias); quedaron pendientes la prueba de integración con la pasarela completa y la comprobación opcional del catálogo instalado. Las pruebas utilizaron módulos reales de reconstrucción de evidencias y un doble de MariaDB. No se ejecutó la migración en una instancia MariaDB ni se llamó a OpenRouter. El diagnóstico local debe confirmar la instalación y el consumo cero. No hay cambios remotos.
