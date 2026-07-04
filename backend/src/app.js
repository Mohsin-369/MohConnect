import "dotenv/config";
import express from "express";
import { createServer } from "node:http";

import { Server } from "socket.io";

import mongoose from "mongoose";
import { connectToSocket } from "./controllers/socketManager.js";

import cors from "cors";
import userRoutes from "./routes/users.routes.js";

const app = express();
const server = createServer(app);
const corsOrigin = process.env.CORS_ORIGIN || "*";
const io = connectToSocket(server, { corsOrigin });

const PORT = Number(process.env.PORT) || 8000;

const listenWithRetry = (retriesLeft = 10) => {
  server.once("error", (err) => {
    if (err?.code === "EADDRINUSE" && retriesLeft > 0) {
      console.warn(`⚠️  Port ${PORT} in use. Retrying... (${retriesLeft})`);
      setTimeout(() => listenWithRetry(retriesLeft - 1), 750);
      return;
    }
    console.error("❌ Server failed to start:", err);
    process.exit(1);
  });

  server.listen(PORT, () => {
    console.log(`🚀 Server listening on PORT ${PORT}`);
  });
};

process.on("SIGINT", () => server.close(() => process.exit(0)));

app.use(
  cors({
    origin: corsOrigin === "*" ? true : corsOrigin.split(",").map((s) => s.trim()),
    credentials: true,
  })
);
app.use(express.json({ limit: "40kb" }));
app.use(express.urlencoded({ limit: "40kb", extended: true }));

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/v1/users", userRoutes);

const start = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.warn(
      "⚠️  MONGO_URI is not defined. Starting server in in-memory mode (users/history won't persist across restarts)."
    );
    listenWithRetry();
    return;
  }

  listenWithRetry();

  mongoose
    .connect(mongoUri, { serverSelectionTimeoutMS: 5000 })
    .then((connectionDb) => {
      console.log(`✅ MongoDB Connected: ${connectionDb.connection.host}`);
    })
    .catch((err) => {
      console.error(
        "❌ Failed to connect to MongoDB. Continuing in in-memory mode (users/history won't persist across restarts)."
      );
      console.error(err?.message || err);
    });
};

start();
