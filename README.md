# Dayflow – Human Resource Management System

### *Every workday, perfectly aligned.*

**Dayflow** is a full-stack, enterprise-grade Human Resource Management System (HRMS) built strictly with **HTML5, CSS3, Vanilla JavaScript, Node.js, Express.js, and MySQL (using MySQL2)**.

---

## 🌟 Key Features

### 1. 👥 Role-Based Access & Authentication
* **JWT Authentication** with 24-hour token expiry and secure header authorization.
* **bcrypt Password Hashing** (salt rounds: 10).
* **Two Distinct User Roles**:
  * **Employee**: View personal/job/salary details, edit limited contact info (phone, address, avatar), digital check-in/out, apply for leaves, track approval status, read-only payslips.
  * **HR / Admin**: Comprehensive employee directory, onboarding new staff, full profile editing, department attendance log review & manual marking, leave approval queue with custom feedback comments, salary structure editing with live net pay calculations, monthly payroll generation.

### 2. ⏱️ Real-Time Attendance Tracker
* Live digital stopwatch punch clock.
* One-click **Clock In** and **Clock Out** with automatic duration (`work_hours`) computation.
* Dynamic status assignment (`Present`, `Half-day`, `Leave`, `Absent`).
* Daily and weekly attendance logs with employee filtering.
* HR administrative manual entry and corrections modal.

### 3. 🌴 Leave & Time-Off Management
* Multi-category time-off support: **Paid Leave**, **Sick Leave**, **Unpaid Leave**.
* Automatic total day calculator based on start and end dates.
* Live balance counters (Paid Leave: 18 annual days, Sick Leave: 12 annual days).
* Real-time status indicators (`Pending`, `Approved`, `Rejected`).
* Dedicated HR Approval Queue with 1-click approve/reject actions and feedback comments that instantly sync with employee records.

### 4. 💳 Payroll & Salary Management
* Detailed salary structure breakdown:
  * **Gross Earnings**: Basic Salary, House Rent Allowance (HRA), Special Allowances, Medical Allowance.
  * **Statutory Deductions**: Provident Fund (PF), Income Tax (TDS), Other Deductions.
  * **Net Pay Calculation**: Automatic real-time take-home pay computation.
* **Read-only security enforcement** for employee accounts.
* HR salary structure editor with instant live formula calculator.
* Monthly payroll batch generation.
* **Official Printable Salary Payslip Modal** with printable PDF styling.

---

## 🛠️ Mandatory Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | HTML5, CSS3 (Custom Responsive Design System), JavaScript (Fetch API) |
| **Backend** | JavaScript using Node.js & Express.js |
| **Database** | MySQL (MySQL2 with Promise connection pooling) |
| **Security** | JSON Web Tokens (`jsonwebtoken`), Password Hashing (`bcryptjs`) |
| **Environment** | `dotenv`, `cors` |

---

## 📂 Project Structure

