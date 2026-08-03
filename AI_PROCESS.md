# Proceso de Construcción con IA

Este documento recopila, en orden cronológico, cada uno de los prompts utilizados para construir el proyecto **Earned Value Management (EVM)** — backend (Node.js/Express/Prisma) y frontend (Angular 20) — con la ayuda de un asistente de IA actuando como Ingeniero de Software Senior / Tech Lead.

Cada prompt se muestra **tal como fue redactado y enviado originalmente**, sin modificaciones de contenido.

## Índice

**Backend**

1. [Diseño de la base de datos e infraestructura inicial](#1-diseño-de-la-base-de-datos-e-infraestructura-inicial)
2. [CRUD de la entidad `Project`](#2-crud-de-la-entidad-project)
3. [CRUD de la entidad `Activity`](#3-crud-de-la-entidad-activity)
4. [Servicio de dominio para el cálculo de EVM](#4-servicio-de-dominio-para-el-cálculo-de-evm)
5. [Consolidación de EVM a nivel de proyecto](#5-consolidación-de-evm-a-nivel-de-proyecto)
6. [Suite de pruebas unitarias exhaustiva del `EvmCalculationService`](#6-suite-de-pruebas-unitarias-exhaustiva-del-evmcalculationservice)

**Frontend**

7. [Layout principal (Navbar, Sidebar, Dashboard y Routing)](#7-layout-principal-navbar-sidebar-dashboard-y-routing)
8. [CRUD de proyectos en el frontend](#8-crud-de-proyectos-en-el-frontend)
9. [Dashboard de Valor Ganado (EVM)](#9-dashboard-de-valor-ganado-evm)

---

## 1. Diseño de la base de datos e infraestructura inicial

> **Objetivo:** definir el `docker-compose.yml`, variables de entorno, `schema.prisma` (modelos `Project` y `Activity`) y el script de seed inicial.

```text
Actúa como un Ingeniero de Software Senior experto en Node.js, TypeScript, PostgreSQL, Prisma y Clean Architecture.

Estoy iniciando el desarrollo de una API RESTful para gestionar proyectos y evaluar su estado mediante la metodología de Valor Ganado (EVM). Necesito que me ayudes con el primer paso: el diseño de la base de datos y la infraestructura inicial.

**Requerimientos técnicos:**

- Stack: Node.js, Express, TypeScript, Prisma ORM, PostgreSQL.
- Contenedores: Uso de Docker para la base de datos.
**Estructura de Modelos de Base de Datos (Prisma):**

1. **Modelo Project**: Debe contener un ID (UUID), nombre, descripción, fecha de creación y actualización, y una relación de uno a muchos con el modelo Activity.
2. **Modelo Activity**: Cada actividad debe registrar estrictamente los siguientes datos:

- Nombre
- Presupuesto total planificado (BAC - Budget at Completion) de tipo decimal o float.
- Porcentaje de avance planificado a la fecha de corte (decimal o float).
- Porcentaje de avance real completado (decimal o float).
- Costo real incurrido hasta la fecha (AC - Actual Cost) de tipo decimal o float.
- Relación con el proyecto al que pertenece.
**Entregables que necesito de ti:**

1. El archivo `docker-compose.yml` para levantar PostgreSQL de forma local.
2. El archivo `.env` con las variables de entorno necesarias (incluyendo `DATABASE_URL`).
3. El archivo `schema.prisma` con la definición de los modelos `Project` y `Activity` y sus relaciones.
4. Un script de semilla (`seed.ts`) que inserte 1 proyecto de prueba y 3 actividades asociadas a ese proyecto para validar los cálculos más adelante.
5. Los comandos exactos de terminal (usando npx prisma) para ejecutar las migraciones iniciales y correr el seed.
Por favor, asegúrate de que el código sea limpio y cumpla con buenas prácticas de nombrado en inglés.
```

---

## 2. CRUD de la entidad `Project`

> **Objetivo:** implementar el CRUD completo de `Project` siguiendo Clean Architecture (dominio, casos de uso, infraestructura con Prisma y presentación con Express), junto con pruebas de integración.

```text
Actúa como un Ingeniero de Software Senior experto en Node.js, TypeScript, Express y Clean Architecture.

Ya tengo configurada mi base de datos con Prisma y PostgreSQL. El siguiente paso es implementar el CRUD completo para la entidad `Project` (Crear, Obtener uno, Listar todos, Actualizar y Eliminar) siguiendo estrictamente los principios de Clean Architecture y Clean Code.

**Requerimientos de Arquitectura:**

1. **Capa de Dominio (`domain/`):** Crea la entidad `Project` y la interfaz del repositorio (`ProjectRepository`) para aplicar la inversión de dependencias.
2. **Capa de Aplicación / Casos de Uso (`application/`):** Crea un caso de uso independiente para cada operación (`CreateProject`, `GetProject`, `ListProjects`, `UpdateProject`, `DeleteProject`).
3. **Capa de Infraestructura (`infrastructure/`):** Implementa el repositorio utilizando Prisma (`PrismaProjectRepository`).
4. **Capa de Presentación (`presentation/`):** Crea los controladores de Express y el archivo de rutas (`project.routes.ts`).
**Reglas estrictas de Clean Code:**

- **CERO lógica de negocio en los controladores.** El controlador solo debe recibir la petición, llamar al caso de uso y devolver la respuesta HTTP adecuada.
- Utiliza nombres de variables, métodos y clases descriptivos en inglés.
- Maneja los códigos de estado HTTP correctamente (ej. 201 para creación, 200 para éxito, 404 para no encontrado).
- No utilices "magic numbers" ni dejes código comentado.
**Pruebas de Integración:**

- Genera las pruebas de integración utilizando `Jest` y `Supertest` para los endpoints creados.
- Las pruebas deben validar los contratos de respuesta (cuerpo de la petición, cuerpo de la respuesta y códigos de estado HTTP) para cada una de las operaciones del CRUD.
```

---

## 3. CRUD de la entidad `Activity`

> **Objetivo:** implementar el CRUD de `Activity` (sin lógica de cálculo EVM), validando la asociación con un `projectId` existente.

```text
Actúa como un Ingeniero de Software Senior experto en Node.js, TypeScript y Clean Architecture.

Continuando con el desarrollo de la API RESTful, el siguiente paso es implementar el CRUD para la entidad `Activity`.

**REGLA DE ORO PARA ESTE PASO:**
Esta fase es estrictamente para la gestión y persistencia de datos (CRUD). **NO** debes implementar ninguna lógica matemática ni cálculo de la metodología EVM (Planned Value, Earned Value, etc.) en estos casos de uso. Eso se manejará en un servicio de dominio independiente más adelante.

**Requerimientos de Arquitectura para `Activity`:**

1. **Capa de Dominio (`domain/`):** Crea la entidad `Activity` y la interfaz del repositorio (`ActivityRepository`).
2. **Capa de domain / Casos de Uso (`application/`):** Implementa los casos de uso: `CreateActivity`, `UpdateActivity`, `DeleteActivity`, `GetActivity` y `ListActivitiesByProject`.

- *Nota importante:* En la creación y actualización, se debe validar que la actividad quede correctamente asociada a un `projectId` existente.
3. **Capa de Infraestructura (`infrastructure/`):** Implementa el repositorio utilizando Prisma (`PrismaActivityRepository`).
4. **Capa de Presentación (`presentation/`):** Crea los controladores y el archivo de rutas (`activity.routes.ts`). Asegúrate de que las rutas permitan listar las actividades de un proyecto específico (ej. `GET /projects/:projectId/activities`).
**Reglas estrictas de Clean Code:**

- Cero lógica de negocio o cálculos en los controladores o repositorios.
- Utiliza nombres de variables descriptivos en inglés (ej. `budgetAtCompletion` para BAC, `actualCost` para AC).
- Maneja los errores correctamente (ej. devolver 404 si se intenta asociar una actividad a un proyecto que no existe).
**Pruebas de Integración:**

- Genera las pruebas de integración utilizando `Jest` y `Supertest` para los endpoints creados.
- Valida los contratos de respuesta y los flujos básicos (ej. crear una actividad asociada a un proyecto y luego listarla).
```

---

## 4. Servicio de dominio para el cálculo de EVM

> **Objetivo:** aislar la lógica pura de cálculo de indicadores EVM (PV, EV, CV, SV, CPI, SPI, EAC, VAC) en `EvmCalculationService`, incluyendo el manejo de casos borde (división por cero) y pruebas unitarias.

```text
Actúa como un Ingeniero de Software Senior experto en TypeScript y Clean Architecture.

Necesito implementar la capa de lógica de negocio pura para calcular los indicadores de la metodología de Valor Ganado (EVM). Esta lógica debe estar totalmente aislada en un Servicio de Dominio (ej. `EvmCalculationService`), sin dependencias de frameworks, bases de datos o controladores.

**Fórmulas que el servicio debe implementar:**

- PV = % planificado * BAC
- EV = % completado * BAC
- CV = EV - AC
- SV = EV - PV
- CPI = EV / AC
- SPI = EV / PV
- EAC = BAC / CPI
- VAC = BAC - EAC
**Requerimientos de la función de cálculo:**

1. Debe recibir como entrada: `budgetAtCompletion` (BAC), `plannedPercentage`, `actualPercentage`, y `actualCost` (AC). *Asume que los porcentajes llegan en formato decimal (ej. 0.5 para 50%).*
2. Debe retornar un objeto con los valores calculados: `PV`, `EV`, `CV`, `SV`, `CPI`, `SPI`, `EAC`, y `VAC`.
3. **Casos Borde (Crítico):**

- Si `AC` es 0, el cálculo de `CPI` provocaría una división por cero. Maneja esto devolviendo 1 (asumiendo eficiencia perfecta si no hay costo) o manejando el límite de forma matemática segura.
- Si `PV` es 0, el cálculo de `SPI` provocaría división por cero. Manéjalo de forma similar.
- Si `CPI` es 0, evita división por cero en `EAC`.
4. **Interpretación:** El servicio también debe retornar dos propiedades en texto: `cpiInterpretation` y `spiInterpretation`.

- Para CPI: Si > 1 "Bajo presupuesto", si < 1 "Sobre presupuesto", si = 1 "En presupuesto".
- Para SPI: Si > 1 "Adelantado", si < 1 "Atrasado", si = 1 "A tiempo".
**Pruebas Unitarias (Jest):**
Escribe el archivo de pruebas unitarias (`evm-calculation.service.spec.ts`) con una cobertura exhaustiva. Incluye estrictamente los siguientes casos de prueba:

- Valores normales y esperados.
- Caso donde AC = 0.
- Caso donde PV = 0 (avance planificado = 0).
- Caso donde el avance real es = 0.
Aplica principios de Clean Code, evita "magic numbers" y documenta la función principal.
```

---

## 5. Consolidación de EVM a nivel de proyecto

> **Objetivo:** agregar `calculateProjectConsolidatedEvm` al servicio de dominio, crear el caso de uso `GetProjectEvmSummary` y exponer el endpoint `GET /projects/:id/summary`.

```text
Actúa como un Ingeniero de Software Senior experto en TypeScript y Clean Architecture.

Necesito implementar la consolidación de los indicadores EVM a nivel de proyecto. Para esto, no debemos mezclar lógica en el controlador, sino orquestar el cálculo en la capa de Aplicación utilizando el servicio de Dominio que ya creamos.

**Requerimientos de Arquitectura:**

1. **Capa de Dominio (`EvmCalculationService`):**
Agrega un nuevo método llamado `calculateProjectConsolidatedEvm(activities: Activity[])`.
*Regla matemática estricta:* Para calcular el consolidado, PRIMERO debes sumar los valores absolutos de todas las actividades: `totalBAC`, `totalPV`, `totalEV`, y `totalAC`.
SEGUNDO, utiliza esos totales para calcular el `totalCPI`, `totalSPI`, `totalCV`, `totalSV`, `totalEAC` y `totalVAC` del proyecto utilizando las fórmulas estándar. **Bajo ninguna circunstancia debes promediar los CPIs o SPIs individuales.**
El método debe devolver los totales y las interpretaciones de estado del proyecto.
2. **Capa de domain (`domain/`):**
Crea un caso de uso llamado `GetProjectEvmSummary`.
Este caso de uso debe:

- Recibir el `projectId`.
- Usar el `ProjectRepository` para verificar que el proyecto existe.
- Usar el `ActivityRepository` para obtener todas las actividades asociadas.
- Iterar sobre las actividades calculando el EVM individual de cada una (usando el método base del `EvmCalculationService`).
- Calcular el consolidado del proyecto llamando a `calculateProjectConsolidatedEvm`.
- Retornar un objeto estructurado que contenga: la información del proyecto, el resumen consolidado (`projectSummary`) y el array de actividades con sus respectivos indicadores calculados (`activitiesDetails`).
3. **Capa de Presentación (`presentation/`):**
Crea el endpoint `GET /projects/:id/summary` en el controlador y enrúta lo adecuadamente.
**Pruebas (Jest):**

- **Unit Tests:** Agrega pruebas unitarias en el `EvmCalculationService` para validar que la consolidación matemática suma correctamente y maneja el caso de un array de actividades vacío (debería devolver ceros de forma segura).
- **Integration Tests:** Crea una prueba para el endpoint de resumen, validando la estructura del JSON de respuesta.
```

---

## 6. Suite de pruebas unitarias exhaustiva del `EvmCalculationService`

> **Objetivo:** asegurar cobertura del 100% en `EvmCalculationService`, cubriendo valores normales, divisiones por cero y proyectos sin actividades.

```text
Actúa como un Ingeniero de Software Senior especialista en Testing y Clean Architecture.

He terminado de implementar la lógica de negocio en mi `EvmCalculationService`. Ahora necesito crear una suite de pruebas unitarias exhaustiva utilizando `Jest` para asegurar una cobertura del 100% en este archivo, cumpliendo con los estándares más estrictos de calidad.

**Contexto de las pruebas:**
El servicio calcula los indicadores de Valor Ganado (PV, EV, CV, SV, CPI, SPI, EAC, VAC) a nivel individual de actividad y también cuenta con un método para consolidar los totales a nivel de proyecto.

**Casos de prueba estrictos a implementar:**
Escribe los test cases (`it` o `test`) cubriendo obligatoriamente los siguientes escenarios descritos en los requerimientos del negocio:

1. **Valores normales:** Cálculos matemáticos estándar donde el proyecto va bien, y donde va mal (para validar las interpretaciones correctas de CPI y SPI como "Bajo presupuesto", "Adelantado", etc.).
2. **AC = 0 (Costo Real cero):** Validar que el cálculo de `CPI` y `EAC` no arroje errores por división por cero ni devuelva `NaN` o `Infinity` de forma incontrolada.
3. **PV = 0 (Valor Planificado cero):** Validar que el cálculo de `SPI` no falle por división por cero.
4. **Avance real = 0:** Validar que el `EV` (Earned Value) sea 0 y que las varianzas reflejen correctamente el atraso.
5. **Sin actividades:** Validar qué sucede cuando se llama al método de consolidación de proyecto enviando un array de actividades vacío `[]`. Debe retornar todos los totales en 0 y los índices en 1.
6. **Proyecto vacío pero con presupuesto:** Actividades recién creadas donde el porcentaje de avance planificado y real son 0, y el costo es 0.
**Reglas para el código de las pruebas:**

- Utiliza el patrón AAA (Arrange, Act, Assert).
- Evita generar números aleatorios; usa valores fijos y claros que faciliten entender la matemática (por ejemplo, BAC de 1000, avance del 0.5).
- Verifica tanto los números (valores absolutos e índices) como las cadenas de texto (las interpretaciones de CPI y SPI).
```

---

## 7. Layout principal (Navbar, Sidebar, Dashboard y Routing)

> **Objetivo:** construir la base visual del frontend en Angular 20 con Standalone Components y Signals: `Navbar`, `Sidebar`, `MainLayout`, `Dashboard` y el enrutamiento raíz.

```text
Actúa como un Tech Lead y Arquitecto Frontend experto en Angular 20.

He finalizado el backend de mi aplicación y ahora voy a iniciar el frontend. Necesito que me ayudes a construir el layout principal del proyecto (Navbar, Sidebar, Dashboard base y Routing).

**Requerimientos de Arquitectura y Buenas Prácticas:**

1. **Versión:** Angular 20 puro.
2. **Paradigma:** Uso estricto de **Standalone Components** (nada de NgModules).
3. **Reactividad:** Uso exclusivo de **Signals** para el manejo de estados. No utilices RxJS/BehaviorSubjects para el estado de la UI.
4. **Estructura de carpetas (Clean Architecture visual):**

- `src/app/core/layout/`: Aquí deben ir el `NavbarComponent`, `SidebarComponent` y un `MainLayoutComponent` que los agrupe mediante `<router-outlet>`.
- `src/app/features/dashboard/`: Crea un `DashboardComponent` que será la vista principal (por ahora solo con un título de prueba).
- `src/app/shared/`: (Solo crea la carpeta por ahora).
5. **Integración Base:**

- Configura el `app.config.ts` incluyendo `provideHttpClient()` para estar listos para consumir la API.
- Crea un archivo `environment.ts` con la variable `apiUrl: 'http://localhost:3000/api'` (o la ruta base que corresponda).
**Enrutamiento (`app.routes.ts`):**
Configura las rutas para que la ruta raíz (`''`) cargue el `MainLayoutComponent`, y dentro de sus rutas hijas (children), la ruta por defecto cargue el `DashboardComponent` mediante lazy loading (usando `loadComponent`).

**Entregables que necesito de ti:**

1. El código del `app.config.ts` y `app.routes.ts`.
2. El código de los componentes del layout (`Navbar`, `Sidebar`, `MainLayout`) con un diseño muy básico en HTML/CSS (puedes usar CSS grid/flexbox simple, no requiero librerías externas complejas por el momento).
3. El código inicial del `DashboardComponent`.
Mantén el código limpio, tipado estricto y nombres en inglés.
```

---

## 8. CRUD de proyectos en el frontend

> **Objetivo:** implementar el módulo de gestión de proyectos (modelo, servicio con Signals, listado y formulario reactivo) consumiendo la API del backend.

```text
Actúa como un Tech Lead y Arquitecto Frontend experto en Angular 20.

Necesito implementar el módulo de gestión de proyectos (CRUD) en el frontend. La aplicación utiliza Angular 20 con componentes Standalone y Signals. Ya tengo configurado el enrutamiento base y el `HttpClient`.

**Requerimientos de Arquitectura y Estructura:**

1. **Modelos (`src/app/core/models/project.interface.ts`):**
Crea la interfaz `Project` que coincida con el backend (id, name, description, createdAt).
2. **Servicios (`src/app/core/services/project.service.ts`):**
Crea un servicio inyectable a nivel raíz que consuma la API en `http://localhost:3000/projects`.

- Usa la función `inject(HttpClient)`.
- Implementa los métodos: `getProjects()`, `getProject(id)`, `createProject(data)`, `updateProject(id, data)` y `deleteProject(id)`.
- Gestiona el estado global de la lista de proyectos utilizando un `Signal` (ej. `projects = signal<Project[]>([])`) para que la UI reaccione automáticamente a los cambios.
3. **Componentes (`src/app/features/projects/`):**

- **`ProjectListComponent`:** Una vista que consuma el `ProjectService`. Debe mostrar una tabla o lista clara de proyectos utilizando la nueva sintaxis de control de flujo `@for`. Cada fila debe tener botones para "Editar" y "Eliminar". Al eliminar, debe llamar al servicio y actualizar el signal localmente tras el éxito.
- **`ProjectFormComponent`:** Un formulario reactivo (Reactive Forms) reutilizable tanto para "Crear" como para "Editar". Si recibe un ID por la ruta o input, debe cargar los datos del proyecto y entrar en modo edición.
4. **Enrutamiento:**
Genera las rutas necesarias para este módulo (`/projects`, `/projects/new`, `/projects/edit/:id`) listas para ser integradas en el router principal.
**Reglas estrictas (Clean Code y Angular 20):**

- No utilices `NgModules`. Todo debe ser `standalone: true`.
- Utiliza la nueva inyección de dependencias con `inject()` en lugar del constructor tradicional.
- La UI debe ser clara y funcional, sin requerir librerías de componentes complejas. Un HTML/CSS semántico y limpio es suficiente.
- Implementa manejo de errores básico en las peticiones HTTP.
```

---

## 9. Dashboard de Valor Ganado (EVM)

> **Objetivo:** construir `EvmDashboardComponent`, consumiendo `GET /projects/:id/summary`, con tarjetas de indicadores, semáforos visuales, gráfica comparativa con Chart.js y tabla de detalle por actividad.

```text
Actúa como un Tech Lead y Arquitecto Frontend experto en Angular 20.

Llegamos a la funcionalidad central del frontend: El Dashboard de Valor Ganado (EVM). Necesito crear el componente `EvmDashboardComponent` que consuma el endpoint de consolidación de proyecto (`GET /projects/:id/summary`) y visualice los datos matemáticos de manera clara y directa.

**Requerimientos de UI y Funcionalidad:**

1. **Consolidado del Proyecto (Tarjetas/Cards superiores):**
Muestra los totales del proyecto: PV total, EV total, AC total, CPI total y SPI total.
Implementa estrictamente "Semáforos" visuales (indicadores de estado) para el CPI y SPI totales. La regla visual es:

- 🟢 Verde si el índice es >= 1 (Eficiente / Adelantado).
- 🔴 Rojo si el índice es < 1 (Sobre presupuesto / Atrasado).
2. **Gráfica Comparativa (`Chart.js`):**
Renderiza un gráfico de barras que compare el PV, EV y AC por cada actividad. Utiliza la librería pura de `chart.js` (sin wrappers).
3. **Tabla de Detalles por Actividad:**
Utiliza el control de flujo `@for` para iterar sobre el detalle de las actividades y renderizar una tabla HTML limpia que muestre: Nombre, PV, EV, CV, SV, CPI, SPI, EAC y VAC.
**Requerimientos Técnicos (Angular 20 & Clean Architecture):**

- Usa Standalone Components y la inyección con `inject()`.
- Utiliza Signals para gestionar el estado de los datos del resumen (ej. `summaryData = signal<ProjectSummaryResponse null |>(null)`).
- Para la gráfica, asegúrate de inicializar e instanciar el Chart.js usando `@ViewChild` y `effect()` (o en el ciclo de vida apropiado tras la carga de datos) para garantizar que el canvas HTML ya exista en el DOM.
- Mantén el CSS semántico, ligero y estructurado para que la vista sea fácil de analizar "de un vistazo".
Dame el código completo del componente (TypeScript, HTML y CSS) y asume que el servicio HTTP correspondiente ya existe.
```