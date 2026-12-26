# Changelog

Todos los cambios notables de **REFLEJO** se documentarán en este archivo.

El formato está basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/),
y este proyecto adhiere a [Semantic Versioning](https://semver.org/lang/es/).

## [0.1.0] - 2026-12-26

### Agregado
- Aplicación MVP en Next.js 16 / React 19 / TypeScript / Tailwind CSS v4 / Zustand:
  - Configuración inicial de 1 a 3 objetivos ponderados (`GoalSetup`).
  - Registro diario en dos fases (`DailyCheckin`) con integración a Google Gemini (`gemini-2.5-flash`) en `/api/coach` y modo simulación (`AI_DEBUG_MODE`).
  - Motor de severidad de 10 niveles (`0`–`9`), regla *"The Weakest Link"* y penalización por días de ausencia (`src/lib/severity.ts`).
  - Calendario mensual y gráfica SVG de inercia acumulada (`HistoryStats`) y panel de simulación en desarrollo (`DebugPanel`).
- Documentación técnica completa (`README.md`), plantilla `.env.example`, licencia `MIT`, pruebas automatizadas de integridad/seguridad (`tests/test_reflejo_artifacts.py`) y flujo CI (`.github/workflows/ci.yml`).

### Seguridad
- Eliminación de `.env.local` (con clave real de Gemini) y de artefactos locales de compilación (`.next/`) que contenían rutas absolutas de desarrollo.
- Actualización de `.gitignore` para excluir `.env*` manteniendo visible `.env.example`.