```text
dayflow-hrms/
│
├── frontend/
│   ├── index.html               # Landing page / Gateway & Live HRMS overview
│   ├── login.html               # User Login with demo accounts quick-filler
│   ├── signup.html              # Staff Registration with ID & Email validation
│   ├── employee-dashboard.html  # Employee portal (Punch clock, quick metrics, activity)
│   ├── admin-dashboard.html     # HR / Admin portal (KPIs, roster, approval queue)
│   ├── profile.html             # Profile view & edit (role-based editable fields)
│   ├── attendance.html          # Attendance logs, daily/weekly views, HR mark modal
│   ├── leave.html               # Leave application, balances, HR approval hub
│   ├── payroll.html             # Salary breakdown, payslip generator & printable modal
│   │
│   ├── css/
│   │   └── style.css            # Master stylesheet with responsive design system
│   │
│   └── js/
│       ├── auth.js              # Token management, route guard, toast engine
│       ├── dashboard.js         # Stats widgets, punch timer, recent activity
│       ├── profile.js           # Profile view/edit, role restriction enforcement
│       ├── attendance.js        # Punch in/out, weekly filters, HR mark modal
│       ├── leave.js             # Leave apply modal, balance calculator, HR actions
│       └── payroll.js           # Salary breakdowns, slip printable modal, HR editor
│
├── backend/
│   ├── config/
│   │   └── db.js                # MySQL2 pool & auto-migration engine
│   ├── controllers/
│   │   ├── authController.js    # Sign up, sign in, me, logout, email verify
│   │   ├── employeeController.js# Employee CRUD, switch employee view, profile updates
│   │   ├── attendanceController.js # Check-in, check-out, my-attendance, admin logs
│   │   ├── leaveController.js   # Apply leave, my-leaves, admin approval workflow
│   │   └── payrollController.js # Salary structure, payslips, payroll batch run
│   ├── middleware/
│   │   ├── authMiddleware.js    # JWT verification & payload extraction
│   │   └── roleMiddleware.js    # Role-based access control (Employee vs HR)
│   ├── routes/
│   │   ├── authRoutes.js        # /api/auth routes
│   │   ├── employeeRoutes.js    # /api/employees routes
│   │   ├── attendanceRoutes.js  # /api/attendance routes
│   │   ├── leaveRoutes.js       # /api/leaves routes
│   │   └── payrollRoutes.js     # /api/payroll routes
│   ├── database/
│   │   └── dayflow.sql          # Complete DDL & sample seed dataset
│   ├── test_suite.js            # Automated 23-point API & Permission test suite
│   ├── server.js                # Express app & static frontend server
│   ├── package.json             # Backend dependencies
│   └── .env                     # Environment variables
│
├── package.json                 # Root orchestrator package.json
└── README.md                    # System documentation & setup manual
```

---

## ⚡ Quick Start & Setup Instructions

### 1. Prerequisites
* **Node.js** (v16.x or higher)
* **MySQL Server** (v8.0 or higher)

---

### 2. Configure MySQL Database & `.env`

1. Open your MySQL client (Command Line, Workbench, or phpMyAdmin) and run the `dayflow.sql` file located in `dayflow-hrms/backend/database/dayflow.sql`:
   ```sql
   SOURCE dayflow-hrms/backend/database/dayflow.sql;
   ```
   *(Alternatively, the backend server will automatically create database `dayflow_hrms` and seed all tables on startup if MySQL credentials are provided).*

2. Review or update `dayflow-hrms/backend/.env`:
   ```env
   PORT=5000
   NODE_ENV=development
   JWT_SECRET=dayflow_jwt_super_secret_key_2026_aligned
   JWT_EXPIRE=24h

   # MySQL Configuration
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_mysql_root_password
   DB_NAME=dayflow_hrms
   ```

---

### 3. Install & Start Application

From the project root:
```bash
# 1. Install backend dependencies
cd backend
npm install

# 2. Run the server
npm start
```

Or from the root folder:
```bash
npm start
```

Open your browser and navigate to:
👉 **`http://localhost:5000`**

---

## 🔑 Pre-Configured Demo Accounts

| Role | Email | Password | Employee ID | Description |
| :--- | :--- | :--- | :--- | :--- |
| **HR Admin** | `hr@dayflow.com` | `Admin@123` | `HR001` | Chief People Officer (Full Admin Control) |
| **Employee** | `alex.morgan@dayflow.com` | `Employee@123` | `EMP001` | Senior Full Stack Engineer (Engineering) |
| **Employee** | `sarah.chen@dayflow.com` | `Employee@123` | `EMP002` | Lead UX Designer (Product Design) |
| **Employee** | `marcus.vance@dayflow.com` | `Employee@123` | `EMP003` | Growth Marketing Manager (Marketing) |

> 💡 *Note: The Login page includes instant 1-click Demo Autofill buttons for fast testing.*

---

## 🧪 Automated Testing Suite

To execute the automated 23-point end-to-end verification test suite:

```bash
# In one terminal, start the server:
node backend/server.js

# In another terminal, run the test suite:
node backend/test_suite.js
```

