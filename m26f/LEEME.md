# M2.6f · De obedecer a decidir

Extraé m26f en la raíz de aristopen, junto a m26e1. Conservá los incrementos anteriores. El instalador requiere la vista de M2.6e.1 sin modificaciones locales y el catálogo editorial de M2.6d para la verificación HTTP. Solo actualiza public/js/views/labPaseosView.js. No agrega dependencias ni escribe en MariaDB.

## Instalación

Desde la raíz, ejecutá la comprobación de solo lectura.

```sh
node m26f/migracion.mjs --check
```

Si aparece «DETENIDA», revisá la causa antes de seguir. Si aparece «Comprobación correcta» y la versión simulada es M2.6f, detené el servidor y ejecutá

```sh
node m26f/migracion.mjs --aplicar
node m26f/migracion.mjs --check
```

El instalador valida una copia de la vista anterior en ~/.agora/respaldos. Reiniciá el servidor y comprobá los recursos y las referencias al catálogo.

```sh
node m26f/migracion.mjs --app
```

Para volver a M2.6e.1, con el servidor detenido, ejecutá `node m26f/migracion.mjs --revertir` y reiniciá el servidor.

## Lectura del diagrama

Recargá la aplicación y abrí Laboratorio → Recorrer y dialogar → Paseos → Cierre libro uno → De obedecer a decidir → Diagrama del paseo. También hay un acceso junto a la versión textual.

- Seguí las escenas numeradas en el sentido de las flechas. Los círculos pequeños abren las fichas de transición. Cada escena de Fedro es un ejemplo nuestro. Los párrafos son puntos de lectura.
- Las flechas de color proponen cuatro vueltas. Elegí una y pulsá «Explorar este circuito». Los botones superiores abren los mismos circuitos directamente.
- En cada circuito, las fichas de conceptos y relaciones proceden del minigrafo. «Volver al paseo» permite localizar la vuelta correspondiente. La vista general sigue el orden del relato y los circuitos siguen las relaciones conceptuales.
- Seleccioná un nodo o una flecha, o usá el selector de fichas. «Leer en paralelo» abre los pasajes debajo del dibujo. Los pasajes de otros libros citados en la ficha quedan como referencias.
- Arrastrá un nodo para moverlo. Con el teclado usá Tab, Enter o espacio para seleccionar y las flechas para mover el nodo enfocado. Las posiciones se limitan para evitar superponer las tarjetas. «Restablecer» reinicia el dibujo activo. En el teléfono desplazá el fondo para recorrer las escenas verticalmente.
- «Guardar SVG» descarga una ilustración estática de la vista y su selección. Los textos desplegables y los controles pertenecen a la aplicación. Las posiciones quedan en memoria mientras sigas en el paseo, por separado para la vista angosta y la ancha. Las vistas JSON del minigrafo siguen siendo independientes.
