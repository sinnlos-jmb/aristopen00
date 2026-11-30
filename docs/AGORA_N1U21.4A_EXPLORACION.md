# Ágora · N1-U.21.4a — Modal y exploración del paseo

Base: N1-U.21.4 de la rama `updating`. Se verificaron los hashes de los archivos base del visor, vista y CSS contra GitHub. No modifica el servidor, .env, MariaDB, el catálogo ni los proveedores. No requiere nuevas dependencias: reutiliza el cargador local de Cytoscape.

## Modelo de exploración

- El camino original mantiene los pasos y aristas de 21.4. El diálogo nativo ocupa hasta 96% del ancho y 94% de la altura de la ventana, con inspector lateral (inferior en móvil). Escape o Cerrar y retomar devuelve el foco al botón de cierre del paseo.
- Todos los nodos externos están inicialmente colapsados. Seleccionar un paso y Desplegar fichas relacionadas muestra fichas con apoyos exactos del núcleo (obra EN, libro I, unidad, subunidad), y las fichas alcanzadas por una relación de la red editorial N1-U.7 desde ellas, conservando los dos enlaces. No se crean aristas directas ficticias al segundo salto. Las relaciones editoriales pueden recorrerse en ambos sentidos sin invertir su dirección original.
- Los tres catálogos de fichas deben corresponder a la revisión activa y sus apoyos deben ser inequívocos. Ante un fallo se informa y sigue disponible la exploración conceptual. Las fichas tienen identidad única y acceso a su ficha pública, en pestaña nueva. Una asociación por apoyo documental no equivale a inferencia.
- Desplegar conceptos relacionados usa las manifestaciones del núcleo y, desde fichas, tags de sus apoyos. El grafo de conceptos conserva jerarquías, aristas funcionales, identidades por ID y remisiones registradas. Se amplía por vecinos (18 vínculos por página en ramas conceptuales); se distingue documental de semántico. Los vínculos y su procedencia se inspeccionan al seleccionar las aristas.
- Buscar camino hacia φύσις o τὸ θεῖον localiza el concepto por ID o forma griega normalizada y busca un camino de navegación por aristas registradas, no una demostración. No se inventa el fundamento si no hay coincidencia o camino. La identificación es exacta, no por semejanza de textos; si el ID real tiene otra forma, puede requerir un ajuste. Las rutas pueden incluir enlaces documentales y aristas recorridas en sentido inverso.
- Las ramas colapsadas no eliminan un nodo que sigue conectado por otra rama abierta. Colapsar exploración vuelve al camino original. Las coordenadas se conservan mientras el diálogo permanece abierto; no se persiste el grafo en MariaDB ni se exportan recorridos en esta entrega.
- No se llama a ningún LLM para explorar. La consola Cypher seguirá siendo independiente hasta definir cómo transferir identidades y consultas verificadas entre el grafo visual y las consultas de solo lectura. No se habilita ejecución arbitraria de Cypher.

## Instalación

Extraer ZIP en raíz de aristopen y ejecutar:

```
git apply --check agora-n1u21.4a-exploracion.patch
git apply agora-n1u21.4a-exploracion.patch
node --test public/scripts/check-n1u21.4.mjs public/scripts/check-n1u21.4a.mjs
```

Recargar Ctrl+F5. Encabezado N1-U.21.4a · piloto.

## Prueba manual

1. Laboratorio → Experiencias filosóficas → Paseos. Lectura editorial → El sentido de nuestras acciones → ¿Cuál es nuestra actividad propia? → ¿Qué significa realizarla bien? → Concluir paseo y ver el grafo.
2. Modal grande, inicialmente tres preguntas y dos aristas. Arrastrar un nodo; seleccionar la pregunta inicial (también desde el índice). Desplegar fichas relacionadas. Con catálogo activo y coincidencia de 1097a34-b6, debe aparecer la ficha de felicidad, más sus vecinos registrados. Seleccionar una ficha, comprobar título, explicación, referencias y acceso a ficha. Seleccionar una arista y revisar procedencia/dirección. La posición manual del paso debe mantenerse tras expandir/colapsar.
3. Seleccionar un paso y desplegar conceptos relacionados. Seleccionar un concepto, desplegar sus vecinos. Probar ambos botones de búsqueda de fundamento. Si no se localiza el concepto o una ruta, registrar exactamente el mensaje y el ID real del catálogo. La búsqueda no crea relaciones nuevas.
4. Colapsar exploración: solo quedan preguntas y transiciones originales. Escape o Cerrar y retomar paseo: vuelve a la última pregunta. Continuar otro paso, concluir nuevamente. No deben consumirse créditos en toda la prueba editorial.
5. Probar ancho móvil y zoom. Si Cytoscape no carga, usar el índice de preguntas y conceptos, que sigue accesible.

## Validación y límites

11 pruebas Node nuevas superadas (fixtures sintéticos, no catálogo MariaDB real). Comprobación de sintaxis JS y aplicación/reversión del parche contra base reconstruida de los ZIP anteriores y hashes GitHub. No se dispone de una copia completa de la aplicación ni de la base MariaDB activa. La comprobación de Chromium no se completó (bloqueo de navegación y timeout del montaje aislado); no se certifica la interacción visual hasta la prueba local. No se modificó GitHub. No se añade modelo nuevo ni se activa uso compartido de datos API.
