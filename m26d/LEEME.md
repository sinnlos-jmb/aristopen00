# Ágora · M2.6d · De obedecer a decidir

Extraé el ZIP en la raíz de aristopen. Solo agrega la carpeta m26d. Conservá los incrementos anteriores. Se parte de M2.6c aplicada y verificada, revisión 9c844e623647fba80ed4ef00000627919dcba6764540e286793a7443eb21517a.

## Comprobación de solo lectura

Desde la raíz del proyecto, con MariaDB disponible y el mismo Node de M2.6c, ejecutá

```sh
node m26d/migracion.mjs --check
```

La proyección conserva el texto bilingüe y los 16 interrogantes abiertos. Se esperan 11 preguntas nuevas, 5 reutilizadas, 114 pendientes en total, 52 en Formación humana, 36 en Caminos del argumento, 2976 nodos y 8548 aristas. Las nuevas preguntas tienen 47 vínculos y 11 aperturas desde núcleos.

Si aparece «DETENIDA», conservá la salida y revisá la causa antes de aplicar.

## Instalación

Después de «Comprobación correcta», con el servidor Node detenido y MariaDB disponible, ejecutá

```sh
node m26d/migracion.mjs --aplicar
node m26d/migracion.mjs --check
```

La revisión activa debe coincidir con la simulada. Reiniciá el servidor de Ágora y ejecutá

```sh
node m26d/migracion.mjs --app
```

Se verifican ambas vistas entregadas por HTTP, el lector, el catálogo, Playground y Árboles. El ensayo de interacción incluido en la migración usa controles simulados.

## Recorrido sugerido

1. Recargá Ágora. Entrá en Laboratorio → Recorrer y dialogar → Paseos → Cierre libro uno → De obedecer a decidir.
2. En la primera parada elegí una respuesta. Explorá las demás si querés. La cuarta parada recupera la primera y permite reconsiderarla sin cambiarla. También podés seguir sin responder.
3. Después del último trozo de pan, avanzá a §52. Explorá los cuatro cursos de acción en la distribución de tareas. Compará el elogio con §45. Desplegá las anticipaciones de II.4 y VI.2, los sentidos del λόγος y los dos circuitos de formación e investigación.
4. En «Disentir por amor a la verdad» compará las cuatro lecturas del diálogo. Volvé a §13 y examiná lo propio. Las elecciones se conservan al avanzar y retroceder dentro del paseo, hasta salir de él.
5. Abrí el epílogo político, las decisiones filológicas y los interrogantes. Las cuatro preguntas políticas pertenecen a Formación humana y se agrupan en el paseo bajo «Dimensión política». Se reutilizan h_decidir_por_si, h_verdad, h_obrar_virtuoso, h_escuchar_decidir y h_escuchar_disentir. La variante sobre razón verdadera y deseo recto conserva la formulación de h_verdad en su ficha. La agrupación del paseo respeta las asignaciones previas en la base.
6. En «En el lugar del maestro», «Un indicio de lo divino» es una sugerencia opcional del proyecto. Desde el explorador de 16 nodos podés recorrer Obra → Elogio → Honrar la verdad → Lo divino. Cytoscape y el SVG interactivo siguen previstos para M2.6e y M2.6f.

## Respaldo y reversión

El instalador respalda las vistas de Paseos y Árboles y el documento editorial en ~/.agora/respaldos antes de escribir. Para regresar a M2.6c mientras la revisión de destino sigue intacta, detené Node, mantené disponible MariaDB y ejecutá

```sh
node m26d/migracion.mjs --revertir
node m26c/migracion.mjs --check
```

Reiniciá Ágora y ejecutá `node m26c/migracion.mjs --app`. La confirmación SQL y el cambio de archivos son operaciones separadas. Ante una interrupción durante la confirmación, mantené detenida la aplicación, conservá el respaldo y revisá el estado con --check.

## Alcance de las pruebas previas

Se ensayaron la proyección con una reconstrucción parcial, la red y los vínculos en Árboles, la escritura SQL simulada, el respaldo y la reversión con archivos LF y CRLF. El piloto aislado se probó en Chromium a 1280 y 375 píxeles. Falta comprobar la instalación real con MariaDB, el servidor HTTP y los estilos completos de Ágora.
