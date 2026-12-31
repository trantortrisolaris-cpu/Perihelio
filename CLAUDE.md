# Perihelion

Juego de puzle orbital para web y Android: lanzas un cometa y la gravedad lo lleva al planeta rojo. Solo se controla el
lanzamiento (ángulo, fuerza y momento). TypeScript + Canvas 2D + Vite, sin motor de juego; Capacitor para el APK.

## Idioma
- Todo lo que ve el jugador va en **inglés** (menús, pistas, nombres, etiquetas accesibles).
- Comentarios, README, pruebas y commits, en español. Al dueño del proyecto se le responde en español.

## Decisiones de diseño (pedidas por el dueño; no deshacer sin preguntar)
- **La gravedad tiene que importar.** Ningún nivel, salvo «Threshold», puede ganarse con un tiro recto.
- Los soles pesan mucho (`DENSITY.sun`): deben doblar la trayectoria con claridad.
- La línea de predicción se acorta de un mundo a otro y nunca vuelve a alargarse.
- Reintentar vuelve al mismo instante, con la estela del intento anterior a la vista: así se aprende sin línea.
- Los sistemas son inventados y distintos en cada nivel, y los planetas no paran de moverse.
- La música es un bucle **pregrabado**; generarla en directo se entrecortaba en el móvil.
- El nombre es «Perihelion».

## Comandos
| | |
|---|---|
| `npm run dev` | juego en local |
| `npm test` | simulación, los 80 niveles y el modo infinito (~40 s) |
| `npm run build` | comprueba tipos y genera un único `dist/index.html` |
| `npm run levels [-- id...]` | tabla de dificultad por nivel |

Con `npx vite --port 5199` en marcha (necesitan Playwright, que no está en `package.json`):
- `node scripts/play.cjs pc|movil <carpeta> [parte de]` juega los niveles de verdad y hace capturas. Repártelos: `0 2` y `1 2`.
- `node scripts/play.cjs pc|movil <carpeta> endless` prueba el modo infinito y el reto diario.
- `node scripts/music.cjs` vuelve a grabar la música (necesita ffmpeg). `node scripts/audio.cjs <carpeta>` mide los efectos.

## Mapa
- `src/sim/`: simulación pura, sin DOM. `physics.ts` (cuerpos, `Flight`), `predict.ts` (línea y fantasmas), `solver.ts` (medidas de dificultad).
- `src/levels/index.ts`: la campaña, como datos. `src/levels/pool.json`: reserva del modo infinito (generada; no editar a mano).
- `src/endless.ts`: reglas y generación del modo infinito, sin DOM. `src/game.ts`: estados de un intento.
- `src/ui.ts` (menús, guardado, rutas), `src/render.ts`, `src/input.ts`, `src/audio.ts`.
- `scripts/compose.ts`: partitura de la música. `android/`: proyecto de Capacitor.

## Reglas que no se ven a simple vista
- **El tiempo son ticks enteros** (120 por segundo) y las posiciones dependen solo del tick. Nada de `Date.now()` ni
  `Math.random()` en `src/sim`: el mismo tiro debe dar siempre lo mismo. La cámara lenta y el x3 solo cambian el ritmo al que se ve.
- La línea, el vuelo y el solucionador usan la misma clase `Flight`. No dupliques la física.
- Tocar `GRAVITY`, `DENSITY`, velocidades o radios **invalida todos los niveles y la reserva**: hay que volver a buscarlos.
- El ritmo de las órbitas no depende de la masa real de los soles (ver `Ephemeris`); `pace` lo frena por nivel.
- `parent` y `link` son índices dentro de `bodies`; el cuerpo padre va antes que su luna.
- Guardado en `localStorage`: `perihelio.v1`, `perihelio.endless` y `perihelio.sound`. Conservan el nombre antiguo a propósito. Si un
  nivel cambia de verdad, cámbiale el `id` para que no herede estrellas; si solo cambia el texto, no.
- El `appId` de Android sigue siendo `io.github.trantortrisolaris.perihelio`, y el alias de la clave, `perihelio`. Cambiar el `appId` crea otra app distinta.
- Cambiar `pool.json` o la generación altera el reto diario y las partidas a medias.
- La página también se publica como artefacto con CSP estricta: todo va incrustado en el HTML, sin peticiones a otros servidores,
  y sin `alert`, descargas ni ventanas nuevas. Las rutas usan `#id` simple; «atrás» vuelve al menú.

## Añadir niveles
1. `npx vite-node scripts/search.ts <receta> <semilla> <segundos> > light.a` busca candidatos ya filtrados.
   Recetas: `light`, `dance`, `islands` (muchos planetas lentos), `worm`, `giants`, `sling` (blindados), `binary`, `rift` (dos soles y un túnel).
2. Campaña: copia el sistema a `src/levels/index.ts` con nombre, pista e `id` nuevos.
   Modo infinito: `npx vite-node scripts/pool.ts 0 1 <archivos>` los vuelve a medir y emite líneas para `pool.json`.
3. `npm test`. Si un nivel no llega al listón, **cambia el nivel, no el listón**.
4. Mira también `npx vite-node scripts/windows.ts 0 1`: un sistema lento debe tener un buen tiro poco después de empezar.

Qué se exige: zona de tiro recto ≤ 4°, más del 85 % de aciertos desviados por la gravedad; los archipiélagos, dos o más giros en
parte de los tiros; los de gusano, cruzar siempre el túnel.

## Antes de dar algo por terminado
- `npm test`, `npm run build` y, si cambia el juego, `play.cjs` en `pc` y `movil`. Mira las capturas.
- Cada push a `main` compila el APK (`.github/workflows/android.yml`) si pasan las pruebas.
- Nunca subas claves de firma (`*.jks`, `*.keystore`): van como secretos del repositorio.
