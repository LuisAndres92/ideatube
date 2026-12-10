# IdeaTube

Generador de ideas, títulos y guiones para YouTube con IA, en español.

## Uso local

```bash
npm install
cp .env.example .env.local   # agrega tu OPENAI_API_KEY (Gemini u OpenAI)
npm run dev
```

Abre http://localhost:3000. Sin clave, la app funciona en modo demo con plantillas.

## Videos Short

El botón **Crear video Short** genera un MP4 vertical (1080x1920) con guion, voz IA, clips o imágenes por escena y subtítulos animados.

Requisitos en el servidor: `ffmpeg` y, como respaldo de voz, `edge-tts` (`pip install edge-tts`). Los videos se guardan en `videos/`.

| Pieza | Fuente |
|---|---|
| Voz | Gemini TTS (si la clave es de Gemini); si falla, `edge-tts` |
| Visuales | Pixabay (`PIXABAY_API_KEY`) o Pexels; sin clave, imágenes de Pollinations (1 cada 45 s) |

## Configuración

| Variable | Descripción |
|---|---|
| `OPENAI_API_KEY` | Clave de cualquier proveedor compatible con la API de OpenAI |
| `OPENAI_BASE_URL` | URL base del proveedor (Gemini por defecto en `.env.example`) |
| `OPENAI_MODEL` | Uno o varios modelos separados por comas; se usan en orden si uno falla |
| `PIXABAY_API_KEY` | Opcional: clips de video para los Shorts |
| `GEMINI_TTS_VOICE` / `EDGE_TTS_VOICE` | Opcional: voz del narrador (por defecto `Puck` / `es-CO-GonzaloNeural`) |
