# REFLEJO — Seguimiento de Disciplina y Coaching IA de Honestidad Radical

Aplicación web construida con **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Zustand** y **Google Gemini (`gemini-2.5-flash`)** diseñada para el seguimiento diario de disciplina personal mediante un sistema de **1 a 3 pilares diarios ("La Tríada de Disciplina")** y un motor adaptativo de severidad de **10 niveles (`0` a `9`)** que ajusta el tono del coach según el cumplimiento real y las ausencias del usuario.

---

## Estado y Limitaciones

- **Estado actual del repositorio:** `v0.1.0` (MVP funcional) — Flujo completo de *onboarding*, registro diario (*check-in*), evaluación por IA (`/api/coach`), penalización por inactividad, calendario/gráfica de inercia mensual y panel de simulación en desarrollo.
- **Limitaciones y notas técnicas conocidas:**
  - **Persistencia únicamente en el navegador:** El estado (`goals`, `logs`, `severity`, `lastInteraction`) se almacena en `localStorage` bajo la clave `reflejo-storage` (sin base de datos ni autenticación de usuarios).
  - **Seguridad de credenciales:** El archivo local `.env.local` se excluye del repositorio mediante `.gitignore`. Utiliza [`.env.example`](.env.example) como plantilla y nunca publiques claves reales de Gemini.
  - **Modo simulación sin API Key:** Estableciendo `AI_DEBUG_MODE=true` en `.env.local`, el endpoint `/api/coach` responde con mensajes simulados sin llamar a la API de Google Gemini.
  - **Detalles pendientes de pulido del MVP:**
    - `package.json` conserva el nombre inicial `"temp-app"`.
    - `src/app/layout.tsx` declara `manifest: "/manifest.json"` preparado para PWA, pero `public/manifest.json` aún no está creado.
    - `scripts/test-models.mjs` importa `dotenv` (no declarado en `package.json`) y resuelve `.env.local` relativo a `scripts/` en lugar de la raíz; instálalo aparte o ajusta la ruta si deseas ejecutar ese script de diagnóstico.
    - `src/lib/coach.ts` mantiene un generador local de respaldo (`generateCoachResponse`, niveles `0`–`4`) junto al generador activo de confrontación por ausencia (`generateConfrontationMessage`).

---

## Arquitectura del Sistema

```mermaid
flowchart LR
    subgraph CLIENT["Cliente Web (Next.js / React 19)"]
        ONB["Onboarding<br/>GoalSetup (1–3 pilares)"]
        CHK["DailyCheckin<br/>Evaluación + Reflexión"]
        HIST["HistoryStats<br/>Calendario + Curva Bezier"]
        DBG["DebugPanel<br/>(solo NODE_ENV=development)"]
        STORE["Zustand Store<br/>useReflejoStore<br/>(localStorage: reflejo-storage)"]
        SEV["Motor de Severidad<br/>severity.ts (Niveles 0–9)"]

        ONB --> STORE
        CHK --> STORE
        STORE --> HIST
        STORE --> SEV
        DBG -.->|"Simular fechas / Reset"| STORE
    end

    subgraph SERVER["Backend Next.js API Route"]
        API["POST /api/coach<br/>src/app/api/coach/route.ts"]
        SIM["Modo Simulación<br/>(AI_DEBUG_MODE=true)"]
    end

    GEMINI["Google Gemini API<br/>(gemini-2.5-flash)"]

    CHK -->|"goals, severity, history, currentLog"| API
    API -->|"AI_DEBUG_MODE=false"| GEMINI
    API -->|"AI_DEBUG_MODE=true"| SIM
    GEMINI -->|"Respuesta breve (máx. 2 frases)"| API
    API -->|"JSON { message }"| CHK
```

### Estructura de carpetas

