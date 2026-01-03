# Professional Learning Management System (LMS)

A full-stack, "perfected" LMS built with the MERN stack (MongoDB, Express, React, Node.js). 

## 🚀 Key Features

### 🛡️ Secure Authentication
- **Global Interceptor**: Robust JWT authentication handled automatically by a global Axios interceptor.
- **Role-Based Access**: Specialized dashboards for Admin, Instructor, and Student.

### 👤 Admin Control
- **User Management**: Add/Delete instructors and students.
- **Course Orchestration**: Create courses and assign them to specific instructors.
- **Oversight**: Enroll students into courses by email and monitor their progress.

### 👨‍🏫 Instructor Portal
- **Content Management**: Add and manage lessons for assigned courses.
- **Student Progress**: Track completion rates for all students in your classes.

### 🎓 Student Experience
- **Interactive Dashboard**: View enrolled courses and real-time "Mastery Level" progress.
- **Dynamic Catalog**: Browse and enroll in courses instantly.
- **Lesson Mastery**: Mark lessons as completed to track learning journey.

## 🛠️ Tech Stack
- **Frontend**: React (Vite), Lucide Icons, Vanilla CSS (Premium Glassmorphism).
- **Backend**: Node.js, Express, MongoDB (Mongoose).
- **Auth**: JWT (Json Web Token), BcryptJS.

## 🏁 Getting Started

### 1. Prerequisites
- Node.js (v16+)
- MongoDB Atlas account (or local MongoDB)

### 2. Environment Setup
Create a `.env` file in the `server` directory:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_key
```

### 3. Installation
**Server:**
```bash
cd server
npm install
npm run dev
```

**Client:**
```bash
cd client
npm install
npm run dev
```

## 📝 Credentials for Testing
- **Admin**: Create via registration or update role manually in DB.
- **Instructor**: Can be created by Admin in the Admin Dashboard.
- **Student**: Default role upon registration.
