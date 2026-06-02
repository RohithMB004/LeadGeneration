# Lead Generation System

A production-ready backend system for **Lead Generation Through Multiple Resources with Smart Filtering and Lead Management**.

Built with Node.js, Express.js, MongoDB Atlas, Mongoose, JWT Authentication, and Role-Based Access Control (RBAC).

---

## Features

✅ **Multi-Source Lead Generation** — Generate leads from Manual Entry, Website Forms, Social Media, and Job Portals  
✅ **CSV Lead Import** — Upload CSV files with duplicate detection (email + phone), auto-source assignment, and import statistics (imported, skipped, duplicate counts)  
✅ **Smart Filtering** — Filter leads by status, source, industry, location, assignedTo, score, date range, with pagination  
✅ **Role-Based Access Control** — Admin (all leads), Manager (all leads), Sales Executive (assigned leads), Recruiter (assigned leads)  
✅ **Lead Assignment** — Assign leads to specific employees or auto-assign to the least-loaded employee  
✅ **Lead Analytics** — Source-wise, status-wise, location-wise, industry-wise distribution, top performing source, and conversion metrics  
✅ **Dashboard Reporting** — Aggregated stats, source distribution, status breakdown, industry stats, assignment stats, conversion rates  
✅ **Lead Management** — Full CRUD with duplicate detection, status tracking, and activity logging  
✅ **Lead Sources** — Dynamic source management (Website, Social Media, Job Portal, Form, Manual, Email)  
✅ **Lead Activities** — Automatic activity logging on lead creation, assignment, and status changes  
✅ **Validation** — Request validation using express-validator with structured error responses  
✅ **Error Handling** — Centralized error middleware with consistent response format

---

## Tech Stack

| Technology | Purpose |
|------------|---------|
| Node.js | Runtime environment |
| Express.js | Web framework |
| MongoDB Atlas | Cloud database |
| Mongoose | ODM for MongoDB |
| JWT | Authentication |
| bcryptjs | Password hashing |
| express-validator | Request validation |
| cors | Cross-Origin Resource Sharing |
| morgan | HTTP request logging |

---

## Project Structure

```
src/
├── config/
│   └── db.js                      # MongoDB connection
├── models/
│   ├── User.js                    # User model with roles
│   ├── Lead.js                    # Lead model
│   ├── LeadSource.js              # Lead source model
│   └── LeadActivity.js            # Activity log model
├── controllers/
│   ├── authController.js          # Register, login, profile
│   ├── leadController.js          # Lead CRUD + filter + assign + CSV import
│   ├── leadGenerationController.js# Multi-source lead generation
│   ├── leadAnalyticsController.js # Source/location/industry analytics
│   ├── leadSourceController.js    # Source CRUD
│   ├── leadActivityController.js  # Activity CRUD
│   ├── dashboardController.js     # Dashboard stats
│   └── userController.js          # User management
├── routes/
│   ├── authRoutes.js
│   ├── leadRoutes.js
│   ├── leadSourceRoutes.js
│   ├── leadActivityRoutes.js
│   ├── dashboardRoutes.js
│   └── userRoutes.js
├── middleware/
│   ├── authMiddleware.js          # JWT verification
│   ├── roleMiddleware.js          # Role-based access
│   ├── errorMiddleware.js         # Error handler
│   └── validateMiddleware.js      # Validation handler
├── services/
│   ├── leadGenerationService.js   # Multi-source aggregation
│   ├── leadAssignmentService.js   # Assignment logic + load balancing
│   ├── leadFilterService.js       # Dynamic query builder + role-based filtering
│   ├── leadAnalyticsService.js    # Analytics aggregation pipelines
│   ├── dashboardService.js        # Aggregation pipelines
│   └── sources/
│       ├── sourceHelper.js        # Shared LeadSource lookup
│       ├── manualSource.js        # Manual entry handler
│       ├── csvSource.js           # CSV import handler
│       ├── websiteSource.js       # Website form handler
│       ├── socialMediaSource.js   # Social media handler
│       └── jobPortalSource.js     # Job portal handler
├── utils/
│   ├── constants.js               # Enums and constants
│   ├── generateToken.js           # JWT token generator
│   └── logger.js                  # Morgan logger config
├── app.js                         # Express app setup
└── server.js                      # Entry point
```

---

## Setup Instructions

### Prerequisites

- Node.js v18+
- MongoDB Atlas account (or local MongoDB)

### Installation

