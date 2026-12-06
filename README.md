# Attendly – Student Attendance Management System

🚀 **Live Demo:** https://attendly-student-attendance-system.vercel.app/

A web-based student attendance management system designed to simplify attendance tracking, student management, and reporting.

**A Smart and Automated Student Attendance Management System built with React, Spring Boot, and MongoDB.**

Attendly is a web-based application designed to simplify student attendance management in educational institutions. It provides separate Admin and Staff access, student management, attendance tracking, automated attendance recovery, holiday management, and dashboard analytics.

---

## 🚀 Project Overview

Managing student attendance manually can be time-consuming and error-prone. Attendly provides a centralized platform to manage student information, record daily attendance, monitor attendance statistics, and generate reports.

The system also includes an automated attendance recovery mechanism to handle missed attendance entries on previous working days.

## ✨ Key Features

### 1. Dashboard
- Overview of student attendance.
- Attendance statistics and analytics.
- Visual representation of attendance information.
- Quick access to important sections.

### 2. User Authentication and Role Management
- Secure login system.
- Separate Admin and Staff roles.
- Password encryption using BCrypt.
- Role-based access restrictions.

### 3. Student Management
- Add new students.
- View student details.
- Update student information.
- Delete student records.
- Manage student roll numbers and departments.

### 4. Attendance Management
- Record daily student attendance.
- View attendance records.
- Track student attendance history.
- Save attendance records in MongoDB.
- Prevent unauthorized attendance management operations.

### 5. Automated Attendance Recovery
- Automatically checks for missed attendance entries.
- Recovers attendance for previous working days.
- Uses previous working day's attendance records.
- Avoids overwriting existing attendance records.
- Supports startup recovery and scheduled execution.

### 6. Holiday Management
- Maintain a separate holiday section.
- Manage institutional holidays.
- Exclude holidays from automatic attendance recovery.
- Support selected Saturdays as working days.

### 7. Reports and Analytics
- Attendance summaries.
- Attendance statistics.
- Charts and visual reports.
- CSV data export.
- Low-attendance monitoring.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Java 21 | Backend programming |
| Spring Boot 3.5.6 | Backend framework |
| Spring Security | Authentication and authorization |
| Spring Data MongoDB | Database integration |
| MongoDB | Database |
| Maven | Backend dependency management |
| Vite | Frontend development server |
| HTML, CSS, JavaScript | Web development |
| Lucide React | Icons |
| Recharts | Data visualization |

---

## 🏗️ System Architecture

```text
             ATTENDLY
                 |
       React Frontend (Vite)
                 |
          REST API Requests
                 |
       Spring Boot Backend
                 |
        Spring Security
                 |
       Application Services
                 |
          MongoDB Database
                 |
       Student & Attendance
             Records
```

---

## 📁 Project Structure

```text
Attendly/
│
├── backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       │   └── com/studentattendance/
│   │       │       ├── config/
│   │       │       ├── controller/
│   │       │       ├── model/
│   │       │       ├── repo/
│   │       │       └── servvice/
│   │       │
│   │       └── resources/
│   │           └── application.properties
│   │
│   └── pom.xml
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

---

## ⚙️ Installation and Setup

### Prerequisites

Install the following software before running the application:

- Java JDK 21
- Node.js and npm
- MongoDB
- Apache Maven
- Visual Studio Code (recommended)

### Step 1: Clone the Repository

```bash
git clone https://github.com/MKannan1657/Attendly-StudentAttendance-System.git
```

Navigate into the project:

```bash
cd Attendly-StudentAttendance-System
```

### Step 2: Configure MongoDB

Make sure MongoDB is installed and running.

The default database connection is:

```text
mongodb://localhost:27017/student_attendance_log
```

You can configure a different MongoDB connection using the `MONGODB_URI` environment variable.

### Step 3: Configure Environment Variables

The backend requires Admin and Staff passwords when creating their initial accounts.

Set these environment variables in your terminal before starting the backend.

**Windows PowerShell:**

```powershell
$env:ATTENDLY_ADMIN_PASSWORD = "YourAdminPassword"
$env:ATTENDLY_STAFF_PASSWORD = "YourStaffPassword"
```

For a custom MongoDB connection:

```powershell
$env:MONGODB_URI = "your-mongodb-connection-string"
```

**Important:** Never commit real passwords, database credentials, or secret environment files to GitHub.

Existing user accounts in MongoDB retain their stored passwords.

### Step 4: Run the Backend

Open a terminal and navigate to the backend directory:

```bash
cd backend
```

Run the Spring Boot application:

```bash
mvn spring-boot:run
```

Backend URL:

```text
http://localhost:8080
```

### Step 5: Run the Frontend

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

The Attendly application should now be available in your browser.

---

## 🔐 Security

Attendly includes security features such as:

- Spring Security integration.
- BCrypt password hashing.
- Role-based access control.
- Protected application operations.
- Environment-based password configuration.

Never publish real login credentials or database secrets in the repository.

---

## 🎯 Project Objectives

- Digitize the traditional attendance management process.
- Reduce manual attendance management work.
- Improve attendance monitoring and reporting.
- Provide separate access for administrators and staff.
- Reduce missed attendance entries through automated recovery.
- Maintain student and attendance information centrally.

---

## 🔮 Future Enhancements

Potential future improvements include:

- QR code-based attendance.
- Biometric attendance integration.
- Email and SMS notifications.
- Advanced attendance prediction.
- PDF report generation.
- Cloud deployment.
- Mobile application support.

---

## 👨‍💻 Developer

**Project Name:** Attendly – Student Attendance Management System

**Project Type:** College Academic Project

**GitHub Repository:**  
https://github.com/MKannan1657/Attendly-StudentAttendance-System

---

## ⭐ Support

If you find this project useful, consider giving the repository a star on GitHub!

**Attendly – Making Student Attendance Management Smarter and Easier.**
