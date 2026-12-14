# Cómo subir Mequot & Licorice AI gratis a Internet (24/7)

Este proyecto **no usa dependencias externas** (`package.json` puro de Node.js), así que se despliega en menos de 2 minutos en **Render** (gratis) para que cualquier persona con celular pueda entrar con un link permanente.

## Opción A — Render (Gratis 24/7, recomendado)
1. Crea una cuenta gratis en [https://github.com](https://github.com) y sube toda la carpeta `MequotAI` a un repositorio nuevo (puede ser privado).
2. Entra a [https://render.com](https://render.com) → **New +** → **Web Service** → conecta tu repositorio.
3. Configura así:
   - **Runtime:** `Node`
   - **Build Command:** *(déjalo vacío)* o `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** `Free`
4. *(Opcional)* En **Environment Variables** puedes agregar:
   - `ACCESS_PIN` = `363636` (o pon `none` si no quieres pantalla de login).
5. Dale a **Deploy Web Service**. En ~1 minuto Render te dará un link `https://tu-app.onrender.com` para pasárselo a quien quieras por WhatsApp.

> **Nota de privacidad:** Cada persona que entre desde su cel deberá poner **su propia API Key de Google Gemini** en ⚙️ Configuración (se guarda solo en su teléfono).

## Opción B — Link instantáneo desde tu PC (sin subir nada)
Si solo quieres pasárselo ahorita mismo mientras tu PC está prendida, haz doble clic en `Compartir_Link_Rapido.bat`.