```bash
# 1. Clone the repository
git clone <repo-url>
cd lead-generation-system

# 2. Install dependencies
npm install

# 3. Configure environment variables
#    Copy .env.example to .env and fill in your values
cp .env.example .env
```

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `PORT` | Server port (default: 5000) | No |
| `MONGO_URI` | MongoDB Atlas connection string | Yes |
| `JWT_SECRET` | Secret key for JWT signing | Yes |

### Run the Server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

---

## API Documentation

### Authentication

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "Admin"
}
```
**Response** (201):
```json
{
  "success": true,
  "data": {
    "_id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "Admin",
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```
**Response** (200):
```json
{
  "success": true,
  "data": {
    "_id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "Admin",
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

#### Get Profile
```http
GET /api/auth/profile
Authorization: Bearer <token>
```
**Response** (200):
```json
{
  "success": true,
  "data": {
    "_id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "Admin",
    "isActive": true,
    "assignedLeadsCount": 0,
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

---

### Lead Sources

#### Create Lead Source
```http
POST /api/sources
Authorization: Bearer <token>
Content-Type: application/json

{
  "sourceName": "LinkedIn",
  "sourceType": "Social Media",
  "description": "Leads from LinkedIn platform"
}
```

#### Get All Sources
```http
GET /api/sources
Authorization: Bearer <token>
```

#### Update Source
```http
PUT /api/sources/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "sourceName": "LinkedIn Premium",
  "active": true
}
```

#### Delete Source
```http
DELETE /api/sources/:id
Authorization: Bearer <token>
```
*Note: Cannot delete a source that has leads associated with it.*

---

### Leads

#### Create Lead
```http
POST /api/leads
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Acme Corp",
  "email": "contact@acmecorp.com",
  "phone": "+1234567890",
  "source": "<source_object_id>",
  "industry": "Technology",
  "location": "New York",
  "score": 85
}
```
*Automatically creates a CREATED activity log.*

#### Get All Leads
```http
GET /api/leads
Authorization: Bearer <token>
```
- **Admin/Manager** — sees all leads
- **Employee** — sees only assigned leads
- **Recruiter** — sees only recruiter-assigned leads

Supports pagination: `?page=1&limit=10`

#### Get Lead by ID
```http
GET /api/leads/:id
Authorization: Bearer <token>
```

#### Update Lead
```http
PUT /api/leads/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Acme Corp Updated",
  "industry": "Healthcare"
}
```

#### Delete Lead
```http
DELETE /api/leads/:id
Authorization: Bearer <token>
```
*Admin only. Deletes associated activity logs.*

#### Update Lead Status
```http
PUT /api/leads/:id/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "QUALIFIED"
}
```
*Valid statuses: NEW, CONTACTED, FOLLOW_UP, QUALIFIED, CONVERTED, REJECTED*

*Automatically creates a STATUS_CHANGED activity log.*

#### Assign Lead
```http
PUT /api/leads/:id/assign
Authorization: Bearer <token>
Content-Type: application/json

{
  "assignedTo": "<employee_user_id>"
}
```
*If `assignedTo` is omitted, the lead is automatically assigned to the employee with the fewest assigned leads.*

*Automatically creates an ASSIGNED activity log and increments the employee's `assignedLeadsCount`.*

---

#### Import Leads from CSV
```http
POST /api/leads/import/csv
Authorization: Bearer <token>
Content-Type: multipart/form-data

Body: file=<csv_file>
```
**CSV Format:**
```csv
name,email,phone,industry,location,score
John Doe,john@example.com,+1234567890,Technology,New York,85
```
**Response:**
```json
{
  "success": true,
  "data": {
    "total": 100,
    "imported": 94,
    "duplicates": 4,
    "skipped": 2,
    "errors": ["Error processing record: ..."]
  }
}
```
*Prevents duplicates by email and phone. Automatically assigns source = "CSV Import".*

---

### Multi-Source Lead Generation

#### Get Available Sources
```http
GET /api/leads/generate
Authorization: Bearer <token>
```
**Response:**
```json
{
  "success": true,
  "data": {
    "sources": [
      { "name": "Manual", "type": "Form", "description": "Manually enter lead details" },
      { "name": "Website", "type": "Form", "description": "Leads captured from website forms" },
      { "name": "Social Media", "type": "API", "description": "Leads collected from social media platforms" },
      { "name": "Job Portal", "type": "API", "description": "Leads gathered from job portal platforms" }
    ],
    "totalSources": 4
  }
}
```

#### Generate Lead from Source
```http
POST /api/leads/generate
Authorization: Bearer <token>
Content-Type: application/json

