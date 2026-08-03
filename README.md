# Earned Value Management (EVM)

Aplicación full-stack para la gestión de proyectos y actividades, y el cálculo automático de los indicadores de la metodología de **Valor Ganado (Earned Value Management)**: PV, EV, CV, SV, CPI, SPI, EAC y VAC, tanto a nivel de actividad como consolidados a nivel de proyecto.

El proyecto está dividido en dos partes:

- **`evm-backend/`**: API RESTful construida con Node.js, Express, TypeScript y Prisma (PostgreSQL), siguiendo Clean Architecture.
- **`evm-frontend/`**: SPA construida con Angular 20 (Standalone Components + Signals), con un dashboard visual de los indicadores EVM.

> El detalle de los prompts utilizados para construir el proyecto con ayuda de IA se encuentra en [AI_PROCESS.md](AI_PROCESS.md).

## Requisitos previos

Para levantar el proyecto en tu máquina necesitas tener instalado:

- [Node.js](https://nodejs.org/) 20.19 o superior (recomendado usar la última LTS)
- npm 10 o superior (incluido con Node.js)
- [Docker](https://www.docker.com/) y Docker Compose (para levantar la base de datos PostgreSQL)
- [Git](https://git-scm.com/)

## Estructura del proyecto

```
earned-value/
├── evm-backend/      # API REST (Node.js + Express + Prisma + PostgreSQL)
└── evm-frontend/     # SPA (Angular 20)
```

## Cómo levantar el proyecto

### 1. Clonar el repositorio

```bash
git clone <url-del-repositorio>
cd earned-value
```

### 2. Backend (`evm-backend`)

```bash
cd evm-backend
```

Crea un archivo `.env` en `evm-backend/` con las siguientes variables:

```env
PORT=3000

POSTGRES_USER=user
POSTGRES_PASSWORD=password
POSTGRES_DB=evm_db
DATABASE_URL=postgresql://user:password@localhost:5432/evm_db?schema=public
```

Levanta la base de datos PostgreSQL con Docker:

```bash
docker compose up -d
```

Instala las dependencias, ejecuta las migraciones y el seed inicial:

```bash
npm install
npm run db:migrate
npm run db:seed
```

Inicia el servidor en modo desarrollo:

```bash
npm run dev
```

La API quedará disponible en `http://localhost:3000`.

### 3. Frontend (`evm-frontend`)

En otra terminal:

```bash
cd evm-frontend
npm install
npm run dev
```

La aplicación quedará disponible en `http://localhost:4200`.

> El frontend consume la API a través de `apiUrl` definido en `src/environments/environment.ts` (`http://localhost:3000/api` por defecto).

## Scripts disponibles

**Backend (`evm-backend`)**

| Script | Descripción |
| --- | --- |
| `npm run dev` | Levanta el servidor en modo desarrollo con recarga automática |
| `npm run build` | Compila el proyecto TypeScript |
| `npm start` | Compila y ejecuta el proyecto compilado |
| `npm run db:migrate` | Ejecuta las migraciones de Prisma |
| `npm run db:seed` | Ejecuta el script de seed |
| `npm run db:studio` | Abre Prisma Studio |
| `npm test` | Ejecuta las pruebas unitarias e integración con Jest |

**Frontend (`evm-frontend`)**

| Script | Descripción |
| --- | --- |
| `npm run dev` | Levanta el servidor de desarrollo de Angular |
| `npm run build` | Compila el proyecto para producción |
| `npm test` | Ejecuta las pruebas unitarias con Karma/Jasmine |
