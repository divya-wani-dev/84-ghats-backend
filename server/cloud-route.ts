// server/routes/cloudAudio.ts
import express from "express";
import { getAllAudioFiles } from "./getAudioFiles";

const router = express.Router();

// GET /api/cloud-audio/all
router.get("/all", async (req, res) => {
  try {
    const audioFiles = await getAllAudioFiles();
    res.json(audioFiles);
  } catch (err) {
    console.error("Cloudinary fetch error:", err);
    res.status(500).json({ message: "Failed to fetch audio content" });
  }
});

export default router;