{
  "sourceType": "Website",
  "name": "Jane Smith",
  "email": "jane@example.com",
  "phone": "+9876543210",
  "industry": "Healthcare",
  "location": "Boston"
}
```
**Valid sourceType values:** `Manual`, `Website`, `Social Media`, `Job Portal`

*Automatically assigns the correct LeadSource. Prevents duplicate email/phone.*

---

### Lead Source Analytics

#### Get Source Summary
```http
GET /api/leads/source-summary
Authorization: Bearer <token>
```
**Response:**
```json
{
  "success": true,
  "data": [
    { "sourceName": "LinkedIn", "sourceType": "Social Media", "count": 60 },
    { "sourceName": "Website Forms", "sourceType": "Website", "count": 40 }
  ]
}
```

#### Full Analytics
```http
GET /api/leads/analytics
Authorization: Bearer <token>
```
**Response:**
```json
{
  "success": true,
  "data": {
    "leadCountBySource": [
      { "sourceName": "LinkedIn", "sourceType": "Social Media", "count": 60 }
    ],
    "leadCountByStatus": [
      { "status": "NEW", "count": 45 },
      { "status": "CONTACTED", "count": 30 }
    ],
    "leadCountByLocation": [
      { "location": "New York", "count": 45 }
    ],
    "leadCountByIndustry": [
      { "industry": "Technology", "count": 80 }
    ],
    "topPerformingSource": {
      "sourceName": "LinkedIn",
      "totalLeads": 60,
      "convertedLeads": 15,
      "conversionRate": 25.00
    },
    "conversionMetrics": {
      "total": 150,
      "converted": 15,
      "rejected": 15,
      "qualified": 20,
      "contacted": 30,
      "followUp": 25,
      "new": 45,
      "conversionRate": 10.00,
      "rejectionRate": 10.00
    }
  }
}
```

---

### Smart Filtering

#### Filter Leads
```http
GET /api/leads/filter?status=NEW&industry=IT&location=New%20York&score=50
Authorization: Bearer <token>
```

**Role-Based Defaults:**

| Role | Visibility |
|------|-----------|
| Admin | All leads |
| Manager | All leads |
| Employee | Only assigned leads |
| Recruiter | Only assigned leads |

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `status` | String | Filter by status (NEW, CONTACTED, etc.) |
| `source` | ObjectId | Filter by source ID |
| `industry` | String | Case-insensitive partial match |
| `location` | String | Case-insensitive partial match |
| `assignedTo` | ObjectId | Filter by assigned user ID |
| `score` | Number | Minimum score filter |
| `dateFrom` | Date (ISO) | Filter leads created on or after this date |
| `dateTo` | Date (ISO) | Filter leads created on or before this date |
| `page` | Number | Page number (default: 1) |
| `limit` | Number | Results per page (default: 10) |

---

### Lead Activities

#### Create Activity
```http
POST /api/activities
Authorization: Bearer <token>
Content-Type: application/json

{
  "leadId": "<lead_object_id>",
  "activityType": "CONTACTED",
  "remarks": "Called the client, interested in demo"
}
```
*Activity is automatically created on lead creation, status change, and assignment.*

#### Get Activities by Lead
```http
GET /api/activities/:leadId
Authorization: Bearer <token>
```

---

### Dashboard

#### Get Stats
```http
GET /api/dashboard/stats
Authorization: Bearer <token>
```
**Response**:
```json
{
  "success": true,
  "data": {
    "totalLeads": 150,
    "newLeads": 45,
    "contactedLeads": 30,
    "followUpLeads": 25,
    "qualifiedLeads": 20,
    "convertedLeads": 15,
    "rejectedLeads": 15
  }
}
```

#### Get Source Stats
```http
GET /api/dashboard/source-stats
Authorization: Bearer <token>
```
**Response**:
```json
{
  "success": true,
  "data": [
    { "_id": "LinkedIn", "count": 60 },
    { "_id": "Website", "count": 40 },
    { "_id": "Google Forms", "count": 30 },
    { "_id": "Manual Entry", "count": 20 }
  ]
}
```

#### Get Status Stats
```http
GET /api/dashboard/status-stats
Authorization: Bearer <token>
```
**Response**:
```json
{
  "success": true,
  "data": [
    { "_id": "NEW", "count": 45 },
    { "_id": "CONTACTED", "count": 30 },
    { "_id": "FOLLOW_UP", "count": 25 },
    { "_id": "QUALIFIED", "count": 20 },
    { "_id": "CONVERTED", "count": 15 },
    { "_id": "REJECTED", "count": 15 }
  ]
}
```

#### Get Industry Stats
```http
GET /api/dashboard/industry-stats
Authorization: Bearer <token>
```
**Response**:
```json
{
  "success": true,
  "data": [
    { "industry": "Technology", "count": 80 },
    { "industry": "Healthcare", "count": 40 },
    { "industry": "Unknown", "count": 30 }
  ]
}
```

#### Get Assignment Stats
```http
GET /api/dashboard/assignment-stats
Authorization: Bearer <token>
```
**Response**:
```json
{
  "success": true,
  "data": [
    { "_id": "...", "count": 25, "name": "John Doe", "email": "john@example.com" }
  ]
}
```

#### Get Conversion Stats
```http
GET /api/dashboard/conversion-stats
Authorization: Bearer <token>
```
**Response**:
```json
{
  "success": true,
  "data": {
    "total": 150,
    "converted": 15,
    "rejected": 15,
    "qualified": 20,
    "conversionRate": "10.00",
    "rejectionRate": "10.00"
  }
}

