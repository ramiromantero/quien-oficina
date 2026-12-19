# ¿Quién de la oficina?

Juego de votación: el host proyecta una pregunta, cada uno escanea el QR y vota desde su celu.

- `public/index.html`: pantalla del host de los juegos (QR, pregunta, resultados).
- `public/play.html`: pantalla de cada jugador.
- `public/tv.html`: pantalla solo para mostrar (tele); se entra con el código de sala.
- `netlify/functions/api.mjs`: API + estado en Netlify Blobs. Las preguntas se editan arriba de este archivo; los nombres los escribe cada jugador al entrar.

## Deploy

No sirve arrastrar la carpeta a Netlify Drop: necesita la función. Dos opciones:

**CLI**

```
npm install
npx netlify-cli deploy --prod
```

(la primera vez te pide login y crear el sitio)

**Git**: subí la carpeta a un repo y conectalo en Netlify. Toma `netlify.toml` solo.

## Probar en local

```
npm install
npx netlify-cli dev
```

## Cómo se juega

1. Abrí el sitio en la compu/tele, elegí opciones y "Crear sala".
2. Todos escanean el QR y eligen su nombre.
3. "Empezar". Cada uno vota; cuando quieras, "Revelar resultados".
4. Al final sale el ranking general.
