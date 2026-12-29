# Ágora · M2.7a.4 · Formación del deseo

**¿Cómo llega el alma a desear lo que reconoce como noble?**

El §33 atribuye al alma el sentir placer. La ficha explora si ese placer podría despertar el deseo de unirse a lo noble realizándolo, y si aprender a amar lo noble podría transformar lo que nos da placer. La reciprocidad entre la formación del deseo y el desarrollo del λόγος permanece abierta. También queda abierta la manera de reconocer lo noble.

## Instalación

Extraé la carpeta m27a4 en la raíz de aristopen, junto a m22a, m22b, m22c y m23b. Usá la instalación habitual de Node con registerHooks (probado con Node 24) y MariaDB en funcionamiento. Base del cliente M2.7a.3, rama updating, revisión 546f2df. La última revisión esperada del documento del corpus es la de M2.6d (d3fadf51…). Las tablas editoriales de paseos son independientes.

Primero simulá desde la raíz. Este comando solo lee.

```sh
node m27a4/migracion.mjs --check
```

Si termina con «Comprobación correcta», detené la aplicación Node, dejá MariaDB activa y evitá ediciones simultáneas. Aplicá y comprobá de nuevo.

```sh
node m27a4/migracion.mjs --aplicar
node m27a4/migracion.mjs --check
```

Reiniciá el servidor habitual, recargá la página con Ctrl+F5 y, en otra terminal, ejecutá la verificación local.

```sh
node m27a4/migracion.mjs --app
```

## Recorrido de comprobación

1. En Educación, abrí «Educar el deseo» y desplegá «Formación del deseo · Ficha de estudio». Revisá el problema, la primera respuesta, el ejemplo de la palestra y la nueva dificultad.
2. Desplegá las dos hipótesis. Las tres articulaciones reúnen trece proposiciones con referencias griegas. Se distingue entre paráfrasis, interpretaciones e hipótesis. En la red de fichas, compará las dos funciones de «Formación del oyente».
3. En la guía de entidades del Playground, buscá «Formación del deseo · Seis consultas guiadas». CONSULTAS.md contiene las consultas y el número de filas de referencia.
4. En «Deseo y razón» seleccioná cada flecha. A la participación se añaden la oposición, la obediencia, la posibilidad de persuasión y la concordancia. Queda por investigar si el contraste entre caracteres permite reconstruir una sucesión pedagógica.
5. Revisá los once interrogantes. Se conserva la pregunta sobre la participación y se agregan diez, tres en Caminos del argumento y siete en Formación humana. El total del Libro I pasa de 114 a 124 pendientes.

## Qué se modifica

La ficha, las articulaciones y los interrogantes se guardan en el documento editorial del Libro I en MariaDB. Se agregan cuatro tipos y cuatro relaciones de n16 en las tablas contextuales existentes. El instalador actualiza diez módulos del cliente y agrega formacionDeseo.js. El texto bilingüe, las tablas de paseos y los recorridos ya publicados se conservan. Un recorrido publicado que use su propia copia del texto puede diferir del paso del piloto de Educación.

## Respaldo y reversión

El respaldo privado de esta instalación se guarda en ~/.agora/respaldos. Conservá el respaldo y usá la misma ruta del proyecto, usuario y base. La aplicación comprueba la revisión, los archivos y la relectura de las escrituras antes de confirmar la transacción.

Con el servidor detenido, para volver a M2.7a.3 antes de efectuar otras ediciones, ejecutá lo siguiente.

```sh
node m27a4/migracion.mjs --revertir
node m27a4/migracion.mjs --check
```

Tras revertir, el control debe indicar «simulada». Si se interrumpe la instalación, mantené el servidor detenido, ejecutá --check y revisá el estado antes de completar o revertir. Si el programa detecta diferencias de revisión o de archivos, conservá los cambios y el mensaje de diagnóstico.