---

### Users (Admin Only)

#### Get All Users
```http
GET /api/users
Authorization: Bearer <token>
```

#### Get User by ID
```http
GET /api/users/:id
Authorization: Bearer <token>
```

#### Update User
```http
PUT /api/users/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "John Updated",
  "role": "Manager",
  "isActive": true
}
```

#### Delete User
```http
DELETE /api/users/:id
Authorization: Bearer <token>
```
*Cannot delete Admin users.*

---

## Role-Based Access Control (RBAC)

| Endpoint | Admin | Manager | Employee | Recruiter |
|----------|-------|---------|----------|-----------|
| Auth - Register | ✅ | ✅ | ✅ | ✅ |
| Auth - Login | ✅ | ✅ | ✅ | ✅ |
| Auth - Profile | ✅ | ✅ | ✅ | ✅ |
| Leads - Create | ✅ | ✅ | ✅ | ✅ |
| Leads - View All | ✅ | ✅ | (assigned only) | (assigned only) |
| Leads - View Single | ✅ | ✅ | (if assigned) | (if assigned) |
| Leads - Update | ✅ | ✅ | ❌ | ❌ |
| Leads - Delete | ✅ | ❌ | ❌ | ❌ |
| Leads - Change Status | ✅ | ✅ | ✅ | ✅ |
| Leads - Assign | ✅ | ✅ | ❌ | ❌ |
| Leads - Import CSV | ✅ | ✅ | ✅ | ✅ |
| Leads - Generate | ✅ | ✅ | ✅ | ✅ |
| Leads - Analytics | ✅ | ✅ | ❌ | ❌ |
| Sources - Create | ✅ | ✅ | ❌ | ❌ |
| Sources - View | ✅ | ✅ | ✅ | ✅ |
| Sources - Update | ✅ | ✅ | ❌ | ❌ |
| Sources - Delete | ✅ | ❌ | ❌ | ❌ |
| Activities - Create | ✅ | ✅ | ✅ | ✅ |
| Activities - View | ✅ | ✅ | ✅ | ✅ |
| Dashboard - Stats | ✅ | ✅ | ❌ | ❌ |
| Dashboard - Source Stats | ✅ | ✅ | ❌ | ❌ |
| Dashboard - Status Stats | ✅ | ✅ | ❌ | ❌ |
| Dashboard - Industry Stats | ✅ | ✅ | ❌ | ❌ |
| Dashboard - Assignment Stats | ✅ | ✅ | ❌ | ❌ |
| Dashboard - Conversion Stats | ✅ | ✅ | ❌ | ❌ |
| Users - Manage | ✅ | ❌ | ❌ | ❌ |

---

## Response Format

### Success
```json
{
  "success": true,
  "data": { ... }
}
```

### Error
```json
{
  "success": false,
  "message": "Error message"
}
```

### Validation Error
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Please provide a valid email" }
  ]
}
```

---

## Postman Collection

Import the following curl examples or use the API documentation above to set up requests in Postman.

### Quick Start Flow

1. **Register an Admin user**
2. **Create lead sources** (e.g., LinkedIn, Website, Google Forms)
3. **Register Employee users**
4. **Create leads** referencing source IDs
5. **Assign leads** to employees
6. **Update lead statuses** as the sales process progresses
7. **View dashboard** for insights

---

## License

ISC
