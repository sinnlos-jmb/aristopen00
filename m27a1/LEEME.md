# M2.7a.1 · Conceptos clave del corpus

Extraé m27a1 en la raíz de aristopen junto a los incrementos anteriores. El ajuste solo modifica public/js/views/landing.js de M2.7a. Usa los módulos de M2.2a y M2.2b. Se conserva un respaldo en ~/.agora/respaldos.

Primero comprobá la simulación.

```sh
node m27a1/migracion.mjs --check
```

Si la comprobación es correcta, aplicá el cambio y verificá los archivos.

```sh
node m27a1/migracion.mjs --aplicar
node m27a1/migracion.mjs --check
```

Con el servidor en ejecución, verificá la vista servida y actualizá la portada con Ctrl+F5.

```sh
node m27a1/migracion.mjs --app
```

Usá el verificador de esta revisión. El de M2.7a reconoce la versión anterior de la portada. Para restaurarla ejecutá `node m27a1/migracion.mjs --revertir`.
