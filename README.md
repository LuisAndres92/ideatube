# IdeaTube

Generador de ideas, títulos y guiones para YouTube con IA, en español.

## Uso local

```bash
npm install
cp .env.example .env.local   # agrega tu OPENAI_API_KEY (Gemini u OpenAI)
npm run dev
```

Abre http://localhost:3000. Sin clave, la app funciona en modo demo con plantillas.

## Configuración

| Variable | Descripción |
|---|---|
| `OPENAI_API_KEY` | Clave de cualquier proveedor compatible con la API de OpenAI |
| `OPENAI_BASE_URL` | URL base del proveedor (Gemini por defecto en `.env.example`) |
| `OPENAI_MODEL` | Uno o varios modelos separados por comas; se usan en orden si uno falla |
