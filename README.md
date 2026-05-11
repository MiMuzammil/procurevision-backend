# ProcureVision Backend API

Node.js + Express + MongoDB backend for the ProcureVision IT Procurement platform.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret

# Seed database with sample data
npm run seed

# Start development server
npm run dev
```

---

## 📁 Project Structure

```
src/
├── config/
│   └── db.js                  # MongoDB connection
├── models/
│   ├── User.js                # User + roles
│   ├── Vendor.js              # Vendor profile + metrics
│   └── ProcurementRequest.js  # Procurement lifecycle
├── controllers/
│   ├── authController.js
│   ├── vendorController.js
│   └── procurementController.js
├── routes/
│   ├── authRoutes.js
│   ├── vendorRoutes.js
│   └── procurementRoutes.js
├── middleware/
│   ├── auth.js                # JWT protect + role authorize
│   └── errorHandler.js        # Global error handler
├── utils/
│   └── seeder.js              # Sample data seeder
└── server.js                  # App entry point
```

---

## 🔐 Auth API

| Method | Endpoint         | Access  | Description       |
|--------|-----------------|---------|-------------------|
| POST   | /api/auth/register | Public | Register user    |
| POST   | /api/auth/login    | Public | Login + get token|
| GET    | /api/auth/me       | Private| Get current user |

**Roles:** `admin` · `procurement_manager` · `viewer`

---

## 🏢 Vendors API

| Method | Endpoint                         | Access                  | Description              |
|--------|----------------------------------|-------------------------|--------------------------|
| GET    | /api/vendors                     | Private                 | List all vendors         |
| GET    | /api/vendors/:id                 | Private                 | Get vendor details       |
| GET    | /api/vendors/recommend           | Private                 | Smart vendor recommend   |
| POST   | /api/vendors                     | admin, manager          | Create vendor            |
| PUT    | /api/vendors/:id                 | admin, manager          | Update vendor            |
| DELETE | /api/vendors/:id                 | admin only              | Delete vendor            |

**Recommend query params:** `?category=Hardware & Storage&minSla=90&maxDeliveryDays=3`

---

## 📦 Procurement API

| Method | Endpoint                            | Access         | Description              |
|--------|-------------------------------------|----------------|--------------------------|
| GET    | /api/procurement                    | Private        | List requests            |
| GET    | /api/procurement/stats              | admin, manager | Dashboard stats          |
| GET    | /api/procurement/:id                | Private        | Get request details      |
| POST   | /api/procurement                    | Private        | Create request           |
| PATCH  | /api/procurement/:id/status         | admin, manager | Update status            |
| PATCH  | /api/procurement/:id/assign-vendor  | admin, manager | Assign vendor            |
| POST   | /api/procurement/:id/bid            | admin, manager | Add vendor bid           |

**Status flow:** `draft → pending → approved → vendor_selected → dispatched → delivered`

---

## 🌱 Seed Accounts

| Role    | Email                         | Password    |
|---------|-------------------------------|-------------|
| Admin   | admin@procurevision.com       | password123 |
| Manager | alice@procurevision.com       | password123 |
| Viewer  | bob@procurevision.com         | password123 |

---

## 🔒 Auth Header

All protected routes require:
```
Authorization: Bearer <your_jwt_token>
```
