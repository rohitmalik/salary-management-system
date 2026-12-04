# AI-Assisted Development

## 1. Development Approach

AI tools were used as an engineering assistant throughout development.

The goal was to accelerate implementation while keeping
architecture, correctness and engineering quality under human review.

AI assistance was used for:

- Breaking requirements into implementation milestones.
- Designing database tables, relationships and constraints.
- Reviewing API structure and naming.
- Suggesting Rails and Next.js implementation patterns.
- Drafting automated tests.
- Debugging runtime and compatibility errors.
- Reviewing deployment configuration.
- Preparing technical documentation.

## 2. Representative Prompts and Tasks

### Product Planning

Task:
"Design a minimal salary management application for an HR Manager
managing 10,000 employees. Prioritize core functionality,
maintainability and performance."

### Database Design

Task:
"Design a normalized PostgreSQL schema for employees, countries
and departments. Include unique constraints, foreign keys,
salary validation and indexes for analytics."

### Bulk Seeding

Task:
"Implement a repeatable employee seed script that generates
10,000 full names from first_names.txt and last_names.txt,
uses batch insertion, and avoids duplicate employee codes."

### Analytics

Task:
"Implement country-level minimum, maximum and average salary
analytics and average salary grouped by job title using SQL
aggregation rather than loading all employees into memory."

### Testing

Task:
"Create deterministic RSpec model and request tests for
employee validation, CRUD operations, search, pagination
and salary analytics."

### Debugging

Task:
"Investigate the Rails JSON rendering compatibility error,
identify the dependency issue, and recommend a minimal
version-compatible fix."

## 3. Human Review and Validation

AI-generated suggestions were not treated as automatically correct.

Development decisions and generated code were reviewed by
running commands, inspecting implementation and validating behavior.

Verification included:

- Rails migration and database checks.
- RSpec test execution.
- Rails Zeitwerk checks.
- Next.js linting and production builds.
- Production API requests.
- Browser-based UI testing.
- Live employee create, update and delete operations.

## 4. Verified Test Results

Backend:

31 RSpec examples, 0 failures.

Frontend:

- ESLint completed successfully.
- Next.js production build completed successfully.
- TypeScript compilation completed successfully.

Production checks:

- Rails health endpoint returned HTTP 200.
- Countries endpoint returned country master data.
- Analytics overview returned 10,000 employees across 8 countries.
- Employee listing, search and pagination were exercised.
- Employee creation, update and deletion were exercised.

## 5. Engineering Responsibility

The developer remains responsible for:

- Reviewing AI-generated code.
- Choosing the final architecture.
- Running tests and verifying outputs.
- Reviewing security and deployment settings.
- Protecting credentials and secrets.
- Ensuring that documented behavior matches the application.

AI is used to accelerate engineering work, not to replace
technical understanding, verification or accountability.
EOF