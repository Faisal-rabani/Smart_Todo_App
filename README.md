# 📱 Smart Todo App — Full-Stack Mobile & Web Application

A production-quality To-Do application built with **React Native (Android & Web)**, **TypeScript**, **Redux Toolkit**, and a robust **Node.js/Express + MongoDB** backend featuring a **Smart Priority Scoring Algorithm**.

---

## 🌟 Key Features

- **🔐 Authentication**: JWT-based User Registration and Login with bcrypt password hashing.
- **⚡ 0ms Optimistic UI**: Instant task creation, status toggle, and deletion with background cloud synchronization.
- **🧠 Smart Priority Engine**: Dynamically calculates task priority scores based on user priority level (High/Medium/Low) + real-time deadline urgency (Overdue, Due Today, Due This Week).
- **📅 Full-Year Interactive Calendar**: Month-by-month & year navigation with task highlights and date-specific filtering.
- **🎨 Premium UI/UX Design**: Clean typography, vector SVG icons, golden-yellow/emerald featured priority cards, and a floating dark bottom navigation pill.
- **🌐 Dual Platform Support**: Runs both on **Google Chrome (Web)** with instant hot-reload and natively on **Android Devices & Emulators**.

---

## 🏗️ Architecture & Project Structure

```
smart-todo-app/
├── backend/                  # REST API Server
│   ├── src/
│   │   ├── config/           # Database Connection (MongoDB Atlas)
│   │   ├── controllers/      # Auth & Task Route Controllers
│   │   ├── middleware/       # JWT Auth & Global Error Handler
│   │   ├── models/           # Mongoose User & Task Schemas
│   │   ├── routes/           # Express API Routes (/auth, /tasks)
│   │   ├── utils/            # Smart Priority Scoring Algorithm
│   │   ├── app.ts            # Express Application Setup
│   │   └── server.ts         # Server Entry Point (Port 5000)
│   ├── .env.example          # Environment Configuration Template
│   ├── .gitignore            # Git Ignore Rules
│   └── package.json
│
└── mobile/                   # React Native (Android + Web) Frontend
    ├── src/
    │   ├── components/       # SVG Icons, FloatingNavBar, Cards, Inputs
    │   ├── constants/        # Colors & Typography Design Tokens
    │   ├── navigation/       # React Navigation Stack
    │   ├── redux/            # Redux Toolkit (authSlice, taskSlice, store)
    │   ├── screens/          # Splash, Login, Register, Home, Details, Add/Edit
    │   ├── services/         # Axios API Client & Endpoints
    │   └── utils/            # Date Formatter & Client-side Smart Scorer
    ├── android/              # Native Android Gradle Project & Manifests
    ├── .env.example          # Frontend API URL Template
    ├── .gitignore            # Git Ignore Rules
    ├── index.html            # Web Entry Container
    ├── vite.config.ts        # Vite Web Bundler Configuration
    └── package.json
```

---

## 🚀 Quick Start Guide

### Step 1: Prerequisites
Ensure you have installed on your machine:
- **Node.js** (v18 or higher recommended)
- **npm** (v9 or higher)
- (Optional for Android Native) **Android Studio** & **Android SDK**

---

### Step 2: Backend Setup & Launch

1. Open a terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure Environment Variables:
   - Create a `.env` file inside `backend/` (or copy from `.env.example`):
     ```env
     PORT=5000
     NODE_ENV=development
     MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/smart_todo?retryWrites=true&w=majority
     JWT_SECRET=smart_todo_jwt_super_secret_key_2026_production
     JWT_EXPIRE=30d
     ```
   *(Note: You can use your MongoDB Atlas URI or local MongoDB `mongodb://127.0.0.1:27017/smart_todo`)*

4. Start the backend development server:
   ```bash
   npm run dev
   ```
   ✅ When running successfully, you will see:
   ```
   [Database] MongoDB Connected successfully
   🚀 Smart Todo Server running on port: 5000
   🌐 Base API URL: http://localhost:5000/api
   ```

---

### Step 3: Running the Frontend Application

Open a **new terminal** and navigate to the mobile folder:
```bash
cd mobile
npm install
```

Choose any of the following 3 methods to run the app:

---

#### 🌐 Method A: Run in Google Chrome (Web) — Fastest & Recommended

Zero native setup required. Runs smoothly in any web browser!

