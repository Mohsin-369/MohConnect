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

## 🌐 Deployment Guide & Suggestions

Deploying a real-time WebRTC + WebSockets application requires choosing the right environment. Because WebSockets require a **persistent connection**, traditional serverless platforms (like Vercel or Netlify) **cannot host the backend server**.

Here are the recommended deployment combinations:

### Option A: Render (Free & Simplest - Full Stack)
[Render](https://render.com) allows hosting both static React sites and persistent Node.js servers under one dashboard.

#### 1. Deploy the Backend (Web Service)
- **Service Type:** Web Service
- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment Variables:**
  - `MONGO_URI`: *Your MongoDB connection string*
  - `CORS_ORIGIN`: *Your Frontend Render URL (e.g., `https://mohconnect.onrender.com`)*
  - `PORT`: `8000` (Render will automatically bind it)

#### 2. Deploy the Frontend (Static Site)
- **Service Type:** Static Site
- **Root Directory:** `frontend`
- **Build Command:** `npm install && npm run build`
- **Publish Directory:** `build`
- **Environment Variables:**
  - `REACT_APP_SERVER_URL`: *Your Backend Render Web Service URL (e.g., `https://mohconnect-api.onrender.com`)*

---

### Option B: Vercel (Frontend) + Railway (Backend) — *Highly Recommended*
For the best performance, host the frontend on Vercel's global edge network, and host the WebSocket backend on Railway's low-latency containers.

#### 1. Deploy Backend to Railway
- Log in to [Railway](https://railway.app), create a new project, and link your Github repository.
- Specify the root directory as `backend`. Railway will auto-detect the Node.js project.
- In **Variables**, add:
  - `MONGO_URI`: *Your MongoDB connection string*
  - `CORS_ORIGIN`: *Your Vercel deployment URL (e.g., `https://mohconnect.vercel.app`)*
  - `PORT`: `8000`
- Deploy, and copy your public Railway URL (e.g., `https://mohconnect-production.up.railway.app`).

#### 2. Deploy Frontend to Vercel
- Log in to [Vercel](https://vercel.com) and import your repository.
- Set the **Root Directory** to `frontend`.
- Vercel will automatically set the framework preset to `Create React App`.
- In **Environment Variables**, add:
  - `REACT_APP_SERVER_URL`: *Your Railway backend URL*
- Click **Deploy**. Vercel will build and serve your static React bundle.

---

### ⚠️ Critical Deployment Gotchas (Read Before Deploying!)

1. **HTTPS is Mandatory for WebRTC:** 
   Browsers block access to the camera and microphone (`navigator.mediaDevices.getUserMedia`) on unencrypted HTTP connections. You **must** access your app via `https://` in production. Both Vercel and Render automatically provide free SSL certificates.
2. **CORS Configuration:**
   Ensure your backend's `CORS_ORIGIN` matches the exact URL of your deployed frontend (including `https://` and without a trailing slash). Otherwise, your frontend will fail to connect to the signaling server.
3. **Render Spin-Up Delay:**
   If you are on Render's free tier, the backend web service will go to sleep after 15 minutes of inactivity. When a user first loads the app, it may take 50–90 seconds for the backend to spin back up.

---

## 📄 License
This project is licensed under the [ISC License](LICENSE). Developed by [mohsinmanzoor](https://github.com/mohsinmanzoor).