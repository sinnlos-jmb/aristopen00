# M2.6h · Revisión del piloto «De obedecer a decidir»

Extraé m26h en la raíz de aristopen junto a m26g. Conservá las carpetas de los incrementos anteriores. Se requiere la vista sin cambios locales de M2.6g. La migración solo modifica public/js/views/labPaseosView.js. Conserva los datos de MariaDB, el contrato de los bots y el formato JSON del minigrafo.

## Instalar

Desde la raíz, ejecutá primero la comprobación de solo lectura.

```sh
node m26h/migracion.mjs --check
```

Si aparece «DETENIDA», revisá el mensaje antes de seguir. Si la simulación es correcta, detené el servidor y ejecutá

```sh
node m26h/migracion.mjs --aplicar
node m26h/migracion.mjs --check
```

Reiniciá el servidor y ejecutá

```sh
node m26h/migracion.mjs --app
```

La verificación HTTP consulta los recursos, el catálogo y los perfiles disponibles. No envía preguntas a proveedores. Si el banco de bots no está disponible, lo informa aparte. La verificación automática no sustituye la lectura del resultado.

Para volver a M2.6g, detené el servidor, ejecutá `node m26h/migracion.mjs --revertir` y reinicialo. Conservá el respaldo privado en ~/.agora/respaldos.

## Comprobación editorial breve

1. Recargá el paseo y elegí «1 · La obra». Explorá «Fedro, ya eres valiente» y luego otra respuesta.
2. En la tercera parada, imaginá que Fedro come el pan. El relato diferencia esa posibilidad del caso en que lo deja y sonríe. Resolvé el mini-enigma y volvé a visitar la parada.
3. En «4 · La decisión» reconsiderá el elogio. En «Desenlace» abrí el balance al pie de la última escena. Compará las dos respuestas. Probá también con la misma en ambas ocasiones.
4. En el diagrama elegí «Disentir del maestro» → «Ir a la escena». Debe abrirse «La piedra en la arena». Volvé al diagrama y examiná qué pregunta el muchacho en la novena escena.
5. Abrí «Consultas IA» y «Minigrafo» desde la cabecera. El repaso se exige únicamente para consultar a la IA. Enviar una pregunta puede consumir crédito.

La revisión y los criterios de cierre están en REVISION.md. ATLAS-FEDRO.md es una propuesta para los próximos paseos. No se publica en la aplicación.
