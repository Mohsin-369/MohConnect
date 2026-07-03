# 🚀 MohConnect — Full-Stack Video Conferencing Platform

[![React](https://img.shields.io/badge/Frontend-React%20%7C%20MUI%20%7C%20OGL-61dafb?logo=react&logoColor=black&style=for-the-badge)](https://react.dev)
[![Node.js](https://img.shields.io/badge/Backend-Node.js%20%7C%20Express-339933?logo=node.js&logoColor=white&style=for-the-badge)](https://nodejs.org)
[![Socket.io](https://img.shields.io/badge/RealTime-Socket.io-010101?logo=socket.io&logoColor=white&style=for-the-badge)](https://socket.io)
[![WebRTC](https://img.shields.io/badge/Streaming-WebRTC-333333?logo=webrtc&logoColor=white&style=for-the-badge)](https://webrtc.org)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB%20Atlas-47A248?logo=mongodb&logoColor=white&style=for-the-badge)](https://mongodb.com)

**MohConnect** is a cutting-edge, secure, and modern video conferencing web application. Built on top of WebRTC for peer-to-peer audio/video streaming, Socket.io for real-time signaling/chat, and React for a fluid, responsive UI. It features a stunning, WebGL-powered interactive Ferrofluid background for the login and landing pages to deliver a premium user experience.

---

## ✨ Features

- 📹 **Low-Latency WebRTC Video & Audio** — High-quality, direct peer-to-peer (mesh network) video and audio streaming.
- 🖥️ **Real-Time Screen Sharing** — Share your presentation, screen, or browser window with participants in one click.
- 💬 **In-Call Live Chat** — Dynamic chat overlay for text communication, powered by Socket.io, persisting throughout the meeting.
- 🌌 **Premium WebGL Ferrofluid Background** — A gorgeous, interactive fluid simulation canvas responsive to mouse drag and touch movements (powered by OGL).
- 🔐 **Secure Auth & Meeting History** — Sign up and log in to keep track of meeting histories (persisted to MongoDB Atlas, with automatic in-memory fallback).
- 🎛️ **Zoom-Like Host Controls**:
  - **Admit / Deny** entry requests (Waiting Room).
  - **Mute All** participants with a single action.
  - **Lock Room** to prevent new participants from joining.
  - **Remove Participants** directly from the panel.
- ✋ **Interactive Meeting Actions** — Raise hand to alert the host, and trigger instant emoji reactions (burst animations).

---

## 🛠️ Tech Stack

- **Frontend:** React 18, React Router v6, Material-UI (MUI v5) components, OGL (for WebGL ferrofluid rendering).
- **Backend:** Node.js, Express, Socket.io (WebSocket framework).
- **Real-Time Mesh Network:** WebRTC (PeerConnection mechanism for P2P streaming).
- **Database:** MongoDB (via Mongoose ODM) with automatic local in-memory fallback if no MongoDB URL is provided.

---

## 🏗️ System Architecture

```mermaid
graph TD
    A[React Client - Host] <-->|Signaling via Socket.io| B[Express & Socket.io Server]
    C[React Client - Peer] <-->|Signaling via Socket.io| B
    A <-->|Direct WebRTC P2P Stream| C
    B <-->|Meeting & User Data| D[MongoDB Atlas]
```

1. **Signaling:** WebRTC needs to know *how* to connect the peers. It uses Socket.io to swap network details (SDP offers/answers and ICE candidates) between the clients.
2. **Direct Connection:** Once signaling succeeds, the audio, video, and screen streams flow **directly** between peers (P2P mesh), bypassing the backend server to minimize latency.
3. **Fallback:** If a MongoDB connection is not configured, the backend dynamically falls back to an in-memory session manager, keeping the application completely functional.

---

## 🚀 Local Development

### 1. Clone & Install Dependencies

```bash
# Clone the repository
git clone <your-repository-url>
cd mohconnect

# Install Backend Dependencies
cd backend
npm install

# Install Frontend Dependencies
cd ../frontend
npm install
```

### 2. Configure Environment Variables

#### Backend (`backend/.env`)
Create a file named `.env` in the `backend/` directory:
```env
PORT=8000
MONGO_URI=your_mongodb_atlas_connection_string # Optional (starts in-memory if left blank)
CORS_ORIGIN=http://localhost:3000
```

#### Frontend (`frontend/.env`)
Create a file named `.env` in the `frontend/` directory:
```env
REACT_APP_SERVER_URL=http://localhost:8000
```

### 3. Run the Project

#### Start the Backend Server:
```bash
cd backend
npm run dev
```

#### Start the React Frontend:
```bash
cd frontend
npm start
```
Go to `http://localhost:3000` to start meeting!

---

## 🌐 How I Deploy & Host MohConnect

When deploying a real-time WebRTC and WebSocket app like MohConnect, choosing the right hosting environment is super important. Because WebSockets require a **persistent connection**, traditional serverless platforms (like Vercel or Netlify) **cannot run the backend Node/Socket.io server**.

Here are the hosting setups I recommend:

### Option A: Render (Easiest Full-Stack Setup)
I like Render because I can host both my React frontend and Node.js backend in one dashboard.

#### 1. Hosting my Backend (Web Service)
- **Service Type:** Web Service
- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment Variables:**
  - `MONGO_URI`: `your_mongodb_connection_string` (Replace this with your actual MongoDB Atlas connection string. Keep it secure!)
  - `CORS_ORIGIN`: `https://your-frontend-domain.onrender.com` (Use your actual frontend URL, without a trailing slash)
  - `PORT`: `8000` (Render binds to this automatically)

#### 2. Hosting my Frontend (Static Site)
- **Service Type:** Static Site
- **Root Directory:** `frontend`
- **Build Command:** `npm install && npm run build`
- **Publish Directory:** `build`
- **Environment Variables:**
  - `REACT_APP_SERVER_URL`: `https://your-backend-domain.onrender.com` (Your deployed Render backend URL)

---

### Option B: Vercel (Frontend) + Railway (Backend) — *My Personal Recommendation*
For optimal performance, I host my frontend on Vercel's global edge network and run the backend on Railway for low-latency WebSocket connections.

#### 1. Deploying the Backend to Railway
- I sign in to [Railway](https://railway.app), start a new project, and hook up this GitHub repository.
- I configure the root directory to `backend`. Railway automatically detects the Node.js project.
- In **Variables**, I set up:
  - `MONGO_URI`: `your_mongodb_connection_string` (Never commit your real database passwords to Git!)
  - `CORS_ORIGIN`: `https://mohconnect.vercel.app` (My Vercel frontend URL, no trailing slash)
  - `PORT`: `8000`
- I deploy and copy the public Railway domain generated for the backend (e.g. `https://mohconnect-backend.up.railway.app`).

#### 2. Deploying the Frontend to Vercel
- I import this repository on Vercel and set the **Root Directory** to `frontend`.
- Vercel automatically sets the framework preset to `Create React App`.
- In **Environment Variables**, I add:
  - `REACT_APP_SERVER_URL`: `https://mohconnect-backend.up.railway.app` (The Railway backend URL)
- I hit **Deploy** and let Vercel compile and host the static bundle.

---

### ⚠️ My Troubleshooting Tips & Critical Gotchas

If you get a **"Something went wrong"** message or connection issues, check these:

1. **The HTTPS/HTTP Mixed Content Block**
   If you host the frontend on a secure site (like `https://mohconnect.vercel.app`) but point the backend URL to `http://localhost:8000` or an unencrypted `http://` server, browsers will block all requests due to **Mixed Content Security**. You must run both locally over HTTP (e.g., `http://localhost:3000` and `http://localhost:8000`), or deploy both with secure `https://` URLs.
2. **CORS Credentials Configuration**
   By default, the server uses cookie/session credentials support. If your backend's `CORS_ORIGIN` is configured to `*` (wildcard) while `credentials: true` is set, browsers will block the API requests. I have patched this in the backend so it dynamically echoes back the incoming request origin (via `origin: true`) to satisfy credential requirements.
3. **HTTPS is Mandatory for Camera & Microphone Access**
   Chrome and Safari block microphone and camera permissions (`navigator.mediaDevices.getUserMedia`) on unsecured HTTP connections. You must access the production app via `https://` to speak or share video.
4. **Render Free Tier Sleep Mode**
   If you host the backend on Render's free tier, the service automatically sleeps after 15 minutes of inactivity. When someone first visits the site, it will take 50 to 90 seconds for the backend server to wake up and connect.

---

## 📄 License
This project is licensed under the [ISC License](LICENSE). Developed by [mohsinmanzoor](https://github.com/mohsinmanzoor).