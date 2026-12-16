# Project Rules & Engineering Standards

## 1. Language & Naming (100% English)
- Use **100% English** across the entire repository:
  - Source code, identifiers, variables, methods, classes, and tests
  - Java packages (base package: `com.courses.api`)
  - Database schemas, tables, columns, constraints, and Flyway migrations
  - REST API routes and query parameters (e.g., `/api/v1/courses`)
  - UI copy, labels, validation messages, and documentation
  - Code comments and Javadocs
  - Git commit messages following **Conventional Commits** (`feat:`, `fix:`, `chore:`, `refactor:`, `docs:`, `test:`, `build:`, `ci:`)

## 2. Repository Structure
- `backend/` — Spring Boot REST API
- `frontend/` — React + TypeScript + Vite + Tailwind CSS SPA
- `docker-compose.yml` — Local infrastructure services (PostgreSQL 16)

## 3. Backend Standards
- **Stack**: Java 21, Spring Boot, Spring Data JPA, Jakarta Bean Validation, Flyway, PostgreSQL.
- **DTOs**: Use Java `record` types for all request and response DTOs. Never expose JPA entities directly in controllers.
- **JPA Entities**:
  - **Never** use Lombok `@Data` on JPA entities.
  - Prefer explicit `equals`/`hashCode` based on business key or safe identifier semantics, or `@Getter` / `@Setter` with controlled constructors.
  - Keep `spring.jpa.open-in-view=false` at all times; load required associations explicitly in repositories/services.
  - Keep `spring.jpa.hibernate.ddl-auto=validate`; all schema changes must be versioned via Flyway SQL migrations in `backend/src/main/resources/db/migration`.
- **Validation & Error Handling**:
  - Validate API inputs with Jakarta Bean Validation annotations (`@Valid`, `@NotBlank`, etc.).
  - Return standardized **RFC 7807** `ProblemDetail` responses for all API errors via a centralized `@RestControllerAdvice`.

## 4. Frontend Standards
- **Stack**: React, TypeScript (strict mode), Vite, Tailwind CSS.
- Keep components modular, strongly typed, and aligned with backend API contracts.

## 5. AI Agent & Workflow Rules
- **Minimal Scope**: Only read and edit files directly related to the current task.
- **No Unsolicited Refactoring**: Never refactor, reformat, or modify unrelated files outside the requested task scope.
