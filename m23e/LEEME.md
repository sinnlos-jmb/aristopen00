# Ágora · M2.3e · EN I.2 §4

Este paquete continúa la revisión M2.3d verificada en la rama updating. Conservá los módulos de las etapas anteriores. Extraé el ZIP en la raíz de aristopen. Solo se agrega la carpeta m23e.

## 1. Simular

Desde la raíz del proyecto, empezá por este comando de solo lectura.

```sh
node m23e/migracion.mjs --check
```

La revisión inicial debe ser `b502d4d99c127347410d6b5ccd4ad36389a2b8e27b8b94c3bdf3a49f6efc3247`. La simulación muestra el castellano desde «pues aunque» porque la subunidad anterior termina en punto y coma. Controlá la revisión de destino que imprime. Si se detiene, conservá la salida para revisar el problema antes de aplicar.

Se esperan 175 subunidades bilingües, 64 evidencias, 65 vínculos, 75 manifestaciones, 2547 nodos y 6769 aristas. La simulación comprueba el lector, los enlaces de las cuatro preguntas y la sección de Árboles en memoria.

## 2. Aplicar y comprobar

Después de revisar el resultado, detené el servidor de la app y dejá MariaDB en marcha. Evitá ediciones simultáneas.

```sh
node m23e/migracion.mjs --aplicar
node m23e/migracion.mjs --check
```

La aplicación de los cambios crea un respaldo privado en la carpeta .agora/respaldos del usuario, con prefijo M23e-. Guardalo fuera del repositorio. El instalador comprueba las versiones, ajusta public/js/lab/argumentTreeData.js y valida la base dentro de la transacción antes de confirmar. El segundo comando debe mostrar M2.3e activa y la misma revisión de destino que la simulación.

## 3. Verificar la aplicación

Reiniciá el servidor de la app y ejecutá en otra terminal de la raíz del proyecto.

```sh
node m23e/migracion.mjs --app
```

El control compara el módulo JavaScript servido por HTTP local con el instalado y reconstruye la lectura y los grafos con los datos recibidos.

En Árboles, abrí Ejes transversales → Felicidad y tiempo → Preservar el bien de la ciudad (σῴζειν). El pasaje de I.2 §4 debe abrirse al seleccionar la subunidad. Desde allí se puede comparar la cuestión con la blancura en I.6, la golondrina en I.7 y la firmeza en I.10. Ver detalle ofrece un ejemplo educativo y señala el carácter abierto de la interpretación.

En Playground, consultá las preguntas de n15. Se conserva el interrogante anterior sobre la justicia.

```cypher
MATCH (n:Nucleo)-[r:ABRE_PREGUNTA]->(i:Interrogante)
WHERE n.id = 'n15'
RETURN n, r, i
```

## 4. Revertir si fuera necesario

Con el servidor detenido y la misma conexión a MariaDB, usá el respaldo de esta etapa.

```sh
node m23e/migracion.mjs --revertir
```

Si detecta una edición posterior, la migración se detiene. Si se interrumpe durante la confirmación, mantené la app detenida y ejecutá primero el control de solo lectura para determinar qué revisión quedó activa. Si la base volvió a M2.3d pero falta restaurar el archivo, repetí la reversión. Reiniciá la app y verificá la edición anterior con `node m23d/migracion.mjs --app`.

## Decisiones editoriales

- El segundo φαίνεται de §4 queda como «parece». Se elimina «mucho», se mantienen «alcanzar y preservar» y se expresan ambos comparativos en «más noble y más divino». Se ajusta también el resumen de la subunidad.
- La primera evidencia de n15 comprende ahora la concesión, la comparación y los dos infinitivos hasta σῴζειν. La segunda conserva θειότερον. Se mantienen las manifestaciones y los sentidos anteriores.
- La pregunta sobre preservar el bien enlaza el eje temporal con la evidencia y con el enigma sobre duración y bondad. Las otras tres preguntas se refieren al bien de la ciudad, la relación de lo completo con lo divino y la posible conexión con la mejor causa de I.9. Las cuatro se registran como preguntas nuestras pendientes de investigación.
- La migración modifica el texto castellano, el documento editorial, el resumen de la subunidad y una evidencia existente. El archivo editorial.json contiene la propuesta de esta entrega. La aplicación sigue leyendo la edición desde MariaDB.

Se ensayaron la proyección de lectura con datos históricos, el contrato semántico, los enlaces en una proyección parcial de Playground y Árboles, la reconstrucción con escrituras simuladas y la restauración del archivo. Falta validar la instalación local con los controles indicados. Tras cerrar la etapa, retomar φαίνεται en I.5 §12.
