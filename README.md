# Vehicle Insurance Management System

A full-stack Vehicle Insurance Management System built with Angular and Spring Boot. The application provides role-based Admin and Underwriter portals for managing underwriters, vehicle policies, renewals, policy type updates, invoice downloads, deletion history, and validation-driven workflows.

## Features

- Admin and Underwriter portal selection with role-based routing
- Admin dashboard with underwriter and policy summaries
- Create, view, update password, and delete underwriters
- Vehicle policy lookup by underwriter
- Create new vehicle insurance policies with premium calculation
- Renew policies with multi-year duration support
- Update policy type from Full to Third Party
- View policies and download policy invoices
- Delete policies with mandatory reason tracking
- Policy history and audit trail support

## Tech Stack

- Frontend: Angular 19
- Backend: Spring Boot 3.5.0
- Database: H2 file database
- Build tools: npm, Maven

## Project Structure

```text
vehicle-insurance/
  backend/    Spring Boot REST API
  frontend/   Angular application
  docs/       User documentation and release notes
```

## Run Locally

Start the backend:

```bash
cd backend
mvn spring-boot:run
```

Start the frontend:

```bash
cd frontend
npm install
npm start
```

Default URLs:

- Frontend: `http://localhost:4200`
- Backend: `http://localhost:8079`
- H2 Console: `http://localhost:8079/h2-console`

Default admin login:

- Username: `admin`
- Password: `admin123`

## Documentation

- User documentation: `docs/Vehicle_Insurance_Userdoc.pdf`
- Release notes: `docs/Vehicle_Insurance_Release_Notes.docx`
