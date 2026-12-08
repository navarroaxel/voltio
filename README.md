# Voltio

Simuladores interactivos y apuntes de estudio de **Electrotecnia II** (UTN FRBA, Ingeniería en Energía Eléctrica).

## Contenido

- **Apuntes** (`/notes`): teoría con deducciones, figuras y fórmulas, por tema: régimen transitorio, transformada de Laplace, funciones de transferencia y diagramas de bloques, respuesta en frecuencia (Bode), cuadripolos y componentes simétricas.
- **Simuladores** (`/simulators`): calculadoras y gráficos interactivos que usan las mismas fórmulas que los apuntes.
- **Labs** (`/labs`): los trabajos prácticos de laboratorio.
- **Exámenes** (`/exams`): preguntas teóricas y ejercicios de parciales y finales por tema, con respuesta y razonamiento.

## Stack

Next.js 16 (App Router, export estático), React 19, TypeScript estricto, Tailwind v4, KaTeX y Vitest.

## Desarrollo

Requiere Node 26 (el mismo que usa la CI).

```bash
npm install
npm run dev      # servidor de desarrollo en http://localhost:3000
npm run check    # format:check + lint + typecheck + tests, igual que la CI
npm run build    # build de producción
```

## Estructura

- `src/app`: rutas (`notes`, `simulators`, `labs`, `exams`); cada página es una cáscara fina de servidor.
- `src/lib`: matemática pura (sin React ni DOM), con tests.
- `src/components`: simuladores, diagramas SVG y componentes de apuntes y defensa.
- `src/content`: contenido de las preguntas de exámenes.

Las convenciones del proyecto (idioma, estructura, KaTeX, SVG) están en [AGENTS.md](AGENTS.md), que también leen los asistentes de código; `CLAUDE.md` solo lo importa.

## Fuentes

El material de cátedra usado como fuente (`docs/`) no se publica en el repositorio.
