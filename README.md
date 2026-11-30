# Student Attendance Log

Full-stack starter project: React + Vite frontend, Spring Boot REST API, MongoDB.

## Requirements
- Java 21
- Node.js 22.12+ (or compatible current LTS)
- MongoDB Community Server running locally
- VS Code

## Run MongoDB
Install MongoDB Community Server and start its Windows service. Default URI:
`mongodb://localhost:27017/student_attendance_log`

## Run backend
Open a terminal in `backend`:
- Windows: `.\mvnw.cmd spring-boot:run`
- macOS/Linux: `./mvnw spring-boot:run`

If the wrapper files are not present in this starter archive, install Maven or generate a wrapper using `mvn wrapper:wrapper`, then run `mvn spring-boot:run`.
Backend API: `http://localhost:8080/api`

## Run frontend
Open a second terminal in `frontend`:
```bash
npm install
npm run dev
```
Open the local URL printed by Vite, usually `http://localhost:5173`.

## Main API routes
- `GET /api/students`
- `POST /api/students`
- `PUT /api/students/{id}`
- `DELETE /api/students/{id}`
- `GET /api/attendance?date=YYYY-MM-DD`
- `POST /api/attendance/bulk`
- `GET /api/attendance/history?studentId=...`
- `GET /api/reports/summary?date=YYYY-MM-DD`
- `GET /api/reports/monthly?month=YYYY-MM`
- `GET /api/reports/low-attendance?threshold=75`

## Notes
This is a development/college-project baseline, not a production-ready student information system. Before real deployment, add authentication/authorization, audit logs, backups, rate limiting, and institution-approved privacy controls.
