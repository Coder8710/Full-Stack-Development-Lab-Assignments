# DocBook - Doctor Appointment Booking App

A full-stack web application built with React, Node.js, Express, MongoDB, and Socket.io.

## Pages (13 Total)

| Page | Auth | Description |
|------|------|-------------|
| **Home** | Public | Doctor cards, search, filter, calendar, slot grid, booking |
| **Doctor Profile** | Public | Detailed doctor view, reviews, inline booking |
| **My Appointments** | Auth | Paginated list, status filter, reschedule, cancel, CSV export |
| **Favorites** | Auth | Saved favorite doctors |
| **Notifications** | Auth | In-app notifications with read/unread |
| **Profile** | Auth | Edit name/email, change password |
| **Login** | Public | JWT login with admin demo fill |
| **Signup** | Public | Patient registration |
| **Admin Dashboard** | Admin | Stats, charts, doctor performance table |
| **Admin Doctors** | Admin | CRUD management of doctors (modal form) |
| **Admin Users** | Admin | View/search/delete users, role filter |
| **About/Help** | Public | Features showcase, FAQ, tech stack |

## All Features

### Core
- Doctor cards with search & specialization filter
- Calendar strip (next 7 days)
- Dynamic time slots per doctor per day of week
- Slot grid UI (green = available, red = booked, blue = selected)
- Book appointment with real-time validation
- Prevent double booking (unique compound index)
- Appointment status tracking (Pending / Confirmed / Completed / Cancelled)
- Appointment rescheduling
- Cancel appointments
- Export appointments to CSV

### Authentication (JWT)
- Patient signup & login
- Role-based access (patient / admin)
- Protected routes

### Real-Time (Socket.io)
- Live slot updates across clients
- WebSocket rooms per doctor

### Email (Nodemailer)
- Booking confirmation email
- Cancellation notification email

### Reviews & Ratings
- Write reviews (only if visited)
- Star rating system (1-5)
- Rating distribution chart
- Auto-updates doctor rating

### Notifications
- In-app notification system
- Auto-created on booking/cancel/reschedule
- Mark read / mark all read / delete
- Unread badge count in navbar

### Favorites
- Add/remove favorite doctors
- Dedicated favorites page

### AI Slot Suggestion
- Analyzes historical booking patterns
- Suggests least crowded available slot

### Admin Dashboard
- Total appointments, doctors, patients
- Today's appointments
- Last 7 days bar chart
- Status breakdown (pending/confirmed/completed/cancelled)
- Doctor performance table

### Admin Doctor Management
- Add / edit / delete doctors
- Search doctors
- Modal form with all fields

### Admin User Management
- View all users with pagination
- Search by name/email
- Filter by role
- Delete users

### UI / UX
- Tailwind CSS
- Framer Motion animations
- Lucide React icons
- Responsive design (mobile hamburger menu)
- Dark mode toggle
- Page transitions

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, Vite 5, Tailwind CSS 4, Framer Motion, Lucide React, Socket.io Client |
| Backend | Express 4, Mongoose 8, Socket.io, JWT, bcryptjs, Nodemailer |
| Database | MongoDB |

## Project Structure

```
├── backend/
│   ├── config/db.js
│   ├── middleware/auth.js
│   ├── models/
│   │   ├── Appointment.js     # Status tracking
│   │   ├── Doctor.js          # Dynamic availability
│   │   ├── User.js            # bcrypt + role
│   │   ├── Review.js          # Rating system
│   │   ├── Notification.js    # In-app notifications
│   │   └── Favorite.js        # Saved doctors
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── doctorRoutes.js    # Public + slots + AI suggest
│   │   ├── doctorAdminRoutes.js  # Admin CRUD
│   │   ├── appointmentRoutes.js  # CRUD + reschedule
│   │   ├── adminRoutes.js     # Stats + performance
│   │   ├── reviewRoutes.js
│   │   ├── notificationRoutes.js
│   │   ├── favoriteRoutes.js
│   │   └── userRoutes.js      # Profile + admin users
│   ├── utils/email.js
│   ├── seed/seedData.js
│   └── server.js
└── frontend/
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── context/AuthContext.jsx
        ├── hooks/useSocket.js
        ├── services/api.js
        ├── components/
        │   ├── Navbar.jsx
        │   ├── CalendarStrip.jsx
        │   ├── DoctorCards.jsx
        │   ├── SlotGrid.jsx
        │   ├── BookingForm.jsx
        │   ├── AppointmentList.jsx
        │   └── Pagination.jsx
        └── pages/
            ├── LoginPage.jsx
            ├── SignupPage.jsx
            ├── ProfilePage.jsx
            ├── MyAppointments.jsx
            ├── DoctorProfilePage.jsx
            ├── NotificationsPage.jsx
            ├── FavoritesPage.jsx
            ├── AdminDashboard.jsx
            ├── AdminDoctorManagement.jsx
            ├── AdminUserManagement.jsx
            └── AboutPage.jsx
```

## How to Run

```bash
# Terminal 1 - Backend
cd backend
npm install
npm run seed       # seed 5 doctors + admin
npm run dev        # http://localhost:5000

# Terminal 2 - Frontend
cd frontend
npm install
npm run dev        # http://localhost:5173
```

## Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@docbook.com | admin123 |

## API Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/auth/signup` | No | Register |
| POST | `/api/auth/login` | No | Login |
| GET | `/api/auth/me` | Bearer | Current user |
| GET | `/api/doctors` | No | List/search/filter |
| GET | `/api/doctors/:id/slots` | No | Available slots |
| GET | `/api/doctors/:id/suggest` | No | AI suggestion |
| GET | `/api/doctors-admin/:id` | No | Doctor detail |
| POST | `/api/doctors-admin` | Admin | Create doctor |
| PUT | `/api/doctors-admin/:id` | Admin | Update doctor |
| DELETE | `/api/doctors-admin/:id` | Admin | Delete doctor |
| GET | `/api/appointments` | No | List (paginated) |
| GET | `/api/appointments/:id` | No | Detail |
| POST | `/api/appointments` | No | Book |
| PUT | `/api/appointments/:id/reschedule` | No | Reschedule |
| DELETE | `/api/appointments/:id` | No | Cancel |
| GET | `/api/reviews/doctor/:id` | No | Doctor reviews |
| POST | `/api/reviews` | Auth | Create/update review |
| DELETE | `/api/reviews/:id` | Auth/Admin | Delete review |
| GET | `/api/notifications` | Auth | List notifications |
| PATCH | `/api/notifications/:id/read` | Auth | Mark read |
| PATCH | `/api/notifications/read-all` | Auth | Mark all read |
| DELETE | `/api/notifications/:id` | Auth | Delete |
| GET | `/api/favorites` | Auth | List favorites |
| POST | `/api/favorites/:doctorId` | Auth | Add favorite |
| DELETE | `/api/favorites/:doctorId` | Auth | Remove favorite |
| GET | `/api/users/profile` | Auth | Get profile |
| PUT | `/api/users/profile` | Auth | Update profile |
| PUT | `/api/users/change-password` | Auth | Change password |
| GET | `/api/users/users` | Admin | List all users |
| DELETE | `/api/users/users/:id` | Admin | Delete user |
| GET | `/api/admin/stats` | Admin | Dashboard stats |
| GET | `/api/admin/doctor-performance` | Admin | Performance |
| PATCH | `/api/admin/appointments/:id/status` | Admin | Update status |
| GET | `/api/health` | No | Health check |
