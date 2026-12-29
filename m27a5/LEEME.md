# Ágora · M2.7a.5 · El argumento del érgon

**¿Puede alguien ejercer eficazmente sus capacidades racionales sin ejercerlas noblemente?**

Fedro puede ganar un juicio ocultando que uno de sus argumentos es falso. Corregirse le puede costar la victoria. La escena es nuestra y deja abierto qué significa hablar bien y qué permite juzgar la excelencia de una vida.

## Instalación sobre M2.7a.4

Extraé la carpeta m27a5 en la raíz de aristopen. Conservá las carpetas de las migraciones anteriores, en particular m22a, m22b, m22c, m23b y m27a4. Usá tu versión habitual de Node con registerHooks y MariaDB en funcionamiento. Pruebas locales con Node 24.

Primero simulá la instalación desde la raíz del repositorio. Se leen los datos y se proyecta el cambio en memoria.

```sh
node m27a5/migracion.mjs --check
```

Si termina con «Comprobación correcta», detené el servidor de la aplicación, dejá MariaDB activa y evitá ediciones simultáneas. Ejecutá en orden.

```sh
node m27a5/migracion.mjs --aplicar
node m27a5/migracion.mjs --check
```

Reiniciá la aplicación, recargá la página sin caché y verificá el servidor local.

```sh
node m27a5/migracion.mjs --app
```

Si una comprobación se detiene, conservá la salida completa y revisá el motivo antes de continuar.

## Recorrido de revisión

1. En la ficha comparativa del argumento del érgon, leé el caso de Fedro. Desplegá los once recortes de I.7 §§25–27. El castellano ocupa el 60 % y el griego el 40 %.
2. Alterná A y B. Ambas parten de p03 y conservan el resultado textual p04. A deja en suspenso 1098a12–16. B incorpora p08, p09 y p10. Los corchetes y la formulación histórica de p04 se conservan.
3. Abrí «Ver análisis y evidencia» en p07 y p09. Compará la elipsis del segundo miembro del ejemplo del citarista con la coordinación de «bien y noblemente». Las seis proposiciones p05–p10 son reconstrucciones nuestras.
4. Seguí los nexos de ilustración, reformulación, aplicación y apoyo parcial. La reconstrucción abierta anterior sigue disponible. La ficha textual usa diez proposiciones distintas en cuatro articulaciones. En la comparación completa hay diecinueve proposiciones y siete articulaciones.
5. Examiná las tres determinaciones de p04. La afirmación sobre la actividad del alma según virtud, la condición sobre la pluralidad de virtudes y la vida entera plantean dificultades distintas.
6. En el Playground libre abrí la guía de entidades y buscá «El argumento del érgon · Ocho consultas y tres ampliaciones». CONSULTAS.md reproduce las once consultas. Compará los papeles de n02, n12, n03 y n04 con su ubicación en la unidad. Seguí también la conexión con «Formación del deseo», las dos FAQ y la definición de felicidad.
7. En Interrogantes se reúnen doce preguntas abiertas. Cinco se agregan al catálogo y otras siete se reutilizan, incluidas dos de la ficha comparativa. La pregunta sobre eficacia y nobleza se conserva con su identidad anterior. La hipótesis general queda abierta. Se mantiene aparte el enigma complementario de la ficha comparativa.
8. Revisá en Árboles los cuatro núcleos de referencia y los cinco interrogantes nuevos. El catálogo general pasa de 124 a 129 pendientes.

## Alcance y reversión

La migración actualiza un documento editorial en MariaDB y módulos del cliente. Conserva el texto bilingüe y las tablas de evidencias y manifestaciones. La comprobación contrasta el resultado con la revisión de M2.7a.4, incluidas las consultas de «Formación del deseo».

Antes de escribir se valida un respaldo privado en ~/.agora/respaldos. Conservá ese respaldo y las carpetas de las migraciones. Para volver a M2.7a.4 antes de cualquier edición posterior, detené el servidor y ejecutá desde la misma instalación con MariaDB activa.

```sh
node m27a5/migracion.mjs --revertir
node m27a4/migracion.mjs --check
```

Después reiniciá el servidor. La reversión se detiene si encuentra una revisión posterior o archivos incompatibles.
