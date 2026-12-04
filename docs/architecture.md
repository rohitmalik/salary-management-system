# PeoplePulse – System Architecture

## 1. Overview

PeoplePulse is a full-stack salary management application for an
HR Manager managing an organization with approximately 10,000 employees.

The application separates the presentation layer, API layer and
relational database to keep responsibilities clear and maintainable.

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript |
| UI | Tailwind CSS |
| Charts | Recharts |
| Backend | Ruby on Rails 8 |
| API | REST / JSON |
| Database | PostgreSQL 16 |
| Backend tests | RSpec |
| Frontend hosting | Vercel |
| Backend hosting | Render |
| Source control | GitHub |

## 3. High-Level Architecture

```mermaid
flowchart TD
    HR[HR Manager / Browser]
    UI[Next.js Application<br/>Vercel]
    API[Rails 8 REST API<br/>Render]
    DB[(PostgreSQL<br/>Render)]

    HR --> UI
    UI -->|HTTPS / JSON| API
    API --> DB
    DB --> API
    API --> UI
    UI --> HR