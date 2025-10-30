<h1 align="center">🎥 Video Stream Recorder App (MERN + TypeScript, Without FFmpeg Merging)</h1>

<p align="center">
  <b>A modern real-time video recorder and storage app built with the MERN stack and TypeScript — handles video streaming, chunk merging, and downloads seamlessly without using FFmpeg for merging.</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Frontend-React-blue?style=for-the-badge&logo=react" />
  <img src="https://img.shields.io/badge/Backend-Node.js-green?style=for-the-badge&logo=node.js" />
  <img src="https://img.shields.io/badge/Database-MongoDB-brightgreen?style=for-the-badge&logo=mongodb" />
  <img src="https://img.shields.io/badge/Language-TypeScript-007ACC?style=for-the-badge&logo=typescript" />
  <img src="https://img.shields.io/badge/Socket.IO-Real%20Time-lightgrey?style=for-the-badge&logo=socket.io" />
</p>

---

## 🚀 Overview

This project allows users to **record webcam videos directly from their browser**, upload them to a Node.js backend in **real-time chunks via Socket.IO**, and store them safely on the server with MongoDB metadata.

Unlike traditional setups, this version **merges recorded video chunks directly using Node.js file streams** — no FFmpeg dependency required for combining video parts.

Perfect for demonstrating real-time media handling, browser-based video recording, and backend chunk processing.

---

## 🧩 Key Features

- 🎬 Record video + audio directly from the browser  
- ⚡ Real-time upload of video chunks using Socket.IO  
- 💾 Automatic merging of chunks on the server (no FFmpeg used)  
- 🗂️ Metadata storage in MongoDB  
- 🧠 Converts `.webm` → `.mp4` with optional FFmpeg API endpoint (optional, for conversion only)  
- 🎨 Elegant modern UI built with React + TypeScript  
- 📥 View and download saved recordings anytime  

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-------------|
| **Frontend** | React + TypeScript + Vite |
| **Backend** | Node.js + Express + Socket.IO |
| **Database** | MongoDB + Mongoose |
| **Video Handling** | Web APIs + Node Streams (No FFmpeg merging) |
| **Styling** | Modern inline styles + responsive layout |

---

---

## ⚙️ Setup & Run Locally

### 🧩 1️⃣ Clone the repository
```bash
git clone https://github.com/ImanSamantaCoder/video_stream_record_without_ffmpeg.git
cd video_stream_record_without_ffmpeg
🧩 2️⃣ Setup and start the backend
cd server
npm install
npm run dev


Server will start on http://localhost:4000

🧩 3️⃣ Setup and start the frontend
cd ../client
npm install
npm run dev


Frontend will run on http://localhost:5173
## 🏗️ Project Structure

