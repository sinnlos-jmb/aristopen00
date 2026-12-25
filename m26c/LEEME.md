# Ágora · M2.6c · ¿Qué ocurre con el deseo?

Extraé el ZIP en la raíz de aristopen. Solo agrega m26c. Conservá las carpetas anteriores. El punto de partida es M2.6b aplicada y verificada, con su revisión 1fc2d6e790d1e026e0e0706d7dec3f1beb3913a517ddc1bdc5b0522621d82c67 y las vistas de Paseos y Árboles de updating.

## Comprobación de solo lectura

Desde la raíz, con MariaDB disponible y el mismo Node utilizado en M2.6b, ejecutá

```sh
node m26c/migracion.mjs --check
```

Esperá «Comprobación correcta». Si aparece «DETENIDA», conservá la salida y revisá la causa antes de aplicar. Se esperan 103 interrogantes pendientes, 44 en Formación humana, 2965 nodos y 8490 aristas. Las nueve preguntas nuevas añaden nueve aperturas desde núcleos y 42 relaciones propuestas.

## Instalación

Con el servidor Node detenido y MariaDB disponible, ejecutá

```sh
node m26c/migracion.mjs --aplicar
node m26c/migracion.mjs --check
```

La revisión activa debe coincidir con la simulada. Reiniciá el servidor de Ágora como de costumbre y ejecutá

```sh
node m26c/migracion.mjs --app
```

Este comando compara las vistas entregadas por HTTP y verifica lectura, catálogo, Playground y Árboles. La prueba de interacción en Node usa controles simulados sin acceso al almacenamiento del navegador. La vista conserva los controles reales y la lectura 60/40.

## Para recorrer el piloto

1. Recargá la aplicación y entrá en Laboratorio → Recorrer y dialogar → Paseos → Cierre libro uno → De obedecer a decidir. El protagonista es Fedro (Φαῖδρος) desde la presentación. Las tres fichas que lo nombraban conservan sus identificadores.
2. Llegá a «¿Qué ocurre con el deseo?». Explorá las cuatro alternativas de la escena del pan y las tres del relevo. Las respuestas se conservan por separado mientras seguís dentro del paseo. La comparación entre incontinencia, continencia y templanza queda abierta a revisión.
3. Compará las dos apariciones de μάχεται en §§33 y 50 con ὁμοφωνεῖ en §51. Las primeras están ancladas en los vínculos de la pregunta sobre los dos conflictos. Los paralelos de la Retórica y de EN II y III son anticipaciones. El texto bilingüe del Libro I permanece intacto.
4. Abrí las dos flechas en cada ciclo para distinguir la formación de Fedro de la investigación de su carácter.
5. En el mini-enigma de la sonrisa, probá las tres lecturas. Al distinguir lo observado del motivo inferido se abre el problema del reparto de tareas. Las tres perspectivas enlazan λόγος, ἀρετή y ἐνέργεια. La primera resolución abre otra investigación. La pregunta de justicia admite distintas respuestas y queda sin calificación. El lector puede seguir sin resolver el mini-enigma.
6. Revisá los doce interrogantes de la parada. Se reutilizan h_razon_participacion, h_consonancia_deseo y h_phusis_deseo de M2.3i. La hipótesis sobre la tríada se conserva en h_desear_blanco y la general en h_placer_consolida. Las dos pertenecen a la voz del proyecto.
7. En el explorador de 16 nodos seguí Obra → Actividad → Lo que tiene λόγος → Virtud → Actividad. La representación Cytoscape y el SVG con arrastre se mantienen para M2.6e y M2.6f. La cuarta parada sigue pendiente de revisión en M2.6d.

## Respaldo y reversión

El instalador comprueba y respalda en ~/.agora/respaldos las vistas de Paseos y Árboles y el documento editorial labo.edicion.EN.I.7.27.v1 antes de escribir. No modifica los incrementos históricos. Para volver a M2.6b mientras la revisión de destino esté intacta, detené Node y mantené MariaDB disponible.

```sh
node m26c/migracion.mjs --revertir
node m26b/migracion.mjs --check
```

Reiniciá el servidor y ejecutá `node m26b/migracion.mjs --app`. El verificador histórico de M2.6b puede volver a emitir el aviso de localStorage. La confirmación SQL y el cambio de archivos son operaciones separadas. Si se interrumpe la conexión durante la confirmación, mantené la app detenida, conservá el respaldo y verificá el estado con --check antes de continuar.

## Alcance de las pruebas

Se ensayaron la proyección con una reconstrucción parcial de la edición anterior, los vínculos en Árboles, las cuatro paradas y el enigma mediante DOM simulado, la escritura SQL simulada, el respaldo y la reversión con finales LF y CRLF. La comprobación integral de MariaDB, la entrega HTTP y la inspección visual requieren la instalación de destino.
