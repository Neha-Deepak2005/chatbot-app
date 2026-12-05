# AI Chatbot (Next.js + Express + MongoDB + Socket.io + OpenAI)

```
chatbot-app/
├── backend/   Express API, Socket.io, MongoDB, OpenAI
└── frontend/  Next.js + Tailwind CSS
```

## Run it locally

You need Node 18+, a MongoDB (local or Atlas) and an OpenAI API key.

**1. Backend**
```bash
cd backend
npm install
cp .env.example .env      # then fill in MONGO_URI, JWT_SECRET, OPENAI_API_KEY
npm run dev               # http://localhost:5000
```

**2. Frontend** (new terminal)
```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev               # http://localhost:3000
```

Open http://localhost:3000, sign up, and chat.

## Make yourself an admin
Sign up first, then in the Mongo shell:
```js
db.users.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })
```
Log in again and an **Admin** button appears in the sidebar.

## How it works
- **Auth:** `POST /api/auth/signup|login` returns a JWT (7 days). Passwords are hashed with bcrypt.
- **Chat:** the browser sends `chat:send` over Socket.io. The server saves the message,
  streams the OpenAI reply back as `chat:chunk` events, then saves it and sends `chat:done`.
- **History:** conversations and messages live in MongoDB (`GET /api/chat/conversations`).
- **Personalization:** bot name, light/dark theme, chat style (casual / professional / creative), 👍/👎 ratings.
- **Admin:** `GET /api/admin/stats` (admin role only) feeds the analytics page.
- **Safety:** helmet, CORS limited to `CLIENT_URL`, rate limits on the API and per socket, input validation, 45 s AI timeout.

## Deploy
- Frontend: Vercel. Set `NEXT_PUBLIC_API_URL` to your backend URL.
- Backend: Render, Railway or AWS. Set the variables from `.env.example` and set `CLIENT_URL` to your Vercel URL.
- Database: MongoDB Atlas.

## Swap the AI model
Edit `backend/services/ai.js`. Only `streamReply` talks to the model, so any provider that can stream works.
