# PulseCare Hospital Administration

PulseCare is an outpatient administration system for managing departments, doctors, patient registrations, availability and appointments. The Angular interface communicates with a Spring Boot REST API backed by MySQL.

## Problem and objectives

Paper schedules and disconnected patient lists make it difficult to find available appointments and avoid duplicate reservations. PulseCare centralizes registration and scheduling, preserves appointment history, and provides a live operational dashboard.

## Scope

The application covers outpatient administration only. It excludes diagnoses, prescriptions, clinical records, decision support, billing and payments. It is an academic demonstration and has no authentication or authorization layer. Use fictional data and keep it on a trusted local network.

## Features

- Responsive dashboard with database totals, today's visits, upcoming appointments, availability, status distribution and recent registrations.
- Department and doctor management with unique codes, activation controls and department assignment.
- Patient registration, editing, deactivation and appointment history.
- Doctor slots with time-range and overlap validation.
- Booking, rescheduling, cancellation and completion with transactional slot updates.
- Search, filters, pagination, detail dialogs, validation and operation notifications.
- Daily schedules filtered by date and doctor.

## Technology and architecture

| Layer | Technology |
|---|---|
| Interface | Angular 20, TypeScript, Reactive Forms, Router, HttpClient, Bootstrap, Bootstrap Icons |
| API | Java 17, Spring Boot 3.4, Spring Web, Bean Validation |
| Persistence | Spring Data JPA, Hibernate, MySQL 8 InnoDB |
| Testing | JUnit, MockMvc, isolated H2 integration tests, Postman collection |

The browser sends JSON to REST controllers. Controllers validate request DTOs and call a transactional service. The service enforces business rules and uses JPA repositories to access MySQL. Response views expose identifiers and display fields without serializing entity relationships.

```text
Angular → REST controllers → Service → JPA repositories → MySQL
                                 └→ Validation and business rules
```

## Project layout

```text
backend/       Spring Boot source and integration tests
frontend/      Angular application
database/      Database creation, schema and sample data
docs/          ER diagram and test documentation
postman/       Postman collection
```

## Installation

Install Java 17 or newer, Maven 3.9, Node.js 22.12+ or 24, npm, and MySQL 8. Use MySQL Workbench or the MySQL command-line client to execute the database scripts.

### Database

Run these scripts in order in Workbench using an account with database creation privileges.

1. `database/00-create-database.sql`
2. `database/01-schema.sql`
3. `database/02-sample-data.sql` for fictional demonstration records

The sample script creates departments, doctors, patients and future slots. Book visits through the interface or Postman to populate appointment statistics. Re-running it on the same day skips existing codes and slot starts.

### Backend

From the project root, use PowerShell to configure your local database credentials and start the API.

```powershell
$env:DB_URL = "jdbc:mysql://localhost:3306/hospital_admin?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:DB_USER = "root"
$env:DB_PASSWORD = "your-local-password"
Set-Location backend
mvn spring-boot:run
```

The API listens on port 8080 by default. Set `PORT` to change it. Hibernate validates the schema on startup. The database scripts must be run first. Prefer a dedicated database account with limited permissions for regular use. Appointment dates and times use the server's local time zone.

### Frontend

In a second terminal, from the project root run

```powershell
Set-Location frontend
npm ci
npm start
```

Open http://localhost:4200. The development proxy forwards `/api` to port 8080. If you change the backend port, update `frontend/proxy.conf.json`. For deployment, configure a same-origin reverse proxy for `/api` and serve the Angular build with an SPA fallback.

## Database design

The five entities use primary keys, foreign keys, unique codes and indexed scheduling fields. Departments have many doctors. Doctors have many slots and appointments. Patients have many appointments. A slot can be referenced by multiple historical appointments after cancellation, with at most one active reservation enforced by transaction locking.

![Entity relationship diagram](docs/er-diagram.svg)

The editable diagram is in `docs/er-diagram.mmd`. MySQL Workbench can also reverse-engineer the schema into an EER model.

## API reference

Each resource supports `GET /api/{resource}`, `GET /api/{resource}/{id}`, `POST /api/{resource}`, `PUT /api/{resource}/{id}` and `DELETE /api/{resource}/{id}`.

| Resource | Required request fields |
|---|---|
| departments | name, code, location |
| doctors | code, fullName, qualification, phone, email, departmentId |
| patients | code, fullName, dateOfBirth, gender, phone, email, address |
| availability-slots | doctorId, date, startTime, endTime |
| appointments | patientId, slotId, reason |

Department, doctor and patient requests also accept `active`. Slots accept `AVAILABLE` or `UNAVAILABLE` on creation and editing. Dates use YYYY-MM-DD and times use HH:mm or HH:mm:ss. Gender accepts Male, Female, Other or Prefer not to say.

List endpoints accept `q`, `departmentId`, `doctorId`, `patientId`, `date` and `status` where applicable. The interface paginates filtered lists locally. Additional endpoints include

- `GET /api/dashboard` for live dashboard data
- `POST /api/appointments/{id}/cancel` to cancel and release a slot
- `POST /api/appointments/{id}/complete` to mark a booked visit completed

Creation returns 201, successful reads and updates return 200, and deletion returns 204. Invalid requests return 400, missing records return 404, and business conflicts return 409. Deleting an appointment cancels it and retains its history. Referenced departments, doctors and patients must be deactivated instead of deleted.

### Booking consistency

Booking locks the selected slot before checking its status. Rescheduling locks both slots in identifier order, releases the old slot and reserves the new one within the same transaction. Cancellation releases the slot while preserving the appointment. Completed visits retain their slot reservation. Slot creation locks the doctor while checking for overlapping intervals.

## Testing

Run `mvn test` in `backend` for automated REST integration tests. These tests use an isolated in-memory H2 database only during testing. The application itself uses MySQL. Run `npm run build` in `frontend` to verify the production compilation.

Run `python tests/api-smoke.py` from the project root for additional CRUD checks against the running API. It creates and removes unused fictional records.

Import `postman/Hospital-Administration.postman_collection.json` into Postman and run the requests in order against the running API. The collection creates uniquely coded test records, checks duplicate booking rejection, rescheduling and cancellation, and reads the persisted appointment. Reopen the interface to verify persistence. Use browser developer tools to inspect the API requests and responsive layout.

See `docs/testing.md` for verification results and limitations.

## Screenshots

![Responsive dashboard](docs/screenshots/dashboard.jpg)

[Appointment list](docs/screenshots/appointments.jpg) · [Live MySQL schema inspection](docs/screenshots/mysql-schema.jpg)

## GitHub

Initialize a repository from this folder, review the files, and commit the source. The included ignore rules exclude build output, dependency folders and local environment files. Publish to a repository of your choice after checking that no credentials are included.
