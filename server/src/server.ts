import express, { Request, Response } from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";
import { Video } from "./models/video";
import ffmpeg from "fluent-ffmpeg";
import ffmpegPath from "@ffmpeg-installer/ffmpeg"; // ✅ npm-installed ffmpeg

// tell fluent-ffmpeg where to find the binary
ffmpeg.setFfmpegPath(ffmpegPath.path);

interface StreamSession {
  tmpPath: string;
  finalPath: string;
  filename: string;
  mimeType: string;
  size: number;
}

const app = express();
app.use(cors());
app.use(express.json());

const UPLOAD_DIR = path.join(__dirname, "../uploads");
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// 🧠 MongoDB
const MONGO_URI = "mongodb://localhost:27017/video_stream_app";
mongoose
  .connect(MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// 📦 REST APIs
app.get("/videos", async (_req: Request, res: Response) => {
  const list = await Video.find().sort({ createdAt: -1 }).lean();
  res.json(list);
});

app.get("/videos/:id/download", async (req: Request, res: Response) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) return res.status(404).send("Video not found");

    const filePath = video.convertedPath || video.path;
    res.download(filePath, path.basename(filePath));
  } catch (err) {
    console.error(err);
    res.status(500).send("Download error");
  }
});

// 🎬 Convert WebM → MP4 endpoint
app.post("/videos/:id/convert", async (req: Request, res: Response) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) return res.status(404).send("Video not found");

    const outputPath = video.path.replace(".webm", ".mp4");
    console.log("🚀 Starting conversion:", video.path);

    ffmpeg(video.path)
      .outputOptions(["-c:v libx264", "-preset veryfast"])
      .save(outputPath)
      .on("end", async () => {
        await Video.findByIdAndUpdate(video._id, { convertedPath: outputPath });
        console.log(`🎬 Converted: ${video.filename} → ${outputPath}`);
        res.json({ success: true, path: outputPath });
      })
      .on("error", (err) => {
        console.error("❌ FFmpeg error:", err);
        res.status(500).send("Conversion failed");
      });
  } catch (err) {
    console.error("❌ Conversion error:", err);
    res.status(500).send("Conversion error");
  }
});

// 🎥 Socket.IO Recording
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

const streams: Record<string, StreamSession> = {};

io.on("connection", (socket) => {
  console.log("🎥 Client connected:", socket.id);

  socket.on("startRecording", ({ filename }, callback) => {
    const id = uuidv4();
    const safeFilename = (filename || `recording_${Date.now()}.webm`).replace(
      /[^a-z0-9_.-]/gi,
      "_"
    );
    const tmpPath = path.join(UPLOAD_DIR, `${id}.webm.tmp`);
    const finalPath = path.join(UPLOAD_DIR, `${id}.webm`);
    fs.writeFileSync(tmpPath, Buffer.alloc(0));

    streams[id] = {
      tmpPath,
      finalPath,
      filename: safeFilename,
      mimeType: "video/webm",
      size: 0,
    };

    console.log(`🟢 Started session: ${id}`);
    callback({ sessionId: id });
  });

  socket.on("chunk", ({ sessionId, buffer }) => {
    const s = streams[sessionId];
    if (!s || !buffer) return;
    fs.appendFileSync(s.tmpPath, Buffer.from(buffer));
  });

  socket.on("stopRecording", async ({ sessionId }) => {
    const s = streams[sessionId];
    if (!s) return;

    fs.renameSync(s.tmpPath, s.finalPath);
    const stat = fs.statSync(s.finalPath);

    const videoDoc = await Video.create({
      sessionId,
      filename: s.filename,
      path: s.finalPath,
      size: stat.size,
      mimeType: s.mimeType,
    });

    delete streams[sessionId];
    console.log(`✅ Saved recording: ${s.filename}`);
    socket.emit("recordingStopped", { sessionId, videoId: videoDoc._id });
  });

  socket.on("disconnect", () => console.log("❌ Disconnected:", socket.id));
});

const PORT = 4000;
server.listen(PORT, () =>
  console.log(`🚀 Server running at http://localhost:${PORT}`)
);
