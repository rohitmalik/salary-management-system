
# PeoplePulse – Salary Management System

A full-stack salary management platform designed for an HR Manager
to manage employees and analyze salary information across countries.

## Live Application

- Frontend: https://salary-management-system-peach.vercel.app
- Backend API: https://peoplepulse-api-p9a9.onrender.com
- Health Check: https://peoplepulse-api-p9a9.onrender.com/up

## Technology Stack

### Backend
- Ruby 3.3.6
- Ruby on Rails 8
- PostgreSQL 16
- RSpec
- ActiveRecord

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS
- Recharts
- Lucide React

### Infrastructure
- Render – Rails API and PostgreSQL
- Vercel – Next.js frontend
- GitHub – Version control

## Features

### Employee Management
- Create, view, update and delete employees.
- Search by name, email, employee code and job title.
- Filter employees by country.
- Server-side pagination.
- Employment status management.

### Salary Analytics
- Minimum salary by country.
- Maximum salary by country.
- Average salary by country.
- Average salary by job title.
- Employee distribution by country.
- Currency-aware salary presentation.

Salary calculations are performed within each country.
The application does not compare different currencies directly.

### Bulk Seeding
- Generates 10,000 employees.
- Reads first names and last names from text files.
- Uses PostgreSQL bulk insertion through insert_all.
- Inserts records in batches of 1,000.
- Uses unique employee codes for repeatable seeding.

## Database Design

### Countries
- name
- iso_code
- currency_code

### Departments
- name

### Employees
- employee_code
- full_name
- email
- job_title
- country_id
- department_id
- salary
- joining_date
- employment_status

Important constraints:
- Unique employee code.
- Unique employee email.
- Unique country ISO code.
- Non-negative salary.
- Valid employment status.
- Foreign key relationships.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/v1/employees | List employees |
| POST | /api/v1/employees | Create employee |
| GET | /api/v1/employees/:id | View employee |
| PATCH | /api/v1/employees/:id | Update employee |
| DELETE | /api/v1/employees/:id | Delete employee |
| GET | /api/v1/countries | List countries |
| GET | /api/v1/departments | List departments |
| GET | /api/v1/analytics/overview | Organization metrics |
| GET | /api/v1/analytics/countries/:country_id | Country salary metrics |
| GET | /api/v1/analytics/job_titles?country_id=1 | Job-title salary metrics |
| GET | /up | Health check |

## Local Development

### Backend

```bash
cd backend
bundle install

bin/rails db:create
bin/rails db:migrate
bin/rails db:seed

bin/rails server -p 3001