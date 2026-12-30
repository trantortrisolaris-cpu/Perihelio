# Perihelio (prototipo)

Lanza un cometa por sistemas solares inventados hasta estrellarlo en el planeta rojo.

- `npm run dev`: juego en local · `npm run build`: un único `dist/index.html`
- `npm test`: simulación y validez de los niveles
- `npm run levels`: tabla de dificultad de cada nivel, calculada por el solucionador
- `npx vite-node scripts/search.ts <mundo> <semilla> <segundos>`: propone niveles nuevos ya filtrados
- `node scripts/play.cjs pc|movil <carpeta> [parte de]`: juega los niveles en un navegador (necesita Playwright y `npx vite --port 5199`)

Los niveles son datos en `src/levels/index.ts`. Tras tocar uno, mira `npm run levels`:
`mediana` es el ancho típico de la zona de acierto, `desviados` qué parte de los aciertos curva la gravedad,
`zona recta` el mejor tiro recto posible (debe ser casi 0), `recto` cuánto se acierta ignorando la gravedad
e `instantes` en qué fracción de los momentos hay un tiro cómodo.
