# Course Catalog — Fullstack Application

[![Java 17](https://img.shields.io/badge/Java-17-141413?style=flat-square)](https://openjdk.org/)
[![Spring Boot 4.2](https://img.shields.io/badge/Spring_Boot-4.2-141413?style=flat-square)](https://spring.io/projects/spring-boot)
[![React 19](https://img.shields.io/badge/React-19-141413?style=flat-square)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-141413?style=flat-square)](https://www.typescriptlang.org/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-141413?style=flat-square)](https://tailwindcss.com/)
[![PostgreSQL 16](https://img.shields.io/badge/PostgreSQL-16-141413?style=flat-square)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-Multi--Stage-141413?style=flat-square)](https://www.docker.com/)

A fullstack modernization of a classic course management API into a production-ready cloud architecture. Built as a clean monorepo pairing a containerized **Spring Boot 4.2** REST API backed by **PostgreSQL 16** (versioned with Flyway) with a **React 19 + TypeScript** single-page application styled in an original *Academic Editorial Index* aesthetic.

---

## Live Demo

- **Frontend (Vercel):** https://course-catalog-web.vercel.app
- **REST API (Render):** https://course-catalog-api-oko0.onrender.com/api/v1/courses

> **Note:** The backend runs on Render's free tier and scales to zero after inactivity. The first request after an idle period may take 30–50 seconds to wake up; the frontend surfaces a non-intrusive warm-up notice automatically if loading exceeds 3 seconds.

---

## Demo Preview

Live capture against the production environment showing dynamic workload filtering, debounced title search, slide-over course creation, and real-time RFC 7807 `409 Conflict` validation directly from the Render backend:

![Course Catalog live demo](docs/assets/demo.gif)

---

## Responsive Views

<table>
  <tr>
    <th width="74%">Desktop (1440×900)</th>
    <th width="26%">Mobile (390×844)</th>
  </tr>
  <tr>
    <td valign="top">
      <img src="docs/assets/desktop.png" alt="Course Catalog desktop view" width="100%" />
    </td>
    <td valign="top">
      <img src="docs/assets/mobile.png" alt="Course Catalog mobile view" width="100%" />
    </td>
  </tr>
</table>

---

## Architecture & Engineering Highlights

```mermaid
flowchart LR
    Client["Browser"] --> Vercel["Vercel<br/>React 19 + TypeScript + Vite"]
    Vercel -->|"HTTPS / JSON (CORS)"| Render["Render<br/>Spring Boot 4.2 (Docker)"]
    Render -->|"JDBC + SSL (Direct)"| Neon["Neon<br/>PostgreSQL 16 + Flyway"]
```

- **Strict API Contracts & DTO Isolation:** All request and response payloads use Java `record` DTOs validated with Jakarta Bean Validation; JPA entities are never exposed directly at the controller boundary.
- **Dynamic Filtering with Spring Data JPA 4:** Combines `JpaSpecificationExecutor<Course>` and explicit `CriteriaBuilder` predicates for optional case-insensitive title search, workload filtering, and active status filtering without deprecated `Specification.where(null)` calls.
- **Stable Pagination (`VIA_DTO`):** Configured with `@EnableSpringDataWebSupport(pageSerializationMode = VIA_DTO)` so paginated responses guarantee a stable `{ content, page }` JSON contract.
- **Soft Delete & Persistence Discipline:** Courses are deactivated logically (`active = false`) instead of hard-deleted, `spring.jpa.open-in-view` is disabled (`false`), JPA entities avoid Lombok `@Data` with Hibernate proxy-safe `equals`/`hashCode`, and schema evolution is strictly managed via Flyway migrations with `hibernate.ddl-auto=validate`.
- **Standardized Error Handling (RFC 7807):** Centralized `@RestControllerAdvice` returns `ProblemDetail` (`application/problem+json`) responses with `title`, `status`, `detail`, `timestamp`, and structured `fieldErrors` mapped inline to form inputs on the frontend.
- **Production Container Hardening:** Multi-stage `backend/Dockerfile` (`eclipse-temurin:17-jdk-alpine` → `17-jre-alpine`), non-root runtime user, dynamic `${PORT:9090}` binding, and memory-tuned JVM flags (`-XX:MaxRAMPercentage=75.0 -XX:+UseSerialGC`) for 512 MB containers.
- **Editorial Frontend Craft:** Zero-dependency native `fetch` client with typed `ApiError` handling, Tailwind CSS v4 `@theme` design tokens, 300ms debounced search, inline two-step deactivation confirmation, and slide-over drawer editing.

---

## API Reference

Base path: `/api/v1/courses`

| Method | Endpoint | Description | Success Status |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/courses` | Create a new course (`Location` header included) | `201 Created` |
| `GET` | `/api/v1/courses` | Paginated list with optional `search`, `workload`, `active`, `page`, `size`, `sort` | `200 OK` |
| `GET` | `/api/v1/courses/{id}` | Retrieve a single course by UUID | `200 OK` |
| `PUT` | `/api/v1/courses/{id}` | Update course details and active status | `200 OK` |
| `DELETE` | `/api/v1/courses/{id}` | Soft-deactivate a course (`active = false`) | `204 No Content` |

### RFC 7807 `ProblemDetail` Error Examples

**400 Bad Request (Validation Failed):**
```json
{
  "title": "Validation Failed",
  "status": 400,
  "detail": "One or more fields have invalid values",
  "timestamp": "2026-12-16T21:44:55.357605Z",
  "fieldErrors": {
    "title": "Title is required"
  }
}
```

**409 Conflict (Duplicate Course Title):**
```json
{
  "title": "Duplicate Course Title",
  "status": 409,
  "detail": "A course with title 'Spring Boot 4 & RESTful APIs' already exists",
  "timestamp": "2026-12-16T21:44:55.317273Z"
}
```

---

## Repository Layout

```text
.
├── backend/          # Spring Boot 4.2 REST API, Flyway migrations, unit & slice tests, Dockerfile
├── frontend/         # React 19 + TypeScript + Vite + Tailwind CSS v4 SPA
├── docs/assets/      # Production screenshots and demo GIF
├── docker-compose.yml
└── PROJECT_RULES.md
```

---

## Running Locally

### Prerequisites
- Docker & Docker Compose
- Java 17+ (Maven Wrapper included in `backend/`)
- Node.js 20+ & npm

### 1. Start PostgreSQL 16
```bash
docker compose up -d
```

### 2. Run the Backend (`http://localhost:9090`)
Flyway applies `V1__create_courses_table.sql` automatically on startup.
```bash
cd backend
./mvnw spring-boot:run
```

### 3. Run the Frontend (`http://localhost:5173`)
In a separate terminal from the repository root:
```bash
npm --prefix frontend install
npm --prefix frontend run dev
```
By default, Vite proxies `/api` requests to `http://localhost:9090`. To point the local dev server to the deployed Render API instead, set `VITE_DEV_PROXY_TARGET=https://course-catalog-api-oko0.onrender.com`.

### Environment Variables

| Scope | Variable | Default | Description |
| :--- | :--- | :--- | :--- |
| Backend | `PORT` | `9090` | HTTP server port |
| Backend | `DB_URL` | `jdbc:postgresql://localhost:5432/courses_db` | PostgreSQL JDBC URL (use direct non-pooler host for Flyway) |
| Backend | `DB_USERNAME` | `postgres` | PostgreSQL username |
| Backend | `DB_PASSWORD` | `postgres` | PostgreSQL password |
| Backend | `CORS_ALLOWED_ORIGINS` | `http://localhost:5173` | Comma-separated list of allowed frontend origins |
| Frontend | `VITE_API_BASE_URL` | *(empty)* | Production API origin (leave empty in dev to use Vite proxy) |
| Frontend | `VITE_DEV_PROXY_TARGET` | `http://localhost:9090` | Dev proxy target for `/api` requests |

---

## Automated Tests & Build Verification

Run the 13 isolated backend tests (7 unit tests in `CourseServiceTest` + 6 `@WebMvcTest` slice tests in `CourseControllerTest`, no database required):

```bash
cd backend
./mvnw test -Dtest=CourseServiceTest,CourseControllerTest
```

Verify strict TypeScript compilation and Vite production bundle:

```bash
npm --prefix frontend run build
```