**Results:**
```text
==================================================
  🧪 Running Dayflow HRMS Comprehensive Test Suite
==================================================
  ✅ PASS: Health Check Endpoint (/api/health)
  ✅ PASS: HR Admin Login (hr@dayflow.com)
  ✅ PASS: Employee Login (alex.morgan@dayflow.com)
  ✅ PASS: Invalid Credentials Rejection (401)
  ✅ PASS: Get Authenticated User (/api/auth/me)
  ✅ PASS: New Staff Registration (/api/auth/signup)
  ✅ PASS: Duplicate Employee ID Prevention (400)
  ✅ PASS: Employee Viewing Own Profile (200)
  ✅ PASS: Employee Restricted from Viewing Other Employees (403 Forbidden)
  ✅ PASS: HR Admin Viewing Any Employee Profile (200)
  ✅ PASS: Employee Updating Own Contact Info (PUT /api/employees/:id)
  ✅ PASS: Employee Check-in (/api/attendance/checkin)
  ✅ PASS: Employee Check-out (/api/attendance/checkout)
  ✅ PASS: Employee Attendance History (/api/attendance/my-attendance)
  ✅ PASS: HR All Attendance Logs & KPI Summary (/api/attendance)
  ✅ PASS: Apply for Leave with Day Computation (/api/leaves)
  ✅ PASS: Leave Balances Calculation (/api/leaves/my-leaves)
  ✅ PASS: HR View All Leave Requests (/api/leaves)
  ✅ PASS: HR Leave Approval with Comments (/api/leaves/:id)
  ✅ PASS: Employee Read-Only Payroll View (/api/payroll/my-payroll)
  ✅ PASS: HR View All Salary Structures & Outflow (/api/payroll)
  ✅ PASS: HR Salary Structure Update & Net Calculation ($7200)
  ✅ PASS: HR Generate Monthly Payroll Disbursal (/api/payroll/generate)
==================================================
  🎉 Test Suite Finished: 23 PASSED, 0 FAILED
==================================================
```

---

## 📡 REST API Reference

### 🔐 Authentication
* `POST /api/auth/signup` – Register new employee or HR account with duplicate validations.
* `POST /api/auth/login` – Authenticate with email/password and receive JWT token.
* `POST /api/auth/logout` – Terminate session.
* `GET /api/auth/me` – Retrieve authenticated user profile.
* `POST /api/auth/verify-email` – Verify user email address.

### 👤 Employee Management
* `GET /api/employees` – List employees (HR: all, Employee: self).
* `GET /api/employees/:id` – Detailed employee 360° profile (Personal, Job, Salary, Docs, Leaves).
* `POST /api/employees` – Onboard new staff (HR only).
* `PUT /api/employees/:id` – Update profile details (Employee: phone/address/avatar only; HR: all fields).

### ⏱️ Attendance
* `POST /api/attendance/checkin` – Record daily arrival time.
* `POST /api/attendance/checkout` – Record departure time and compute hours.
* `GET /api/attendance/my-attendance` – Employee daily/weekly attendance logs.
* `GET /api/attendance` – Full department attendance logs with filters (HR only).
* `POST /api/attendance/mark` – Administrative manual override/entry (HR only).

### 🌴 Leave Management
* `POST /api/leaves` – Submit leave request (`Paid Leave`, `Sick Leave`, `Unpaid Leave`).
* `GET /api/leaves/my-leaves` – Employee time-off requests and leave balance counters.
* `GET /api/leaves` – All employee leave requests with filters (HR only).
* `PUT /api/leaves/:id` – Approve or reject request with HR comments (HR only).

### 💳 Payroll & Salary
* `GET /api/payroll/my-payroll` – Read-only breakdown of salary components and historical payslips.
* `GET /api/payroll` – Company-wide payroll summary and salary structures (HR only).
* `PUT /api/payroll/:employeeId` – Update compensation structure with live recalculation (HR only).
* `POST /api/payroll/generate` – Disburse monthly payroll cycle for staff (HR only).

---

## 📄 License
This project is open-source and built for enterprise Human Resource Operations.

*Every workday, perfectly aligned.*