# Cómo subir Mequot & Licorice AI gratis a Internet (24/7) y dónde poner las 2 APIs

## Dónde poner tus 2 API Keys de Gemini (para que si una se acaba use la otra sola)

Tienes **dos formas** (puedes usar cualquiera):

### Forma 1 — Directo en Render (la más cómoda para tu amiga)
En tu servicio de **Render** → pestaña **Environment** → **Add Environment Variable**, agrega:
- `GEMINI_API_KEY_1` = *(tu API Key de Gemini)*
- `GEMINI_API_KEY_2` = *(la API Key de tu amiga)*
- `ACCESS_PIN` = `363636`

**Ventaja:** Así ninguno de los dos tiene que pegar las APIs en el celular; apenas pongan `363636` ya funciona todo, las llaves nunca quedan expuestas en GitHub y si la API 1 llega al límite, cambia sola a la API 2.

*(Si lo corres en tu PC con `Iniciar_Mequot.bat`, también puedes crear un archivo llamado `.env` en esta carpeta con esas mismas líneas `GEMINI_API_KEY_1=...` y `GEMINI_API_KEY_2=...`).*

### Forma 2 — Dentro de la app en el navegador
Abre la app → toca **⚙️ Ajustes** → pestaña **🔑 APIs** y pega ahí:
- **API Key 1 (Principal)**
- **API Key 2 (Respaldo)**

---

## Cómo desplegar en Render (24/7 gratis)
1. Entra a [https://render.com](https://render.com) con tu GitHub → **New +** → **Web Service**.
2. Elige tu repositorio **`CHARACTERAIII`**.
3. Configura:
   - **Runtime:** `Node`
   - **Build Command:** *(vacío)*
   - **Start Command:** `npm start`
   - **Instance Type:** `Free`
4. Agrega tus variables `GEMINI_API_KEY_1` y `GEMINI_API_KEY_2` en **Environment** y dale a **Deploy Web Service**.
