# Verification results

## MySQL and REST workflow

The application was started against MySQL 8.4.4 with the supplied schema and InnoDB tables. The Postman collection was executed with Newman against the running Spring Boot API. All 21 requests and 26 assertions passed. The full run is recorded in [postman-results.json](postman-results.json).

| Scenario | Expected | Actual |
|---|---|---|
| Register patient | HTTP 201 | HTTP 201 |
| Create availability slot | HTTP 201 | HTTP 201 |
| Book appointment | HTTP 201 | HTTP 201 |
| Read booked slot | BOOKED | BOOKED |
| Book same slot again | HTTP 409 | HTTP 409 |
| Reschedule | HTTP 200 | HTTP 200 |
| Read previous slot | AVAILABLE | AVAILABLE |
| Read new slot | BOOKED | BOOKED |
| Cancel appointment | HTTP 200 | HTTP 200 |
| Read cancelled slot | AVAILABLE | AVAILABLE |
| Submit invalid patient | HTTP 400 | HTTP 400 |
| Read cancelled appointment | CANCELLED | CANCELLED |
| Concurrent requests for one slot | One 201 and one 409 | One 201 and one 409 |

The concurrent check used two simultaneous HTTP requests against MySQL. Its result is recorded in [concurrency-results.json](concurrency-results.json).

An additional [CRUD check](crud-results.json) verified creation, detail reads, updates and deletion of unused departments, doctors, patients and slots. It also checked duplicate codes, overlapping slots, unavailable slots, past dates and malformed phone numbers.

## Automated Java tests

`mvn test` ran three integration tests with an isolated H2 database. The booking lifecycle, input validation and concurrent booking tests passed. H2 is used only by the test suite. The live application and the Newman verification used MySQL.

## Interface and persistence

The Angular production build completed successfully. A fictional patient and doctor were selected in the booking dialog and the appointment was confirmed. The saved appointment appeared in the list. After restarting the API and refreshing the browser, the appointment remained visible.

The screenshots show the responsive interface and live database inspection results.

- [Dashboard](screenshots/dashboard.jpg)
- [Appointments](screenshots/appointments.jpg)
- [MySQL tables and foreign keys](screenshots/mysql-schema.jpg)

The database screenshot was captured from a local, read-only inspection page displaying actual MySQL `information_schema` queries and row counts. MySQL Workbench was not installed in the test environment. The supplied SQL scripts can be opened in Workbench for independent verification.

## Repeating the checks

1. Configure MySQL and start the backend and frontend as described in the README.
2. Run `mvn test` from `backend` and `npm run build` from `frontend`.
3. Import the Postman collection and run it in order. It creates fictional test records in the configured database.
4. Open the dashboard, book a future slot, refresh the page and verify the appointment remains visible.
5. Inspect the browser Network panel for API responses and use the responsive device controls to review the layout.
6. Run `python tests/api-smoke.py` from the project root for additional CRUD checks. The script accepts an optional API base URL and creates then removes unused fictional records.
