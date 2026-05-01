# 🎓 VidyāMitra — The Intelligent Career Agent
### AI-Powered Resume Evaluator, Trainer & Career Planner
**Stack:** React.js + Bootstrap 5 · Node.js + Express · MongoDB · REST API

---

## 🚀 Quick Start (One-time Setup)

### Prerequisites
- **Node.js 18+** → https://nodejs.org/en/download
- **MongoDB** → https://www.mongodb.com/try/download/community *(or use MongoDB Atlas free tier)*
- **npm 9+** (bundled with Node.js)

---

## 📁 Project Structure

```
vidyamitra/
├── backend/              ← Node.js + Express API server
│   ├── config/db.js      ← MongoDB connection
│   ├── models/           ← Mongoose schemas (User, Resume, Quiz, Interview)
│   ├── routes/           ← API route handlers
│   │   ├── auth.js       ← Register, Login, Profile
│   │   ├── resume.js     ← Upload/parse/build resume
│   │   ├── evaluate.js   ← Domain selection, eligibility, training plan
│   │   ├── quiz.js       ← Generate & submit quizzes
│   │   ├── interview.js  ← Mock interview simulation
│   │   ├── jobs.js       ← Job search & matching
│   │   └── progress.js   ← Analytics & history
│   ├── middleware/auth.js ← JWT authentication
│   ├── server.js         ← Express app entry point
│   ├── .env              ← Environment variables (edit this!)
│   └── package.json
│
├── frontend/             ← React.js + Bootstrap 5
│   ├── src/
│   │   ├── pages/        ← All page components
│   │   ├── components/   ← Shared components (Layout, Navbar)
│   │   ├── context/      ← Auth context
│   │   ├── utils/api.js  ← Axios instance
│   │   ├── App.jsx       ← Routing
│   │   └── index.css     ← Global styles + design system
│   └── package.json
│
└── README.md
```

---

## ⚙️ Step 1: Configure Environment

Edit **`backend/.env`** with your credentials:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/vidyamitra
JWT_SECRET=your_super_secret_key_change_this
JWT_EXPIRES_IN=7d

# Optional - for enhanced AI features
OPENAI_API_KEY=sk-your-openai-key-here
YOUTUBE_API_KEY=your-youtube-api-key-here
NEWS_API_KEY=your-newsapi-key-here
PEXELS_API_KEY=your-pexels-key-here
```

> **MongoDB Atlas (Cloud):** Replace `MONGODB_URI` with your Atlas connection string:
> `mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/vidyamitra`

---

## 📦 Step 2: Install Dependencies

**Terminal 1 (Backend):**
```bash
cd vidyamitra/backend
npm install
```

**Terminal 2 (Frontend):**
```bash
cd vidyamitra/frontend
npm install
```

---

## ▶️ Step 3: Run the Application

**Terminal 1 – Start Backend:**
```bash
cd vidyamitra/backend
npm run dev
```
> Backend runs at: **http://localhost:5000**
> API Docs (auto-generated): **http://localhost:5000/**

**Terminal 2 – Start Frontend:**
```bash
cd vidyamitra/frontend
npm run dev
```
> Frontend runs at: **http://localhost:5173**

---

## 🌐 Open in Browser
```
http://localhost:5173
```

Register a new account and start your career journey! 🎯

---

## 🔑 API Keys (Optional but Recommended)

| Key | Where to get | Used for |
|-----|-------------|---------|
| `OPENAI_API_KEY` | https://platform.openai.com/api-keys | Enhanced AI resume analysis |
| `YOUTUBE_API_KEY` | https://console.cloud.google.com | Video learning resources |
| `NEWS_API_KEY` | https://newsapi.org | Industry news feed |
| `PEXELS_API_KEY` | https://www.pexels.com/api | Visual content |

> The app works **without these keys** — it uses built-in question banks and learning resources. Adding keys enables richer AI features.

---

## 📱 Features

| Module | Description |
|--------|-------------|
| 🔐 **Auth** | JWT-based register/login, secure sessions |
| 📄 **Resume** | Upload PDF/DOCX for AI analysis OR build step-by-step |
| 🎯 **Evaluate** | Domain selection → Job role → Eligibility score |
| 🗺️ **Learning Plan** | 4-week personalized roadmap with YouTube resources |
| 🧠 **Quiz** | Topic/difficulty quizzes with instant AI feedback |
| 🎤 **Interview** | 3-round mock interviews (Technical, Managerial, HR) with voice mode |
| 💼 **Jobs** | Skill-matched job listings from Naukri & LinkedIn |
| 📊 **Progress** | Charts, history, scores, achievements |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router, Bootstrap 5, Recharts |
| Backend | Node.js, Express.js, JWT Auth |
| Database | MongoDB + Mongoose ODM |
| File Upload | Multer (PDF/DOCX parsing) |
| Styling | Bootstrap 5 + Custom CSS Design System |

---

## 🐛 Troubleshooting

**MongoDB connection failed:**
```bash
# Start MongoDB locally
mongod --dbpath /data/db
# OR use MongoDB Atlas cloud (recommended)
```

**Port already in use:**
```bash
# Kill port 5000
npx kill-port 5000
# Kill port 5173
npx kill-port 5173
```

**npm install errors:**
```bash
# Clear cache and retry
npm cache clean --force
npm install
```

**CORS errors:** Ensure both servers are running and backend `.env` has `NODE_ENV=development`

---

## 📧 Support
Built with ❤️ using VidyāMitra — Smartbridge EdTech Platform
