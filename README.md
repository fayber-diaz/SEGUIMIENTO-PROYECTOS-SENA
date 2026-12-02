# Seguimiento de Proyectos SENA (MVP)

Aplicación web para la gestión y seguimiento de proyectos formativos del SENA (Tecnólogo en Análisis y Desarrollo de Software - ADSO). Permite administrar equipos, proyectos, tableros Kanban y evidencias de cumplimiento con control de acceso por roles.

## Despliegue en producción

- **Aplicación Web (Frontend - Vercel):** https://seguimiento-proyectos-sena-frontend.vercel.app
- **API REST (Backend - Render):** https://seguimiento-proyectos-sena.onrender.com
- **Verificación de Base de Datos:** https://seguimiento-proyectos-sena.onrender.com/api/test-db

> **Nota:** El backend se encuentra alojado en el plan gratuito de Render. Si lleva más de 15 minutos inactivo, la primera petición puede tardar entre 30 y 50 segundos mientras el servidor se activa.

---

## Funcionalidades principales

- **Autenticación y roles:** Registro e inicio de sesión con contraseñas cifradas (`bcryptjs`) y tokens JWT.
- **Gestión de proyectos y equipos:** Creación, consulta y administración de proyectos formativos.
- **Tablero Kanban:** Seguimiento visual de tareas por estado (_Pendiente_, _En progreso_, _Finalizado_) con interfaz minimalista estilo Linear.
- **Control de evidencias:** Regla de negocio que bloquea el cierre de una tarea en estado _Finalizado_ si no cuenta con al menos una evidencia adjunta.

---

## Stack tecnológico

| Capa                                  | Tecnologías                                                |
| :------------------------------------ | :--------------------------------------------------------- |
| **Frontend**                          | React, Vite, JavaScript, CSS                               |
| **Backend**                           | Node.js, Express, JWT, bcryptjs, CORS                      |
| **Base de datos**                     | PostgreSQL (Docker en local / Neon en producción)          |
| **Despliegue y control de versiones** | Vercel, Render, Neon, Git & GitHub (`DEV` → `QA` → `main`) |

---

## Estructura del proyecto

```text
SEGUIMIENTO-PROYECTOS-SENA/
├── 1. ANALISIS/
├── 2. EJECUCION/
├── 3. DESARROLLO/
│   ├── backend/      # API REST en Express + configuración PostgreSQL
│   └── frontend/     # Aplicación React + Vite
├── 4. EVALUACION/
└── README.md
```
