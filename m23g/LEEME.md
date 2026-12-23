# Ágora · M2.3g · EN I.8 §34

Esta entrega parte de M2.3f verificada en la revisión lógica `7d0a6b4992f8317a81579954aa549a4377c34bc054358c14803d515cd522a8d0`. Conservá las carpetas anteriores. Extraé `m23g` en la raíz del proyecto.

## Primero, una simulación

Con MariaDB disponible, ejecutá desde la raíz

```sh
node m23g/migracion.mjs --check
```

La simulación utiliza una transacción de solo lectura y prueba en memoria los módulos del navegador. El resultado esperado es de 175 subunidades, 68 evidencias, 69 vínculos con núcleos, 75 manifestaciones, 2571 nodos y 6855 aristas. Guardá la revisión simulada. Si la comprobación se detiene, conservá el mensaje completo antes de seguir.

## Aplicación y verificación

1. Detené el servidor Node de Ágora y dejá activa MariaDB. Evitá editar el proyecto mientras se aplica el cambio.
2. Ejecutá `node m23g/migracion.mjs --aplicar`. El instalador crea y valida un respaldo privado en `~/.agora/respaldos`, dentro de tu perfil. Conservalo para verificaciones y reversión.
3. Ejecutá `node m23g/migracion.mjs --check`. La revisión activa debe coincidir con la simulada.
4. Reiniciá el servidor y ejecutá `node m23g/migracion.mjs --app`. Comprueba la revisión, los recursos HTTP locales, el catálogo, el lector y los datos de Playground y Árboles.

## Qué revisar en la app

- El texto bilingüe sigue intacto. La nota de traducción de 1099a31–b6 explica «Es claro» con φαίνεται y participio. Compará con ἔοικε y el infinitivo de 1099b6–8.
- En Árboles, abrí n08 y pulsá «προσδέομαι». También podés buscar «necesitar además» en Conceptos y lenguaje. Cada forma conduce al pasaje mediante «Leer».
- En n08, «Ver detalle» reúne la distinción entre los bienes y las tres preguntas. Las evidencias 3 y 4 se agregan después de las tres de I.10, que mantienen sus índices 0 a 2.
- En la FAQ «¿Necesita la felicidad bienes exteriores?» queda abierta la cuestión de las partes. La revisión incluye la respuesta, el contexto para el diálogo y la anotación de revisión del §34.
- En Playground, la pregunta sobre la actividad remite a la investigación abierta en I.9. La lectura en términos de potencia es una hipótesis editorial. πολιτικῆς δυνάμεως conserva «poder político».

| Pasaje | Forma | Tema |
| --- | --- | --- |
| I.8 §33 · 1099a11–17 | προσδεῖται | El placer que la vida virtuosa ya lleva en sí |
| I.8 §34 · 1099a31–b6 | προσδεομένη | Los bienes exteriores y los recursos para obrar |
| I.8 §34 · 1099b6–8 | προσδεῖσθαι | La prosperidad |
| I.10 §39 · 1100b7–11 | προσδεῖται | La vida humana y los bienes sujetos a la fortuna |

## Reversión

Con el servidor Node detenido y MariaDB en marcha, ejecutá `node m23g/migracion.mjs --revertir`. Reiniciá el servidor y verificá M2.3f con `node m23f/migracion.mjs --app`. Ante una interrupción, mantené el servidor detenido y ejecutá primero la comprobación de solo lectura de M2.3g. El instalador comprueba las versiones locales y protege ediciones posteriores.

Las tablas afectadas son documentos, subunidades, faqs, evidencias y nucleo_evidencia. Se conserva el esquema. Los cuatro módulos ajustados en public/js/lab son semanticContract.js, semanticNuclei.js, argumentTreeData.js y argumentTreeView.js.

## Punto de continuidad

Una vez verificada M2.3g, retomar la revisión de κατὰ λόγον en I.10 §§38 y 41 antes de preparar otro incremento.
