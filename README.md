# Perihelium (prototipo)

Lanza un cometa por sistemas solares inventados hasta estrellarlo en el planeta rojo. 40 niveles en 8 mundos,
modo infinito y reto diario. El texto del juego está en inglés. La música es un bucle grabado con `scripts/music.cjs`.

Para entender el código y sus reglas, empieza por `CLAUDE.md`.

- `npm run dev`: juego en local · `npm run build`: un único `dist/index.html`
- `npm test`: simulación y validez de los niveles
- `npm run levels`: tabla de dificultad de cada nivel, calculada por el solucionador
- `npx vite-node scripts/search.ts <receta> <semilla> <segundos>`: propone niveles nuevos ya filtrados (recetas: `light`, `dance`, `islands`, `worm`, `giants`, `sling`, `binary`)
- `npx vite-node scripts/windows.ts 0 1`: en qué momentos hay un tiro cómodo en los mundos difíciles
- `node scripts/audio.cjs <carpeta>`: guarda la música y los efectos en `.wav` y mide su nivel
- `node scripts/play.cjs pc|movil <carpeta> [parte de]`: juega los niveles en un navegador (necesita Playwright y `npx vite --port 5199`)

Los niveles son datos en `src/levels/index.ts`. Tras tocar uno, mira `npm run levels`:
`mediana` es el ancho típico de la zona de acierto, `desviados` qué parte de los aciertos curva la gravedad,
`zona recta` el mejor tiro recto posible (debe ser casi 0), `recto` cuánto se acierta ignorando la gravedad
e `instantes` en qué fracción de los momentos hay un tiro cómodo.

## APK de Android

`.github/workflows/android.yml` compila el APK en cada subida a `main`, o a mano desde
**Actions → APK de Android → Run workflow**. Al terminar, el `.apk` está al final de la página de la ejecución.

Sin configurar nada sale un APK de depuración: se instala, pero cada ejecución usa una clave distinta,
así que para actualizarlo hay que desinstalar el anterior y se pierde el progreso. Para evitarlo, crea una clave una sola vez:

    keytool -genkeypair -v -keystore perihelio.jks -alias perihelio -keyalg RSA -keysize 2048 -validity 10000
    base64 -w0 perihelio.jks     # en macOS: base64 -i perihelio.jks

y guarda en **Settings → Secrets and variables → Actions** los secretos `ANDROID_KEYSTORE_BASE64` (la salida del
segundo comando) y `ANDROID_KEYSTORE_PASSWORD`. Conserva el archivo `.jks` fuera del repositorio.

En local: `npm run build && npx cap sync android && cd android && ./gradlew assembleDebug`.
