# Ágora · M2.7b.1 · Estudio del §51

## Instalación

Descomprimí la carpeta m27b1 en la raíz de aristopen, al lado de public, src, m27b y los incrementos anteriores. Usá el mismo entorno y la misma conexión a MariaDB que para M2.7b. Las pruebas de desarrollo se hicieron con Node 24. Conservá las carpetas anteriores.

Desde la raíz del proyecto ejecutá el ensayo de solo lectura.

```sh
node m27b1/migracion.mjs --check
```

Cuando aparezca «Comprobación correcta», detené el servidor de la app y dejá MariaDB en marcha. Ejecutá por separado, deteniéndote si aparece un error.

```sh
node m27b1/migracion.mjs --aplicar
node m27b1/migracion.mjs --check
```

Iniciá otra vez la aplicación y verificá lo que sirve el servidor local.

```sh
node m27b1/migracion.mjs --app
```

Recargá con Ctrl+F5. Para correr las cinco pruebas adicionales sin conectarte a la base podés usar `node --test m27b1/pruebas.mjs` antes o después de instalar.

## Dónde leerlo

1. **Lectura → Libro I → XIII → §51 → Notas laterales · 4**. «Aquí» reúne las cuatro notas. «Estudio del §51» abre la hipótesis, el circuito de la formación, los tres pasajes sobre la concordancia y los catorce interrogantes. Desde cada nota, «Ver interrogantes del §51» lleva a su primera pregunta. «Todas las notas» permite buscar también sin acentos.
2. En ese estudio desplegá **El don de Apolo Lýkeios · Enigma en borrador**. Las dos escenas vuelven sobre el pan de la palestra y la víspera del juicio. La máxima y las dos frases son tentativos. El sueño es una ficción del proyecto. Sigue pendiente estudiar a Colli en detalle. La interpretación política del Estado ético también está identificada como nuestra.
3. **Laboratorio → Ficha comparativa · argumento del érgon** (`#/lab/ficha-ergon`). Buscá «Fedro ante el tribunal · Caso nuestro» en la ficha textual y abrí las cuatro notas. El recuerdo interrumpe por un instante la conversación. La pregunta del amigo queda en manos de Fedro y la decisión sigue abierta.
4. **Laboratorio → Ficha filosófica integrada** (`#/lab/ficha-educacion`). Entrá en «Educar el deseo» y desplegá «Formación del deseo · Ficha de estudio». Para releer la escena original del pan, en Paseos abrí «Cierre libro uno → De obedecer a decidir», tercera parada. La edición publicada de Paseos se conserva intacta.
5. **Playground libre** (`#/lab/playground-libre`). En la guía de entidades, buscá «Los catorce interrogantes del §51». Para obtener el grafo, también podés ejecutar

```cypher
MATCH (n:Nota)-[r:ABRE_PREGUNTA]->(h:Interrogante)
WHERE r.estudio = 'I.13 §51'
RETURN n, r, h LIMIT 20
```

En la edición de referencia hay 15 notas y 48 usos. Los 14 interrogantes corresponden a 12 altas y a dos nuevas formulaciones de preguntas pendientes, sobre disentir y sobre la relación entre instituciones y carácter. La red pasa de 129 a 141. Las variantes se leen en r.formulacion. Cada pregunta conserva su identidad. «Dimensión política» organiza la lectura en el panel dentro del eje existente «Formación humana». La formulación del enigma no añade una respuesta evaluable.

## Edición y resguardos

El catálogo del Libro I en MariaDB guarda el estudio, la red de interrogantes y el caso. La edición de notas guarda los usos, la nota sobre el unísono y los temas de búsqueda. Las tres notas que comparte con Educación se leen de su fuente común en educationPilotData.js. Los recortes y la traducción bilingüe permanecen intactos.

Se verifican cuatro archivos de la aplicación, los antecedentes del catálogo y la nota del unísono. Si hay una variante local incompatible, conservá esa variante y revisá la salida antes de continuar. Los respaldos privados se guardan en ~/.agora/respaldos. Se escriben juntos los datos del catálogo y las notas en una transacción. Los archivos se respaldan por separado. Ante una interrupción o una confirmación incierta, mantené detenido el servidor y ejecutá --check. Si reconoce un estado parcial compatible, --aplicar puede completarlo. Evitá ejecutar migraciones o ediciones simultáneas.

A partir de esta versión usá el nuevo instalador para administrar las notas. Exportá a un nombre libre, editá el borrador y validalo antes de publicarlo.

```sh
node m27b1/migracion.mjs --historial
node m27b1/migracion.mjs --exportar borrador51.json
node m27b1/migracion.mjs --validar borrador51.json
node m27b1/migracion.mjs --publicar borrador51.json
```

La opción --restaurar seguida de un número de edición vuelve a publicar solamente notas compatibles con las anclas del estudio. No revierte la migración del corpus. Las tres notas procedentes de Educación se editan en su origen. El borrador de notas permite cambiar sus temas y los motivos de sus vínculos.
