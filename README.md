# Macario — Convocatoria de logo

Sitio estático + Netlify Functions + Netlify Blobs (base de datos incluida, sin costo extra).

## Qué hace cada archivo
- `index.html` — la página completa (historia, formulario, muro de fotos, panel privado).
- `netlify/functions/photos-list.js` — devuelve las fotos públicas (sin nombre/teléfono).
- `netlify/functions/photos-upload.js` — guarda una foto nueva con nombre y teléfono.
- `netlify/functions/photos-vote.js` — suma un voto a una foto.
- `netlify/functions/admin-list.js` — devuelve nombre/teléfono de todas las propuestas, solo si la clave es correcta.

## Cómo publicarlo (una sola vez)

### 1. Sube el proyecto a GitHub
1. Crea una cuenta gratis en github.com si no tienes.
2. "New repository" → nómbralo (ej. `macario-logo-contest`) → "Create repository". No marques "Add a README".
3. En la página del repo vacío, usa la opción para subir archivos existentes y arrastra **todo** este proyecto, incluyendo la carpeta `netlify` completa.
4. Confirma los cambios ("Commit changes").

### 2. Conecta con Netlify
1. Entra a app.netlify.com.
2. "Add new site" → "Import an existing project" → "Deploy with GitHub".
3. Elige el repositorio que acabas de crear.
4. Netlify detecta la configuración automáticamente (por el archivo `netlify.toml`). Dale "Deploy".
5. Espera 1–2 minutos.

### 3. Configura tu clave de administrador
1. En tu sitio dentro de Netlify: "Site configuration" → "Environment variables" → "Add a variable".
2. Key: `ADMIN_PASSCODE`
3. Value: la clave que tú quieras (ej. `MacarioMacariojunio2026`).
4. Guarda, luego ve a "Deploys" → "Trigger deploy" → "Deploy site" para que tome la variable nueva.

### 4. Pruébalo
Abre la URL que te dio Netlify (algo como `https://tu-sitio.netlify.app`), sube una foto de prueba, y revisa el panel privado dando clic en "equipo Macario" al pie de la página.

## Si te sale el error "MissingBlobsEnvironmentError" / "no se pudo guardar"

Es un problema conocido de Netlify (no es algo que hicieras mal). El código ya incluye un respaldo manual — solo necesitas darle 2 datos más:

1. **Site ID**: en tu sitio en Netlify, ve a "Site configuration" → "General" → busca "Site ID" (un código largo tipo `a1b2c3d4-...`). Cópialo.
2. **Token de acceso personal**: dale clic a tu nombre/avatar (arriba a la derecha) → "User settings" → "Applications" → sección "Personal access tokens" → "New access token" → ponle un nombre (ej. "macario-blobs") → genera → **copia el token inmediatamente** (solo se muestra una vez).
3. Ve a tu sitio → "Site configuration" → "Environment variables" → agrega dos variables nuevas:
   - Key: `NETLIFY_BLOBS_SITE_ID` → Value: (el Site ID que copiaste)
   - Key: `NETLIFY_BLOBS_TOKEN` → Value: (el token que copiaste)
4. Ve a "Deploys" → "Trigger deploy" → "Clear cache and deploy site".
5. Prueba subir una foto otra vez.

Guarda ese token en un lugar seguro (como un password manager) y no lo compartas — le da acceso a tu cuenta de Netlify.


- Las imágenes se comprimen automáticamente en el navegador antes de subirse (máx. ~900px, calidad media) para que no pesen demasiado.
- "Un voto por visitante" se controla guardando un registro en el navegador de quien vota — no es infalible, pero cubre el uso normal.
- Para cambiar la clave de administrador más adelante, solo edita la variable `ADMIN_PASSCODE` en Netlify y vuelve a desplegar.