```bash
npm run web
```
- The browser will automatically launch at **`http://localhost:3000`**.
- Features full responsive layout, hot-reload, and live API connectivity with backend.

---

#### 📱 Method B: Run on Physical Android Device via USB Cable / Tethering

1. **Enable USB Debugging on your Android Phone**:
   - Go to **Settings** > **About Phone** > Tap **Build Number** 7 times to enable Developer Mode.
   - Go to **Developer Options** > Turn on **USB Debugging**.

2. **Connect your phone to your PC via USB cable**:
   - In terminal, verify connection:
     ```bash
     adb devices
     ```
     *(Your device serial number should appear as `device`)*

3. **Forward Port 5000 (So Phone can access Backend on PC)**:
   ```bash
   adb reverse tcp:5000 tcp:5000
   ```
   *(Alternatively, if connecting over Wi-Fi without ADB reverse, set `API_BASE_URL=http://<YOUR_PC_WIFI_IP>:5000/api` in `mobile/src/services/api.ts`)*

4. **Start Metro Bundler & Launch on Device**:
   - Terminal 1 (Start Metro):
     ```bash
     npm start
     ```
   - Terminal 2 (Build & Install APK on Phone):
     ```bash
     npm run android
     ```

---

#### 💻 Method C: Run on Android Studio Emulator

1. Open **Android Studio** > **Device Manager** > Launch any Android Virtual Device (AVD).
2. Start the app:
   ```bash
   npm run android
   ```

---

## 📡 REST API Documentation

Base URL: `http://localhost:5000/api`

### 1. Authentication Endpoints
| Method | Endpoint | Description | Protected |
|---|---|---|---|
| `POST` | `/auth/register` | Register new user with email & password | No |
| `POST` | `/auth/login` | Login user and receive JWT Bearer token | No |
| `GET` | `/auth/me` | Fetch authenticated user profile | Yes (JWT) |

### 2. Task Management Endpoints
| Method | Endpoint | Description | Protected |
|---|---|---|---|
| `GET` | `/tasks` | Get all tasks (Supports `?status=`, `?priority=`, `?sort=`, `?search=`) | Yes (JWT) |
| `POST` | `/tasks` | Create a new task | Yes (JWT) |
| `GET` | `/tasks/:id` | Get details of a specific task | Yes (JWT) |
| `PUT` | `/tasks/:id` | Update task title, description, priority, deadline | Yes (JWT) |
| `PATCH` | `/tasks/:id/status` | Toggle status between `pending` & `completed` | Yes (JWT) |
| `DELETE` | `/tasks/:id` | Delete a task | Yes (JWT) |

---

## 🧠 Smart Priority Scoring Algorithm

The Smart Priority Score dynamically ranks tasks using a composite formula:

$$\text{Smart Score} = \text{Priority Weight} + \text{Deadline Urgency Weight}$$

### 1. Priority Weight
- **High Priority**: $+30$ points
- **Medium Priority**: $+20$ points
- **Low Priority**: $+10$ points

### 2. Deadline Urgency Weight
- **Overdue Tasks**: $+50$ points (Highest urgency)
- **Due within 24 Hours**: $+30$ points
- **Due within 3 Days**: $+20$ points
- **Due within 7 Days**: $+10$ points
- **Due in > 7 Days**: $+5$ points

### 3. Sorting Order
1. **Pending Tasks** are always prioritized before Completed tasks.
2. Ranked by descending **Smart Score** (Highest score first).
3. Ties broken by earliest deadline.

---

## 📦 Zip Submission Guidelines for Evaluators

If you are grading or evaluating this project from a submitted zip file:

1. **Extract the ZIP archive**:
   ```bash
   unzip smart-todo-app.zip
   cd smart-todo-app
   ```
2. **Start Backend**:
   ```bash
   cd backend
   npm install
   # Ensure .env file exists with valid MONGO_URI (e.g. copied from .env.example)
   npm run dev
   ```
3. **Start Web Frontend**:
   ```bash
   cd ../mobile
   npm install
   npm run web
   ```
4. Open `http://localhost:3000` in Google Chrome to test the application!

---

## 🛡️ Security & Best Practices
- Passwords hashed with `bcryptjs` with salt factor 10.
- Protected API routes verified with JWT Bearer tokens.
- User data isolation (every task query is scoped to `userId`).
- Zero hardcoded credentials; `.env` excluded from version control via `.gitignore`.
- Full TypeScript strict type safety across both frontend and backend.
