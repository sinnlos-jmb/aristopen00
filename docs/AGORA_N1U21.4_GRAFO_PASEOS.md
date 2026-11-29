# Ágora · N1-U.21.4 — Grafo del paseo recorrido

## Alcance

Cierre voluntario de un Paseo en el Laboratorio. No hay generación, consulta adicional al proveedor, cambio del cupo, escritura en MariaDB ni migración. Se conservan las modalidades, el selector de 21.3c y las fuentes originales. El botón **Concluir paseo y ver el grafo** aparece una vez completado al menos un paso, si no hay una solicitud pendiente ni una revisión inválida. Un paso fallido o cancelado no entra al grafo.

Cada pregunta recorrida tiene identidad propia (`paso-1`, etc.), incluso si comparte núcleo con otra pregunta. Las aristas siguen el orden real. Las guiadas conservan el tipo exacto de la transición del catálogo, la dirección, pregunta, justificación, voz, estado, orientaciones y, si existe, la nota editorial. El título visible es el movimiento editorial registrado o, si no existe, el tipo de transición original. Una pregunta libre se muestra con arista discontinua, sin atribuirle un tipo semántico. Los horizontes pendientes no se convierten en pasos ya recorridos. Las relaciones no constituyen deducciones demostradas.

Al seleccionar un nodo se muestra la explicación original, sus fuentes y procedencia, el núcleo focal, su formulación, límite, función argumentativa y manifestaciones (conceptos y sentidos). Las referencias del núcleo son anclas, no citas literales del texto completo. El panel conserva las fuentes bilingües del turno con sus etiquetas. El mapa no inventa conceptos a partir del texto generado.

El modelo `agora.paseo-graph.v1` se deriva del historial existente y de la revisión activa cargada. Vuelve a comprobar los pasos, la secuencia editorial, las trazas y las fuentes. El historial se mantiene durante la visita; **Retomar este paseo** vuelve al mismo punto. **Elegir otro tema** descarta el recorrido actual. No hay almacenamiento de recorridos completos, PDF, glosario ni enigmas en esta entrega. Se deja el objeto del grafo separado del visor para la próxima exportación.

## Instalación

Base: rama `updating`, vista 21.3c con SHA Git `2c1d5469c02a6aefd809ff6d11a478d2e06ce183`. Extraer el ZIP en la raíz del proyecto y ejecutar:

```
git apply --check agora-n1u21.4-grafo-paseos.patch
git apply agora-n1u21.4-grafo-paseos.patch
node --test public/scripts/check-n1u21.4.mjs public/scripts/check-n1u21.1.mjs public/scripts/check-n1u21.2a.mjs public/scripts/check-n1u21.2b.mjs
```

No modificar `.env`, dependencias de proveedores ni MariaDB. Recargar con Ctrl+F5. El visor utiliza el cargador existente `public/js/lab/cytoscapeLoader.js` y el recurso local `/vendor/cytoscape.min.js` de Ágora. Si falta esa biblioteca, seguir las instrucciones de `docs/LAB_VISOR_GENERICO_V1.md`; la lista de preguntas/aristas seguirá disponible sin ella. No se incluye otra copia de Cytoscape ni se usa CDN nuevo.

## Prueba A · Recorrido sin IA (0 generaciones)

Laboratorio → Experiencias filosóficas → Paseos · recorridos guiados. Encabezado `N1-U.21.4 · piloto`. Elegir Lectura editorial, anotar el cupo y seleccionar El sentido de nuestras acciones. Pregunta inicial: «¿Para qué sirve la felicidad?». Elegir «¿Cuál es nuestra actividad propia?» y «¿Qué significa realizarla bien?». Pulsar Concluir paseo y ver el grafo.

Resultado: tres nodos en orden, dos aristas. La primera `n06 → n02` tiene título `Retorno a una distinción`, tipo `abre`, justificación «Determinado el estatuto del fin, falta precisar en qué consiste.», voz `nuestra`, estado `propuesto`, orientaciones `principios, praxis`. La segunda `n02 → n03` tiene tipo `precisa`, justificación «La función necesita la determinación de su realización excelente.» Seleccionar un nodo, desplegar Leer los pasajes y comprobar español/griego. Seleccionar aristas y comprobar detalles. El cupo no cambia. Los datos de las transiciones se comprobaron en el catálogo de GitHub.

## Prueba B · Retomar y cerrar otra vez

Pulsar Retomar este paseo. Deberían seguir los mismos tres pasos. Elegir «¿Qué constituye el bien humano?» si está disponible. Concluir: cuatro nodos, tres aristas. La arista `n03 → n04` lleva tipo `fundamenta_parcialmente`, no una deducción completa. Pulsar Elegir otro tema: desaparece el recorrido anterior. Probar cierre de un único paso, sin aristas.

## Prueba C · Recorrido mixto (solo si deseás usar IA)

Usar reutilización y/o generación con Luna/Terra. Después de dos continuaciones guiadas hacer una pregunta propia. Concluir. Verificar que la pregunta libre es un nuevo nodo aunque mantenga el núcleo focal; su arista discontinua indica continuidad del recorrido, no una relación del catálogo. Verificar que las citas y el proveedor original se conservan. Cerrar o retomar no consume cupo. Si falta Cytoscape, comprobar la lista navegable mediante Tab y Enter. Abrir otro experimento y regresar: no persiste el recorrido.

## Validación realizada

- 9 pruebas nuevas Node: secuencia, fuentes, trazas, preguntas libres, combinación de modalidades, integridad de IDs, ausencia de mutaciones y cierre vacío.
- 30 regresiones Node superadas; 2 omitidas (catálogo instalado y pasarela completa).
- 7 comprobaciones Chromium en un montaje aislado con Cytoscape 3.33.1 real disponible localmente, datos de grafo y dependencias de presentación simulados: render, detalles de nodos y aristas, teclado, alternativa sin biblioteca, destrucción y reapertura, ancho móvil 375 px. No se probó el enrutamiento completo de Ágora ni su biblioteca instalada.
- Vista base comprobada por hash de GitHub. Parche aplicado y revertido en copia local reconstruida de los módulos relevantes. No se ha modificado GitHub, MariaDB ni llamado a IA. Prueba manual con la instalación completa pendiente.

## Próximos incrementos

21.5 PDF con texto y glosario canónico; 21.6a mini-enigmas de comprensión con respuesta unívoca; 21.6b enigmas aporéticos con respuesta diferida y horizonte phýsis/theîon (Sol); 21.7 consolidación pública. Sigue pendiente la evaluación comparativa Luna/Terra y la validación editorial de las explicaciones propuestas. No almacenar un segundo grafo separado por ahora: al implementar persistencia de paseos, conservar el orden de pasos y la identidad/versión de las transiciones; considerar instantáneas para reproducir recorridos antiguos tras cambios del catálogo.
