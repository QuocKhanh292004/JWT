const fs = require("fs");
const https = require("https");
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const app = express();
const port = 3000;

// Cho phép frontend ở localhost:5173 gọi API
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(cookieParser());
app.use(express.json());

// Fake database
const db = {
  posts: [
    { id: 1, title: "Post 1", content: "This is the first post" },
    { id: 2, title: "Post 2", content: "This is the second post" },
    { id: 3, title: "Post 3", content: "This is the third post" },
  ],
  users: [
    { id: 1, name: "User 1", email: "user1@example.com", password: "123" },
    { id: 2, name: "User 2", email: "user2@example.com", password: "123" },
    { id: 3, name: "User 3", email: "user3@example.com", password: "123" },
  ],
};

const sessions = {}; // sessionId -> { userId }

// ========== AUTH ==========
// Login
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  const user = db.users.find(
    (u) => u.email === email && u.password === password
  );

  if (!user) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const sessionId = Date.now().toString();
  sessions[sessionId] = { userId: user.id };

  // Set cookie
  res.setHeader(
    "Set-Cookie",
    `sessionId=${sessionId}; HttpOnly; Path=/; Max-Age=3600; SameSite=None; Secure ; Partitioned`
  );

  res.status(200).json({
    message: "Login successful",
    user,
  });
});

// Lấy thông tin user từ session
app.get("/api/auth/me", (req, res) => {
  const sessionId = req.cookies.sessionId;

  if (sessions[sessionId]) {
    const userId = sessions[sessionId].userId;
    const user = db.users.find((u) => u.id === userId);
    return res.status(200).json({ user });
  }

  return res.status(401).json({ message: "bạn chưa đăng nhập" });
});

// ========== POSTS ==========
app.get("/api/posts", (req, res) => {
  res.json(db.posts);
});

// ========== START HTTPS ==========
https
  .createServer(
    {
      key: fs.readFileSync("hoccookie.com+2-key.pem"),
      cert: fs.readFileSync("hoccookie.com+2.pem"),
    },
    app
  )
  .listen(port, () => {
    console.log(`Server HTTPS chạy tại https://hoccookie.com:${port}`);
  });
