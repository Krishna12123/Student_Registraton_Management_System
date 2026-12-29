# Dashboard Backend Data Objects

JSON object examples for every API response and database entity needed to power the Dashboard UI and Admin Login with real data.

---

## 1. Admin Login

### Request (`POST /api/auth/login`)
```json
{
  "email": "admin@academy.com",
  "password": "StrongPassword123"
}
```

### Response (`200 OK`)
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "admin": {
    "id": "665f1a2b3c4d5e6f7a8b9c01",
    "name": "Admin User",
    "email": "admin@academy.com",
    "role": "admin"
  }
}
```

---

## 2. Dashboard Summary (`GET /api/dashboard/summary`)

Single aggregated object that drives all cards, charts, and tables on the Dashboard:

```json
{
  "success": true,
  "data": {
    "kpis": {
      "totalStudents": {
        "value": 5690,
        "change": "↑ 10% this month"
      },
      "totalTeachers": {
        "value": 200,
        "change": "↑ 5 new hires"
      },
      "monthlyRevenue": {
        "value": 45000,
        "currency": "USD",
        "change": "↑ $5,000 from last month"
      },
      "netProfit": {
        "value": 15000,
        "currency": "USD",
        "change": "↑ $500 this month"
      }
    },
    "studentOverview": {
      "attendanceByDay": [
        { "day": "Sun", "percentage": 85 },
        { "day": "Mon", "percentage": 80 },
        { "day": "Tue", "percentage": 83 },
        { "day": "Wed", "percentage": 76 },
        { "day": "Thu", "percentage": 79 }
      ],
      "totalMaleStudents": 3040,
      "totalFemaleStudents": 2650,
      "studentsByGroup": [
        { "group": "Science", "count": 3000, "percentage": 53 },
        { "group": "Commerce", "count": 1440, "percentage": 25 },
        { "group": "Arts", "count": 1250, "percentage": 22 }
      ]
    },
    "paymentsOverview": {
      "pendingPayments": 7000,
      "amountCollectedThisMonth": 45000,
      "paymentStatus": {
        "paidPercentage": 70,
        "unpaidPercentage": 30
      }
    },
    "profitOverview": {
      "profitThisMonth": 45000,
      "expensesThisMonth": [
        { "category": "Salaries", "percentage": 60, "amount": 9000 },
        { "category": "Utilities", "percentage": 20, "amount": 3000 },
        { "category": "Miscellaneous", "percentage": 20, "amount": 3000 }
      ]
    },
    "teachersOverview": {
      "totalTeachers": 200,
      "salaryDistributed": 14000,
      "recentlyHired": 5,
      "topTeachers": [
        { "id": "t_01", "name": "Mr. Wilson", "rating": 4.9 },
        { "id": "t_02", "name": "Mr. Abdullah", "rating": 4.7 },
        { "id": "t_03", "name": "Fatema Begum", "rating": 4.6 }
      ],
      "salaryStatistics": {
        "paidPercentage": 85,
        "unpaidPercentage": 35
      }
    }
  }
}
```

---

## 3. Core Database Objects (Entities)

### Student (`students`)
```json
{
  "id": "stu_001",
  "name": "Aarav Sharma",
  "email": "aarav.sharma@example.com",
  "phone": "+91-9876543210",
  "gender": "Male",
  "group": "Science",
  "status": "Active",
  "createdAt": "2026-12-01T10:30:00Z"
}
```

### Teacher (`teachers`)
```json
{
  "id": "tch_001",
  "name": "Mr. Wilson",
  "subject": "Physics",
  "salary": 2500,
  "salaryStatus": "Paid",
  "rating": 4.9,
  "hiredAt": "2026-12-05T09:00:00Z"
}
```

### Attendance (`attendance`)
```json
{
  "id": "att_001",
  "studentId": "stu_001",
  "date": "2026-12-21",
  "day": "Sun",
  "status": "Present"
}
```

### Fee / Payment (`fees`)
```json
{
  "id": "fee_001",
  "studentId": "stu_001",
  "amount": 1500,
  "status": "Paid",
  "receiptNo": "RCP-2026-0001",
  "paidAt": "2026-12-10T14:20:00Z"
}
```

### Expense (`expenses`)
```json
{
  "id": "exp_001",
  "category": "Salaries",
  "amount": 9000,
  "date": "2026-12-01T00:00:00Z"
}
```

### Settings (`settings`)
```json
{
  "instituteName": "Academy",
  "academicYear": "2026-2027",
  "currency": "USD",
  "receiptPrefix": "RCP-2026-"
}
```
