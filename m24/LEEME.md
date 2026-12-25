# Ágora · M2.4 · Cierre del Libro I

Partimos de M2.3s aplicada. La revisión lógica que reconoce el migrador es `bd7267a73fb50cc07736fc5a7da1e8c8309f3e1979d746176741a12abfb37537`. El código de partida es el de la rama updating en 80ca588. Conservá los incrementos anteriores y usá el mismo entorno de Node y MariaDB que para M2.3s.

Extraé el ZIP en la raíz de aristopen. Solo se agrega la carpeta `m24`. Los dos cambios de código de la app se preparan en memoria y se instalan al aplicar. La maqueta de paseos y la comparación de categorías se entregan aparte. Las rutas, la configuración y los contenidos de Paseos no se modifican.

## 1 · Simulación de solo lectura

Con MariaDB disponible, ejecutá desde la raíz del proyecto

```sh
node m24/migracion.mjs --check
```

Esperá «Comprobación correcta» y anotá el hash simulado. Si aparece «DETENIDA», conservá la salida y revisá la causa antes de aplicar. Una revisión, un archivo o un respaldo incompatible interrumpe el proceso.

## 2 · Aplicación

Detené el servidor Node y evitá ediciones concurrentes. Mantené MariaDB en funcionamiento.

```sh
node m24/migracion.mjs --aplicar
node m24/migracion.mjs --check
```

Al aplicar se guarda y comprueba un respaldo en `~/.agora/respaldos` vinculado a la instalación y a la base. Mantenelo privado y fuera de Git. Se comparan los archivos de partida y se controla la revisión antes de confirmar la transacción. El segundo comando debe indicar «M2.4 activa» con la misma revisión simulada.

## 3 · Comprobación con la app

Reiniciá el servidor como de costumbre. Ejecutá

```sh
node m24/migracion.mjs --app
```

La salida esperada es «M2.4 VERIFICADA» tras consultar la app local y comprobar las proyecciones. En Lectura abrí «Cómo leer los signos de esta edición». En Árboles, la actividad de n01 debe seguir accesible desde el concepto y la formulación de n15 debe decir «alcanzarlo y preservarlo».

## Qué se revisa

- Se registra D53 como continuación de D52. Queda abierto el sentido de ἐνέργεια en n01. Se conservan ambas relaciones de fin en contexto y el sentido abierto en n04. Se retira la etiqueta específica de fin en §§1 y 2. Los paralelos de §§16 y 18 y los usos de §§31 y 33 conservan su tratamiento.
- La nota de §1 se vincula con la pregunta existente sobre cómo se llega a obrar como el virtuoso. Se precisa la traducción de βελτίω y αἱρετόν. Se armoniza n15 con σῴζειν.
- Los únicos cambios de redacción castellana afectan al inciso de §3 y a la atribución de §29. Se actualizan las notas y la ficha de tradición con el paralelo de Leyes VI, 753e–754a. Se conserva Hesíodo en §9.
- Si la primera fórmula condicional de §27 queda fuera del recorte, se amplía el ancla inicial y se precisa la final mediante ἀποτελεῖται. La edición griega permanece intacta.
- Se comprueban los dos destinatarios de la misma pregunta en §§50–51. Se preservan las dos referencias de cabecera. No se genera una respuesta nueva.
- Se incorpora la leyenda del lector. Los espacios de los encabezados se conservan en el original y el lector los descarta al interpretar los trece capítulos.

Se esperan 52 párrafos y 175 subunidades en ambas lenguas. Se controlan los intervalos entre recortes, 17 núcleos, 86 evidencias, 87 vínculos, 77 manifestaciones, 38 relaciones y 86 interrogantes pendientes. De las manifestaciones, 48 quedan con sentido asignado y 29 abiertas. La previsión de 2.948 nodos y 8.389 aristas incorpora tres enlaces de sentido retirados y un enlace nuevo a la nota de §1.

## Reversión

Con la aplicación detenida, MariaDB disponible y la revisión M2.4 intacta

```sh
node m24/migracion.mjs --revertir
node m23s/migracion.mjs --check
```

Tras reiniciar el servidor, ejecutá `node m23s/migracion.mjs --app`. La reversión restaura las filas respaldadas y los dos archivos de la app. MariaDB y el sistema de archivos se confirman por separado. Si la conexión se interrumpe durante la confirmación, mantené Node detenido, preservá el respaldo y comprobá el estado con `--check` antes de continuar. No edites manualmente la revisión lógica.

## Alcance de las pruebas previas

Se ensayaron los límites bilingües y la proyección de cambios con una reconstrucción parcial, la escritura y reversión con una conexión simulada, la restauración de los archivos con finales de línea de Windows y el ajuste de n01 sobre los datos de partida de Árboles. El material histórico no reproduce toda la base normalizada. Los controles integrales se ejecutan en la instalación de destino. El cierre técnico depende del resultado de esas pruebas.
