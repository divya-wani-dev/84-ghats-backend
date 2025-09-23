// server/getAudioFiles.ts
import cloudinary from "./cloudinary";

export const getAllAudioFiles = async () => {
  try {
    const result = await cloudinary.api.resources({
      resource_type: "video", // audio files are stored as video in Cloudinary
      type: "upload",
      max_results: 500,
      // prefix: "audio/",        // optional if you use a folder
    });

    const audioFiles = result.resources.map((file:any )=> ({
      public_id: file.public_id,
      url: file.secure_url,
      format: file.format,
    }));

    return audioFiles;
  } catch (error) {
    console.error("Error fetching audio:", error);
    return [];
  }
};
