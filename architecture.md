# System Architecture

This document describes the architecture for the **Student Registration** web application, built using React.js, Node.js, Express.js, MongoDB Atlas, Mongoose, CSS, XLSX, and PDF generation.

## 1. High-Level Overview

```mermaid
flowchart LR
    UI["React.js Frontend (CSS)"] -->|REST API / JSON| API["Express.js + Node.js Backend"]
    API -->|Mongoose ODM| DB["MongoDB Atlas"]
    API -->|XLSX| EXCEL["Excel / CSV Reports"]
    API -->|PDF| PDF["Fee Receipts (PDF)"]
```

- **Frontend (`React.js` + `CSS`)**: Single-page application (SPA) providing the admin dashboard, forms, tables, search, charts, and print/download actions.
- **Backend (`Node.js` + `Express.js`)**: Handles authentication, business logic, ID/receipt auto-generation, RESTful endpoints, and file generation.
- **Database (`MongoDB Atlas` + `Mongoose`)**: Cloud-hosted NoSQL database storing students, courses, batches, fee payments, institute settings, and admin credentials.
- **Document & Report Generation**: `XLSX` for Excel/CSV exports and a PDF generator for downloadable/printable fee receipts.

---

## 2. Core Modules

### 2.1 Admin Dashboard
- Displays summary KPIs: **Total Students**, **New Admissions**, **Total Fees Collected**, and **Pending Fees**.
- Renders a **Monthly Revenue Chart** aggregating fee payments over time.

### 2.2 Student Registration
- New student admission form with validation.
- **Automatic Student ID generation** on the backend.
- Captures student personal details, parent/guardian details, course & batch selection, admission date, and student photo.

### 2.3 Student Management
- List view of all students with pagination/filtering.
- Search by **student name** or **student ID**.
- Edit student details, **delete/deactivate** student records.
- Detailed student profile view with **admission history**.

### 2.4 Fees Management
- **Course-wise fee structure** linked to each course.
- Tracks total course fees, **paid fees**, **pending fees**, and **due dates**.
- **Installment management** and full **payment history** per student.

### 2.5 Fee Receipt
- **Automatic receipt number** generation upon payment.
- Includes student details, payment amount, and payment date.
- Supports **Download receipt as PDF** and **Print receipt**.

### 2.6 Reports & Analytics
- **Monthly fee collection** report.
- **Pending fees** report.
- **Course-wise student** report.
- **Admission** report.
- Export any report as **Excel (`.xlsx`) / CSV**.

### 2.7 Settings
- **Admin login** (authentication & protected routes).
- **Institute details** (name, address, contact info, logo for receipts).
- **Course management** (CRUD for courses and base fees).
- **Batch management** (CRUD for batches linked to courses).

---

## 3. Suggested Folder Structure

```text
Student_Registration/
├── client/                  # React.js frontend
│   └── src/
│       ├── components/      # Shared UI components (Sidebar, Navbar, Modals, Charts)
│       ├── pages/
│       │   ├── Dashboard/
│       │   ├── Registration/
│       │   ├── Students/
│       │   ├── Fees/
│       │   ├── Receipts/
│       │   ├── Reports/
│       │   └── Settings/
│       ├── services/        # API client functions
│       └── styles/          # CSS stylesheets
└── server/                  # Node.js + Express.js backend
    ├── config/              # MongoDB Atlas / Mongoose connection
    ├── models/              # Mongoose schemas (Admin, Student, Course, Batch, Payment, Settings)
    ├── controllers/         # Request handlers for each module
    ├── routes/              # Express REST API routes
    ├── middleware/          # Auth & error handling middleware
    ├── utils/               # ID generator, PDF receipt & XLSX report builders
    └── server.js            # Application entry point
```

---

## 4. Data Models (Mongoose)

| Model | Key Fields |
| :--- | :--- |
| **Admin** | `email`, `passwordHash`, `name`, `role` |
| **InstituteSettings** | `instituteName`, `address`, `phone`, `email`, `logoUrl` |
| **Course** | `name`, `code`, `totalFees`, `duration`, `isActive` |
| **Batch** | `name`, `courseId` (ref: `Course`), `startDate`, `timing`, `isActive` |
| **Student** | `studentId` (auto), `name`, `email`, `phone`, `dob`, `address`, `photoUrl`, `guardian` (`name`, `phone`, `relation`), `courseId` (ref: `Course`), `batchId` (ref: `Batch`), `admissionDate`, `totalFees`, `paidFees`, `pendingFees`, `status` (`active` / `inactive`), `admissionHistory` |
| **Payment / Receipt** | `receiptNumber` (auto), `studentId` (ref: `Student`), `amount`, `installmentNo`, `paymentDate`, `dueDate`, `paymentMode`, `remarks` |

---

## 5. REST API Endpoints

| Module | Base Route | Key Endpoints |
| :--- | :--- | :--- |
| **Auth** | `/api/auth` | `POST /login` |
| **Dashboard** | `/api/dashboard` | `GET /summary`, `GET /monthly-revenue` |
| **Students** | `/api/students` | `GET /`, `GET /search?q=`, `GET /:id`, `POST /`, `PUT /:id`, `PATCH /:id/status`, `DELETE /:id` |
| **Fees** | `/api/fees` | `GET /structure`, `GET /student/:studentId`, `POST /pay`, `GET /pending` |
| **Receipts** | `/api/receipts` | `GET /:receiptId`, `GET /:receiptId/pdf` |
| **Reports** | `/api/reports` | `GET /monthly-collection`, `GET /pending-fees`, `GET /course-wise`, `GET /admissions`, `GET /export` (Excel/CSV) |
| **Settings** | `/api/settings` | `GET /institute`, `PUT /institute`, CRUD `/courses`, CRUD `/batches` |

---

## 6. Document & Report Flows

- **Fee Receipt (PDF)**: When a payment is recorded, the backend generates a unique `receiptNumber`, saves the payment record, updates the student's `paidFees` and `pendingFees`, and exposes a PDF download endpoint formatted with institute and student details.
- **Reports (Excel/CSV)**: Report endpoints aggregate data from MongoDB Atlas using Mongoose queries/pipelines and convert the resulting datasets into `.xlsx` or `.csv` files using `XLSX` for browser download.
