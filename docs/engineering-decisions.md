# Engineering Decisions and Trade-offs

## 1. Relational Database

Decision: PostgreSQL.

Reason:

- Employee, country and department data have clear relationships.
- Foreign keys provide referential integrity.
- Unique constraints prevent duplicate business identifiers.
- PostgreSQL supports efficient aggregation and indexing.

Trade-off:

A relational database introduces schema migrations and constraints,
but these benefits are valuable for structured HR data.

## 2. Database Constraints and Validations

Employee records enforce:

- Unique employee code.
- Unique email.
- Required full name and job title.
- Non-negative salary.
- Valid employment status.
- Valid country and department references.

Country ISO codes and department names are unique.

Application validations provide useful error messages.
Database constraints protect data integrity even when writes
bypass model validations.

## 3. Indexing Strategy

Indexes are used for frequently accessed fields:

- Unique index on employee_code.
- Unique index on email.
- Composite index on country_id and job_title.
- Composite index on country_id and employment_status.
- Unique index on country iso_code.
- Unique index on department name.

Trade-off:

Indexes improve relevant reads but add storage and write-maintenance
overhead. Indexes should be selected based on actual query patterns.

## 4. Bulk Employee Seeding

Decision: Use PostgreSQL bulk insertion through ActiveRecord insert_all.

The seeder:

- Reads first names and last names from text files.
- Generates deterministic employee records.
- Uses batches of 1,000.
- Uses unique employee codes to avoid duplicate seeded rows.
- Can be executed repeatedly without duplicating existing seeded employees.

Why not Employee.create! in a loop?

Individual model creation performs separate database operations
and invokes callbacks and validations for every record.

Bulk insertion reduces database round trips and avoids unnecessary
per-record ActiveRecord object creation.

Important trade-off:

insert_all bypasses model validations and callbacks. The seed script
therefore generates valid records explicitly, while database
constraints remain responsible for protecting important invariants.

Idempotency is based on the unique employee_code index.

## 5. Salary Analytics

Decision: Perform calculations in PostgreSQL rather than loading
all employee records into Ruby memory.

Aggregate functions used:

- COUNT
- MIN
- MAX
- AVG

Job-title analytics use database grouping.

Benefits:

- Less application memory usage.
- Less data transferred from PostgreSQL.
- Database engine performs aggregation efficiently.

## 6. Currency Handling

Salary is interpreted in the local currency configured for the employee's country.

We do not calculate one worldwide average across different currencies.

For example, INR, USD, GBP and EUR salaries must not be compared
directly without an explicit conversion policy.

This keeps the current analytics transparent and avoids misleading results.

## 7. Search and Pagination

Employee search and filtering are performed on the server.

Pagination uses database LIMIT and OFFSET, with a default page size
of 20 and a maximum page size of 100.

Trade-off:

Offset pagination is simple and appropriate for this assessment's
10,000 employee dataset.

For substantially larger datasets or deep pagination, keyset
pagination may be preferable.

## 8. Frontend Architecture

Decision: Next.js with TypeScript.

Benefits:

- Typed API response interfaces.
- Component-based UI.
- Clear separation between UI and API access.
- Straightforward deployment on Vercel.

Recharts is used for country distribution and salary visualizations.

## 9. Deployment

Decision:

- Vercel for the frontend.
- Render for Rails and PostgreSQL.

This separates frontend and backend deployments and allows each
service to be configured independently.

Trade-off:

Separate hosting introduces CORS and environment configuration,
which are handled through explicit environment variables.

## 10. Known Limitations and Future Improvements

The current assessment scope does not include authentication
or role-based authorization.

Recommended production improvements:

- Add authenticated HR access and authorization policies.
- Add audit logs for employee salary changes.
- Add database-backed request and service monitoring.
- Add CSV import/export with validation and error reporting.
- Consider keyset pagination for much larger datasets.
- Add database query performance monitoring.
- Introduce currency conversion only with an explicit exchange-rate
  source and reporting policy.
EOF