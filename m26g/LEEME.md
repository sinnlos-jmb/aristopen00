# M2.6g · Consultas IA en De obedecer a decidir

Extraé m26g junto a m26f en la raíz de aristopen. Conservá los incrementos anteriores, en particular m26f, m26e1, m22a y m22b. La instalación parte de M2.6f activa. Solo cambia public/js/views/labPaseosView.js. No introduce dependencias, claves, escrituras en MariaDB ni cambios en el servidor.

## Instalar

Primero ejecutá la comprobación de solo lectura desde la raíz.

```sh
node m26g/migracion.mjs --check
```

Si aparece «DETENIDA», revisá el mensaje antes de seguir. Si la simulación es correcta, detené el servidor y ejecutá

```sh
node m26g/migracion.mjs --aplicar
node m26g/migracion.mjs --check
```

Reiniciá el servidor y ejecutá

```sh
node m26g/migracion.mjs --app
```

La última prueba coteja archivos y referencias al catálogo y pide al banco de bots la lista de perfiles. No envía preguntas. Si aparece un aviso sobre modelos, comprobá el banco de bots en el navegador. La lista depende de AGORA_BOT_LAB_ENABLED=1 y de los perfiles que ya estén habilitados en el servidor. El instalador no cambia la configuración. No pegues claves en los mensajes de diagnóstico.

Para volver a M2.6f, con el servidor detenido ejecutá `node m26g/migracion.mjs --revertir`. El instalador contrasta la copia de ~/.agora/respaldos con la versión esperada. Reiniciá el servidor.

## Recorrer el piloto

Recargá Ágora y abrí Laboratorio → Recorrer y dialogar → Paseos → Cierre libro uno → De obedecer a decidir.

1. Buscá «Hipótesis abierta · Al volver, ¿qué ha cambiado?» junto al acceso inferior al diagrama. Las cuatro vueltas son interpretaciones que admiten discusión.
2. Entrá en «Consultas IA» desde la cabecera. Cada repaso toma tres preguntas distintas del minigrafo, una por tema. Una respuesta errónea da una pista. Podés abrir la escena y la lectura, volver a intentar y pasar a la siguiente solo al acertar. Las elecciones quedan en memoria local.
3. Tras los tres aciertos se consulta la disponibilidad. Elegí el modelo y comprobá el proveedor antes del primer envío. Si hay varias opciones para una familia, el nombre distingue DIT de OpenAI. Un perfil puede estar configurado y carecer de crédito. El modelo se conserva durante todo el hilo.
4. Enviar una pregunta utiliza el banco de bots y su cupo compartido. Puede generar cargos. Se envía el contexto editorial del paseo, con la traducción de pasajes seleccionados. «Qué recibe el modelo» enumera los párrafos utilizados. El servidor relaciona las repreguntas mediante previousId. El historial se conserva temporalmente en la sesión del banco. Este módulo no archiva el diálogo en el catálogo ni en el archivo personal.
5. Cerrar el modal permite regresar al diagrama y continuar al reabrirlo dentro del paseo. El cierre del modal no cancela una generación en curso. Al salir del paseo o recargar se pierde la copia local. Las respuestas generadas carecen de validación editorial.
6. La sesión admite una consulta y dos repreguntas, sujetas al cupo disponible. Si una consulta falla, se conserva el borrador. Si el proveedor corta la respuesta por longitud, el banco no admite otra repregunta sobre ese antecedente. Un nuevo repaso inicia otro diálogo y conserva el cupo general.

## Caso de prueba opcional con consumo de IA

- ¿Qué aprende Fedro al volver a la lucha, aunque todavía obedezca por temor?
- ¿Qué otra explicación podría tener la misma conducta?
- ¿Cómo se aplicaría tu distinción al momento en que Fedro se convierte en maestro?

Comprobá si la segunda y la tercera respuesta recuperan lo dicho antes, si el modelo distingue el relato de los pasajes y si conserva abierta la hipótesis.

## Organización editorial

El lector carga el texto bilingüe desde /api/labo/lectura. El catálogo servido al Laboratorio aporta los interrogantes y las hipótesis ya registrados. La narración, los gráficos y el repaso se integran en la vista. En este incremento contenido.mjs reúne la hipótesis nueva, los grupos del repaso y el contexto del modelo. consultas.mjs contiene el modal. La hipótesis nueva se conserva dentro del piloto, sin sumar interrogantes a MariaDB.
