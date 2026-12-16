# Portfolio & Galería fotográfica

Sitio estático minimalista, listo para **GitHub Pages** o **Netlify**.  
Diseño limpio con sutiles guiños estéticos japoneses: tonos washi, carbón suave, tipografía serena y mucho espacio.

---

## Estructura

```
portfolio/
├── index.html
├── css/style.css
├── js/gallery.js
├── images/          ← aquí van tus fotos
├── data/photos.json ← generado automáticamente
├── generate.py      ← script para añadir fotos en lote
└── README.md
```

---

## Cómo añadir fotos (en lote)

### Método recomendado (automático)

1. Copia todas tus fotos dentro de la carpeta `images/`  
   (jpg, jpeg, png, webp, avif, gif). **No hace falta renombrarlas.**

2. Desde la raíz del proyecto ejecuta:

   ```bash
   python generate.py
   ```

   El script lee la carpeta, ordena los archivos por nombre y genera `data/photos.json`.

3. Sube el sitio (incluido `data/photos.json` y la carpeta `images/`).

### Método manual (sin Python)

Abre `js/gallery.js` y edita el array `FALLBACK_PHOTOS`:

```js
const FALLBACK_PHOTOS = [
  "atardecer.jpg",
  "calle-01.jpg",
  "retrato.png",
];
```

Solo el nombre del archivo. Las fotos deben estar en `images/`.

---

## Personalización rápida

| Qué quieres cambiar          | Dónde                                      |
|-----------------------------|--------------------------------------------|
| Nombre en la cabecera       | `index.html` → `<a class="logo">`          |
| Título del banner           | `index.html` → `.banner-title`             |
| Subtítulo                   | `index.html` → `.banner-subtitle`          |
| Colores                     | `css/style.css` → variables `:root`        |
| Tipografía                  | Google Fonts en `index.html` + CSS         |

### Colores actuales (suaves, terrosos)

```css
--bg: #F4F1EB;          /* papel washi */
--text: #2E2A26;        /* carbón suave */
--text-muted: #6B6560;
--accent: #8C7355;      /* arcilla / madera */
--border: #E0D9CF;
```

---

## Despliegue

### GitHub Pages

1. Crea un repositorio y sube todo el contenido de esta carpeta.
2. En Settings → Pages → Source: elige la rama `main` (o `master`) y la carpeta `/ (root)`.
3. La URL será `https://tuusuario.github.io/turepo/`.

### Netlify

1. Arrastra la carpeta del proyecto a [netlify.com/drop](https://app.netlify.com/drop)  
   o conecta el repositorio de GitHub.
2. No hace falta build command ni publish directory especial (todo es estático).

---

## Características

- Página única, carga rápida
- Galería responsive (grid automático)
- Lightbox con navegación por teclado (← → Esc) y clic
- Lazy loading de imágenes
- Sin dependencias externas (salvo Google Fonts)
- Accesible (roles, teclado, contraste suave)

---

## Notas

- Evita archivos muy pesados (> 2–3 MB). Para web es mejor exportar a WebP o JPEG de calidad 80–85 %.
- El orden de las fotos es alfabético por nombre de archivo. Si quieres un orden concreto, renombra con prefijos (`01-`, `02-`, etc.).
- El script `generate.py` solo necesita Python 3 (viene instalado en casi todos los sistemas).

Disfruta del espacio en calma.