```text
.
├── .github/workflows/ci.yml                              # CI: verificación de estructura y ausencia de secretos
├── public/                                               # Recursos estáticos SVG base
├── scripts/
│   └── test-models.mjs                                   # Utilidad de diagnóstico para listar modelos Gemini
├── src/
│   ├── app/
│   │   ├── api/coach/route.ts                            # Endpoint POST /api/coach (Gemini / simulación)
│   │   ├── globals.css                                   # Tema oscuro severo y tokens Tailwind v4
│   │   ├── layout.tsx                                    # Layout raíz y tipografías Geist
│   │   └── page.tsx                                      # Enrutador de estado (Onboarding / Confrontación / Check-in)
│   ├── components/
│   │   ├── debug/DebugPanel.tsx                          # Panel flotante de pruebas temporales (solo dev)
│   │   ├── features/
│   │   │   ├── Daily/DailyCheckin.tsx                    # Check-in diario en dos fases (selección + reflexión)
│   │   │   ├── History/HistoryStats.tsx                  # Calendario mensual y gráfico SVG de inercia
│   │   │   └── Onboarding/GoalSetup.tsx                  # Configuración de La Tríada de Disciplina
│   │   └── layout/MainLayout.tsx                         # Contenedor base de diseño
│   ├── lib/
│   │   ├── coach.ts                                      # Mensajes de confrontación por ausencia y fallback local
│   │   └── severity.ts                                   # Escala 0–9, promedio ponderado y penalización por ausencias
│   └── store/
│       └── useReflejoStore.ts                            # Estado global persistente con Zustand
├── tests/
│   └── test_reflejo_artifacts.py                         # Pruebas automatizadas de integridad y seguridad
├── .env.example                                          # Plantilla de variables de entorno
├── .gitignore                                            # Exclusiones de node_modules, .next y .env*
├── CHANGELOG.md                                          # Historial de versiones
├── LICENSE                                               # Licencia MIT
├── package.json                                          # Dependencias y scripts Next.js
└── README.md                                             # Este documento
```

---

## Mecánica de Disciplina y Motor de Severidad

### 1. La Tríada de Disciplina (`GoalSetup`)
- El usuario define entre **1 y 3 objetivos** con su texto, justificación (*"¿Por qué es vital?"*) y nivel de gravedad del **`1` al `10`**.
- Cualquier objetivo con importancia **`>= 8`** se considera **vital / no negociable** y activa la regla *"The Weakest Link"*.

### 2. Escala de Severidad (`0`–`9`, inicia en `2 — Neutral`)

| Nivel | Etiqueta | Perfil del Coach |
| :---: | :--- | :--- |
| `0` | **Excelencia** | Refuerzo marcial breve; exige mantener perfección continua |
| `1` | **Disciplina** | Enfoque firme, sin bajar la guardia |
| `2` | **Neutral** | Directo y observador |
| `3` | **Transición** | Analizando tendencias; retador ante fallos |
| `4` | **Advertencia** | Inicio de frialdad analítica |
| `5` | **Firmeza** | Señala patrones de debilidad |
| `6` | **Severidad** | Confrontación basada en datos |
| `7` | **Crítico** | Frialdad absoluta, cuestionamiento de motivos |
| `8` | **Ruthless** | Sin empatía, análisis destructivo |
| `9` | **Brutal** | Máximo rigor y confrontación final |

### 3. Reglas de actualización (`src/lib/severity.ts`)
- **Promedio ponderado:** `successRatio = Σ(importancia cumplida) / Σ(importancia total)`.
- **Regla *"The Weakest Link"*:**
  - Si `successRatio >= 0.8` **y** no falló ningún objetivo con `importance >= 8` → severidad **`-1`**.
  - Si `successRatio < 0.5` **o** falló algún objetivo con `importance >= 8` → severidad **`+1`**.
  - En cualquier otro caso → severidad sin cambios (`0`).
- **Penalización por inactividad:** Al volver después de días sin registro, la severidad aumenta `+1` por 1 día perdido, `+2` por 2 días y `+3` por 3 o más días (tope `9`). A partir de `2` días perdidos se muestra la pantalla bloqueante de **"Ausencia Detectada"**.

---

## Instalación y Uso

### Requisitos
- **Node.js** `>= 20` y `npm`.
- Una clave de API de **Google AI Studio (Gemini)** (opcional si activas `AI_DEBUG_MODE=true`).

### 1. Instalar dependencias

```bash
npm install
```

### 2. Configurar variables de entorno

Copia la plantilla y añade tu clave de API (o habilita el modo simulación):

```bash
cp .env.example .env.local
```

Edita `.env.local`:

```env
GEMINI_API_KEY=tu_clave_real_de_google_ai_studio
AI_DEBUG_MODE=false
```

### 3. Ejecutar en desarrollo

```bash
npm run dev
```

Abre `http://localhost:3000`. En modo desarrollo verás en la esquina inferior derecha el **`DebugPanel`** para simular cambios de día, ausencias de 3 días o reiniciar el progreso.

### 4. Compilar para producción y linting

```bash
npm run lint
npm run build
npm start
```

---

## Verificación Automatizada

Comprueba la estructura del proyecto, la validez de `package.json` y que no existan claves de API ni archivos `.env.local` expuestos:

```bash
python3 -m unittest discover -s tests -v
```

---

## Licencia

Distribuido bajo licencia **MIT**. Consulta el archivo [`LICENSE`](LICENSE) para más detalles.
