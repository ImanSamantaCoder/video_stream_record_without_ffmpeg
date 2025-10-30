import mongoose, { Schema, Document } from "mongoose";

export interface IVideo extends Document {
  sessionId: string;
  filename: string;
  path: string;
  convertedPath?: string;
  size: number;
  mimeType: string;
  createdAt: Date;
  updatedAt: Date;
}

// 🎥 Video Schema
const videoSchema = new Schema<IVideo>(
  {
    sessionId: { type: String, required: true },
    filename: { type: String, required: true },
    path: { type: String, required: true },
    convertedPath: { type: String }, // stores .mp4 path after conversion
    size: { type: Number, required: true },
    mimeType: { type: String, default: "video/webm" },
  },
  { timestamps: true }
);

export const Video = mongoose.model<IVideo>("Video", videoSchema);
