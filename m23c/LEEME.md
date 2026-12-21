# Ágora · M2.3c.1 · EN I.7 §27 · n04

Incremento de la revisión de ψυχή sobre M2.3b verificada. Requiere el proyecto que ya ejecuta M2.3b, su configuración local, las migraciones previas y Node 22 o posterior. Conservá todos los archivos de esas migraciones.

## Paso 1 · Simular

Extraé el contenido del ZIP en la raíz de aristopen. Deben quedar juntos m23b.mjs, m23c.mjs y la carpeta m23c. Si Windows creó una carpeta intermedia, mové su contenido a la raíz. Desde allí ejecutá solo

```sh
node m23c.mjs --check
```

El control abre una transacción de lectura y calcula la proyección en memoria. Debe terminar con «M2.3c.1 COMPATIBLE · simulación correcta» y «Solo lectura. Sin modificaciones.». Ante una diferencia, conservá la salida y detenete. La revisión de partida empieza por fa5d1bb3.

## Paso 2 · Aplicar después de confirmar el paso 1

Detené la app y los procesos de edición durante la escritura. Conservá un respaldo habitual de la base. La migración también guarda una copia privada de los valores que cambia y del archivo del servidor en la carpeta .agora/respaldos del usuario. No subas esa copia al repositorio.

```sh
node m23c.mjs --aplicar
node m23c.mjs --check
```

La salida final debe decir «M2.3c.1 YA APLICADA · comprobación correcta». La revisión prevista comienza por 86b5e1e9. El segundo control usa la información reconstruida desde las tablas. Repetir la aplicación con esa revisión deja todo igual.

## Paso 3 · Verificar la aplicación

Reiniciá Ágora, recargá el navegador sin caché y ejecutá

```sh
node m23c/verificar-app.mjs
```

El verificador consulta el servidor local configurado. Comprueba la revisión del texto, las anclas bilingües, las evidencias, los sentidos, las relaciones, el laboratorio y las proyecciones de Playground y Árboles. Al abrir n04 → actividad del alma, comprobá la conclusión de 1098a16–18 y el comienzo del pasaje siguiente «y además en una vida entera». En n01 se conserva la asignación anterior.

## Reversión

Con la app detenida y la misma copia privada, usá `node m23c.mjs --revertir` únicamente si querés regresar a M2.3b. Verificá con `node m23b.mjs --check` y reiniciá. Los verificadores anteriores corresponden a sus respectivas revisiones. Si se interrumpe la conexión al confirmar, mantené la app detenida y ejecutá primero `node m23c.mjs --check`. Ante «Proyección instalada con la base aún en M2.3b» podés completar la aplicación o restaurar el archivo con la reversión. Conservá el respaldo original.

## Alcance

Se actualizan cuatro documentos ya existentes, el ancla castellana y la introducción de 1098a16–18 y el campo sentido_clave de ma0010. Los cambios SQL se validan dentro de una transacción. El archivo src/labo/edicion-m1.js se ajusta por separado con reemplazo local y admite las dos ediciones durante la transición. No se modifica el esquema. El ZIP no incluye la base, documentos de Drive, credenciales ni HTML autónomo.

La simulación de desarrollo usó una copia de prueba con adaptador SQLite y un servidor HTTP local. La comprobación del paso 1 debe realizarse sobre la instalación MariaDB de destino.
