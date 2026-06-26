const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const taskRoutes = require("./routes/taskRoutes");
const commentRoutes = require("./routes/commentRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const { initializeSocket } = require("./socket/socket");

dotenv.config();

connectDB();

const app = express();

const server = http.createServer(app);

initializeSocket(server);

app.use(cors());
app.use(express.json());

/* ===========================
   API Routes
=========================== */

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/notifications", notificationRoutes);

/* ===========================
   Home Route
=========================== */

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "🚀 TaskVerse Backend Running Successfully",
  });
});

/* ===========================
   Socket.io
=========================== */

const { getIO } = require("./socket/socket");

getIO().on("connection", (socket) => {
  console.log("⚡ User Connected:", socket.id);

  socket.on("taskCreated", (task) => {
    socket.broadcast.emit("taskCreated", task);
  });

  socket.on("taskUpdated", (task) => {
    socket.broadcast.emit("taskUpdated", task);
  });

  socket.on("taskDeleted", (taskId) => {
    socket.broadcast.emit("taskDeleted", taskId);
  });

  socket.on("newComment", (comment) => {
    socket.broadcast.emit("newComment", comment);
  });

  socket.on("commentDeleted", (payload) => {
    socket.broadcast.emit("commentDeleted", payload);
  });

  socket.on("disconnect", () => {
    console.log("❌ User Disconnected:", socket.id);
  });
});

/* ===========================
   Server
=========================== */

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log("===================================");
  console.log("🚀 TaskVerse Server Running");
  console.log(`🌐 http://localhost:${PORT}`);
  console.log("===================================");
});