# 🎓 TuitionDesk - Tuition Management System (Client)

TuitionDesk is a single page application that connects students with tutors. Students post tuition requirements, tutors apply, and students hire through Stripe checkout.

## 🔗 Links

| Resource | URL |
| --- | --- |
| Live Site | https://tuition-bd-client.vercel.app/ |
| Server API | https://tuition-bd-server-xi.vercel.app/ |
| Client Repository | https://github.com/Farjana02mim/tuitionBD_Client |
| Server Repository | https://github.com/Farjana02mim/tuitionBD_Server |

---

## ✨ Features

### Student
- Post, edit and delete tuition requirements
- Review tutor applications, then hire or reject
- Pay through Stripe checkout (test mode) and view payment history
- Rate and review hired tutors

### Tutor
- Apply to approved tuitions
- Track applications, ongoing tuitions and earnings
- Manage profile, qualifications and subjects
- Schedule classes for assigned tuitions

### Admin
- Approve or reject tuition posts
- Manage users and roles
- View platform statistics and payments

### Common
- Email/password and Google sign-in
- In-app messaging between students and tutors
- Notifications
- Class calendar with "Add to Google Calendar"
- Bookmark tutors and tuition posts
- Responsive design

---

## 🛠️ Technology Stack

- **Framework:** React 18 and Vite
- **Styling:** Tailwind CSS, DaisyUI
- **Server State:** TanStack React Query
- **HTTP Client:** Axios with Firebase Bearer token interceptor
- **Authentication:** Firebase Client SDK
- **Icons:** Lucide React
- **Animations:** Framer Motion
- **Charts:** Recharts
- **Alerts:** SweetAlert2

---

## 📁 Directory Structure

```
tuitionBD_Client/
├── src/
│   ├── components/      # Reusable components (Navbar, Sidebar, NotificationBell, etc.)
│   ├── hooks/           # useAuth, useRole, useAxiosSecure
│   ├── layouts/         # MainLayout and DashboardLayout
│   ├── pages/           # Public pages
│   │   └── Dashboard/   # Student, Tutor and Admin pages
│   ├── providers/       # AuthProvider and context
│   ├── routes/          # Router and route guards
│   └── firebase/        # Firebase client config
├── package.json
└── vercel.json
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18 or later
- A Firebase project
- The [server](https://github.com/Farjana02mim/tuitionBD_Server) running locally or deployed

### Installation

```bash
git clone https://github.com/Farjana02mim/tuitionBD_Client.git
cd tuitionBD_Client
npm install
```

### Environment Variables

Create a `.env` file in the project root:

```env
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_API_URL=http://localhost:5000
```

For production, set `VITE_API_URL=https://tuition-bd-server-xi.vercel.app`.

### Run Locally

```bash
npm run dev
```

The app runs at `http://localhost:5173`.

### Build

```bash
npm run build
```

---

## 👩‍💻 Author

**Farjana Akter Mim**
- GitHub: [@Farjana02mim](https://github.com/Farjana02mim)
- Portfolio: https://farjana-akter-mim.vercel.app