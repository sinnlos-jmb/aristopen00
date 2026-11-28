# N1-U.19.3.6b.2 · Reconciliación de la identidad textual EN I

Fecha: 2026-11-28. Propuesta de actualización documental, no confirmación de estados editoriales.

## Base comprobada

- Histórico recuperado (143101 bytes): `2835eb0936dc6228fda7696610bdb9f09e3f20317ea30844a710f4041728186d`.
- Exportación de `/api/labo/lectura` desde MariaDB (144063 bytes): `c31d40397e27f9898ba6df220ef6f9ead8722a11b95c3bf46b17792f5ff4a333`.
- Revisión de la instantánea comunicada por el diagnóstico local y registrada en el catálogo: `3e94a2a6f73eca6b2772a3cd97e3b046b2c2db52a8d4713b4472e14abb2d02a8`.
- El tercer archivo (140577 bytes, `fcaf0249bbead266de480c3c76ba1d0c9d34ae95699fbf32e49b3f3b6b20b9b6`) no es la fuente histórica esperada y no se utiliza para autorizar el cambio.

Comparación directa de los dos primeros archivos: los capítulos I–XII son idénticos byte por byte; cambia el castellano de los párrafos 46–52. Los 52 identificadores, capítulos y metadatos JSON se conservan. El griego concatenado (separado por un espacio entre líneas y párrafos) coincide exactamente, incluyendo marcas Bekker y puntuación. La frase «λόγου δὲ καὶ τοῦτο φαίνεται μετέχειν, ὥσπερ εἴπομεν·» pasa del final de §50 al comienzo de §51. Las cinco anclas de evidencia y seis de manifestación expresa de n07/n16 y la ancla de prueba de tagueo de §49 se localizaron en ambos archivos en sus respectivos párrafos. El criterio reproduce la normalización de anclas del lector. No se certifican offsets de subunidad, alineación castellana palabra a palabra ni interpretación filosófica.

## Cambio mínimo

Actualizar únicamente `texto.sha256` en `public/lab/n1u1935e-nucleos-semanticos.json`. Mantener `revision_catalogo`, `incremento`, estados, voces, sentidos candidatos, núcleos y transiciones. MariaDB sigue siendo la fuente canónica; no se modifica. El hash anterior se conserva aquí como historial, no como una segunda versión admitida. El servidor sigue rechazando cualquier hash diferente. No se hace una excepción para Unicode, ni se aprueba automáticamente una modificación futura.

## Aplicación y verificación local

Desde la raíz del repositorio, sobre 19.3.6b.1:

```
git apply --check agora-n1u1936b2-identidad-textual.patch
git apply agora-n1u1936b2-identidad-textual.patch
node public/scripts/check-n1u1936b2.mjs
```

El script consulta la API local (puerto 3000 por defecto, acepta URL alternativa) y llama al mismo cargador y reconstructor semántico del servidor, sin llamadas a OpenRouter. Si la revisión o el texto ya cambiaron, falla deliberadamente. Recargar la página con Ctrl+F5; el encabezado de interfaz continúa indicando 19.3.6b.1, porque no cambia el JS de la interfaz. El nuevo estado debe indicar coincidencia del SHA-256. El catálogo se lee por solicitud, por lo que no es preciso reiniciar Express para esta modificación. Probar luego la modalidad automática o manual. La comprobación contra el corpus de MariaDB real y la generación con OpenRouter quedan para ejecución local.

Para revisión editorial ulterior: el cambio de §50 a §51 puede afectar otras anclas, índices o alineaciones ajenas al catálogo semántico. No se han verificado todos los visores ni todas las anclas castellanas del tagueo. Conviene revisarlas en el taller editorial, sin inferir que la validación semántica equivale a validación completa del corpus.
