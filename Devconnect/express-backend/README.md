# 🚀 DevConnect Express.js Backend - Quick Start

## What You Have

A complete Express.js backend for DevConnect with:
- ✅ 8 API endpoints (users, projects, messages)
- ✅ In-memory database (no setup required)
- ✅ Gemini AI integration for project categorization
- ✅ Role-based authentication (beginner/mentor)
- ✅ No Java, Firebase, or Blaze plan required!

---

## 🏃 Quick Start (3 Steps)

### 1. Install Dependencies

```bash
cd express-backend
npm install
```

### 2. Configure Environment

```bash
# Copy the example file
copy .env.example .env

# Edit .env and add your Gemini API key (optional)
# GEMINI_API_KEY=your-key-here
```

### 3. Start Server

```bash
npm start
```

Server will start at: **http://localhost:3000**

---

## 📡 API Endpoints

### Users
- `POST /api/users/create` - Create user profile
- `GET /api/users/:uid` - Get user profile
- `PUT /api/users/:uid` - Update user profile

### Projects
- `POST /api/projects/create` - Create project request (Beginner only)
- `GET /api/projects/open` - List all open projects
- `GET /api/projects/:id` - Get specific project
- `POST /api/projects/:id/accept` - Accept project (Mentor only)

### Messages
- `POST /api/messages/send` - Send message
- `GET /api/messages/:requestId` - Get conversation messages

---

## 🧪 Testing the API

### 1. Check Server Health

```bash
curl http://localhost:3000/health
```

### 2. Create a Beginner User

```bash
curl -X POST http://localhost:3000/api/users/create \
  -H "Content-Type: application/json" \
  -d "{\"uid\":\"user1\",\"email\":\"beginner@test.com\",\"displayName\":\"John Beginner\",\"role\":\"beginner\"}"
```

### 3. Create a Mentor User

```bash
curl -X POST http://localhost:3000/api/users/create \
  -H "Content-Type: application/json" \
  -d "{\"uid\":\"mentor1\",\"email\":\"mentor@test.com\",\"displayName\":\"Jane Mentor\",\"role\":\"mentor\"}"
```

### 4. Create a Project Request (as Beginner)

```bash
curl -X POST http://localhost:3000/api/projects/create \
  -H "Content-Type: application/json" \
  -H "x-user-id: user1" \
  -d "{\"title\":\"Need help with React app\",\"description\":\"Building a todo app with React and need help with state management\"}"
```

### 5. List Open Projects

```bash
curl -H "x-user-id: mentor1" http://localhost:3000/api/projects/open
```

### 6. Accept a Project (as Mentor)

```bash
curl -X POST http://localhost:3000/api/projects/{project-id}/accept \
  -H "x-user-id: mentor1"
```

---

## 🔑 Authentication

This backend uses simple header-based authentication:

**Header:** `x-user-id: <user-id>`

Example:
```bash
curl -H "x-user-id: user1" http://localhost:3000/api/projects/open
```

> **Note:** For production, you'd want to use JWT tokens or OAuth.

---

## 🤖 AI Features

The backend automatically categorizes projects using Gemini AI when you create a project request.

**With Gemini API Key:**
- Analyzes title and description
- Generates 3-5 relevant tech categories
- Example: ["React", "JavaScript", "State Management"]

**Without API Key:**
- Uses keyword matching fallback
- Still provides basic categorization

---

## 📊 Database

**Type:** In-memory (JavaScript Maps)

**Collections:**
- `users` - User profiles
- `projectRequests` - Help requests
- `messages` - Chat messages

**Note:** Data is cleared when server restarts. For persistence, you can:
- Add file-based storage
- Connect to MongoDB/PostgreSQL
- Use SQLite

---

## 🚀 Deployment Options

Deploy to any Node.js hosting:

### Render (Free)
1. Push code to GitHub
2. Connect to Render
3. Deploy as Web Service

### Railway (Free)
1. Push code to GitHub
2. Connect to Railway
3. Deploy automatically

### Vercel (Free)
1. Push code to GitHub
2. Connect to Vercel
3. Deploy as serverless functions

---

## 🔧 Development Tips

### Auto-reload on Changes
```bash
npm run dev
```

### View All Endpoints
Visit: http://localhost:3000/

### Check Logs
All requests are logged to console with timestamps

---

## ❓ Troubleshooting

### Port Already in Use
Change port in `.env`:
```
PORT=3001
```

### Gemini API Not Working
- Check API key in `.env`
- Verify key is valid at https://makersuite.google.com/
- Fallback categorization will work without API key

### CORS Errors
CORS is enabled for all origins. If issues persist, check browser console.

---

## 📝 Next Steps

1. ✅ Test all endpoints with curl or Postman
2. 🎨 Build a frontend to connect to this API
3. 💾 Add database persistence if needed
4. 🔐 Implement JWT authentication for production
5. 🚀 Deploy to free hosting service

---

**Need help?** Check the full API documentation or test the endpoints!
