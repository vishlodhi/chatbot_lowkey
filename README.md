# MERN + Socket.IO AI ChatBot

A clean, modular MERN stack AI chatbot with real-time Socket.IO streaming, MongoDB conversation persistence, and Gemini AI integration (plus an automatic Demo Mode fallback when `GEMINI_API_KEY` is empty).

## Folder Structure

```text
ChatBot/
├── client/                  # React + Vite frontend
│   └── src/
│       ├── pages/           # Page-level views (ChatPage.jsx)
│       ├── components/      # Reusable UI components (Sidebar, ChatHeader, MessageList, MessageBubble, ChatInput)
│       ├── socket/          # Separate Socket.IO client setup (socketClient.js)
│       ├── services/        # Separate REST API helpers (chatApi.js)
│       └── styles/          # Global stylesheet (global.css)
└── server/                  # Node.js + Express + Socket.IO + MongoDB backend
    ├── server.js            # Entry point (boots DB, Express, HTTP, Socket.IO)
    └── src/
        ├── app.js           # Express app, CORS, health route, API mounting
        ├── config/          # env.js & db.js (MongoDB connection)
        ├── models/          # Mongoose schemas (ChatSession.js, Message.js)
        ├── controllers/     # REST route handlers (chatController.js)
        ├── routes/          # Express route definitions (chatRoutes.js)
        ├── services/        # Gemini AI streaming logic (geminiService.js)
        └── socket/          # Socket.IO server & event handlers (socketServer.js, chatHandlers.js)
```

## Setup & Run

1. **Configure Environment (`server/.env`)**
   - `MONGO_URI`: Your local MongoDB or MongoDB Atlas connection string (default: `mongodb://127.0.0.1:27017/mern_chatbot`).
   - `GEMINI_API_KEY`: Optional Gemini API key from Google AI Studio (if left blank, the bot runs in Demo Mode so you can still test Socket.IO streaming immediately).

2. **Run Both Client & Server Together (Recommended)**
   From the root `ChatBot/` folder:
   ```bash
   npm run dev
   ```
   This uses `concurrently` to start the Express + Socket.IO backend (`http://localhost:5000`) and Vite React frontend (`http://localhost:5173`) in one terminal.

   Or run them separately:
   ```bash
   # Terminal 1
   cd server && npm run dev

   # Terminal 2
   cd client && npm run dev
   ```

3. Open `http://localhost:5173` in your browser.
