# 🚀 Smart Todo Backend API

Node.js, Express, TypeScript, and MongoDB REST API backend with JWT authentication and Smart Priority Scoring.

---

## 🛠️ Tech Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MongoDB (Mongoose ODM)
- **Security**: JWT (jsonwebtoken), bcryptjs, CORS

---

## ⚙️ Environment Variables (`.env`)

Create a `.env` file in this directory based on `.env.example`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/smart_todo?retryWrites=true&w=majority
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=30d
```

---

## 🚀 Running the Backend

```bash
# Install dependencies
npm install

# Start development server with auto-reload
npm run dev

# Run type check
npm run type-check

# Build for production
npm run build

# Start production server
npm start
```

---

## 📡 API Endpoints

- `GET /api/health` — Health check endpoint
- `POST /api/auth/register` — User registration (`{ email, password }`)
- `POST /api/auth/login` — User login (`{ email, password }`)
- `GET /api/auth/me` — Authenticated user info
- `GET /api/tasks` — List tasks with query params (`?status=`, `?priority=`, `?sort=`, `?search=`)
- `POST /api/tasks` — Create task (`{ title, description, dateTime, deadline, priority }`)
- `GET /api/tasks/:id` — Get single task
- `PUT /api/tasks/:id` — Update task details
- `PATCH /api/tasks/:id/status` — Toggle status (`{ status: 'pending' | 'completed' }`)
- `DELETE /api/tasks/:id` — Delete task
