import { promises as fs } from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { storage } from './storage';
import { generateTTS } from './tts-service';
import { db } from './db';
import { audioContent } from '../shared/schema';
import { eq } from 'drizzle-orm';

const AUDIO_CACHE_DIR = path.join(process.cwd(), 'audio-cache');
const MAX_CACHE_SIZE = 1000; // Maximum number of cached files

// Ensure cache directory exists
async function ensureCacheDir() {
  try {
    await fs.access(AUDIO_CACHE_DIR);
  } catch {
    await fs.mkdir(AUDIO_CACHE_DIR, { recursive: true });
  }
}

// Clean old cache files if needed
async function cleanCache() {
  try {
    const files = await fs.readdir(AUDIO_CACHE_DIR);
    if (files.length > MAX_CACHE_SIZE) {
      // Sort by modification time and remove oldest
      const fileStats = await Promise.all(
        files.map(async (file) => {
          const stat = await fs.stat(path.join(AUDIO_CACHE_DIR, file));
          return { file, mtime: stat.mtime };
        })
      );
      
      fileStats.sort((a, b) => a.mtime.getTime() - b.mtime.getTime());
      const filesToDelete = fileStats.slice(0, files.length - MAX_CACHE_SIZE);
      
      await Promise.all(
        filesToDelete.map(({ file }) => 
          fs.unlink(path.join(AUDIO_CACHE_DIR, file))
        )
      );
    }
  } catch (error) {
    console.error('Cache cleanup error:', error);
  }
}

// Generate audio for a specific ghat
export async function generateGhatAudio(ghatId: number, options: {
  language?: string;
  voice?: string;
  speed?: number;
  format?: 'mp3' | 'wav';
} = {}) {
  await ensureCacheDir();
  
  const ghat = await storage.getGhatById(ghatId);
  if (!ghat) {
    throw new Error(`Ghat with ID ${ghatId} not found`);
  }

  const cacheKey = `${ghatId}_${options.language || 'en'}_${options.voice || 'default'}_${options.speed || 1}_${options.format || 'mp3'}`;
  const cacheFileName = `${cacheKey}.mp3`;
  const cacheFilePath = path.join(AUDIO_CACHE_DIR, cacheFileName);

  // Check if cached audio exists
  try {
    await fs.access(cacheFilePath);
    const stats = await fs.stat(cacheFilePath);
    return {
      audioUrl: `/audio-cache/${cacheFileName}`,
      cached: true,
      fileSize: stats.size,
      generatedAt: stats.mtime
    };
  } catch {
    // Audio not cached, generate new
  }

  // Generate audio content based on ghat data
  const textContent = generateGhatDescription(ghat, options.language || 'en');
  
  try {
    const audioBuffer = await generateTTS(textContent, {
      language: options.language || 'en',
      speed: options.speed || 1
    });

    // Save to cache
    await fs.writeFile(cacheFilePath, audioBuffer);
    
    // Clean cache if needed
    setTimeout(cleanCache, 1000);

    return {
      audioUrl: `/audio-cache/${cacheFileName}`,
      cached: false,
      fileSize: audioBuffer.length,
      generatedAt: new Date()
    };
  } catch (error) {
    console.error('Audio generation error:', error);
    throw new Error('Failed to generate audio');
  }
}

// Generate descriptive text for a ghat
function generateGhatDescription(ghat: any, language: string): string {
  const descriptions = {
    en: {
      intro: `Welcome to ${ghat.name}, one of the sacred ghats of Varanasi.`,
      description: ghat.description || `${ghat.name} is a significant ghat on the banks of the Ganges River.`,
      significance: ghat.significance || `This ghat holds special importance in Hindu tradition.`,
      tips: `Take your time to explore and absorb the spiritual atmosphere.`
    },
    hi: {
      intro: `${ghat.name} में आपका स्वागत है, वाराणसी के पवित्र घाटों में से एक।`,
      description: ghat.description || `${ghat.name} गंगा नदी के तट पर एक महत्वपूर्ण घाट है।`,
      significance: ghat.significance || `यह घाट हिंदू परंपरा में विशेष महत्व रखता है।`,
      tips: `आध्यात्मिक वातावरण का अनुभव करने के लिए समय लें।`
    }
  };

  const desc = descriptions[language as keyof typeof descriptions] || descriptions.en;
  return `${desc.intro} ${desc.description} ${desc.significance} ${desc.tips}`;
}

// Get audio generation status
export async function getAudioStatus(ghatId: number) {
  const ghat = await storage.getGhatById(ghatId);
  if (!ghat) {
    return null;
  }

  return {
    ghatId,
    ghatName: ghat.name,
    hasAudio: true,
    availableLanguages: ['en', 'hi'],
    lastGenerated: new Date()
  };
}

// Delete cached audio for a ghat
export async function deleteGhatAudio(ghatId: number) {
  try {
    const files = await fs.readdir(AUDIO_CACHE_DIR);
    const ghatFiles = files.filter(file => file.startsWith(`${ghatId}_`));
    
    await Promise.all(
      ghatFiles.map(file => 
        fs.unlink(path.join(AUDIO_CACHE_DIR, file))
      )
    );
    
    return { deleted: ghatFiles.length };
  } catch (error) {
    console.error('Delete audio error:', error);
    throw new Error('Failed to delete cached audio');
  }
}

// Store audio metadata
export async function storeAudioMetadata(audioId: string, metadata: any) {
  await db.insert(audioContent).values({
    id: audioId,
    ghatId: metadata.ghatId,
    language: metadata.language || 'en',
    title: metadata.title || 'Audio Content',
    audioUrl: metadata.audioUrl || '',
    transcript: metadata.transcript || '',
    duration: metadata.duration || 0,
    fileSize: metadata.fileSize || 0,
    narrator: metadata.narrator || 'default',
    audio_file_path: metadata.audio_file_path || ''  
  });
}

// Get audio by ID
export async function getAudio(audioId: string): Promise<Buffer | null> {
  const result = await db.select().from(audioContent).where({ id: audioId }).limit(1);
  const metadata = result[0];
  
  if (!metadata) {
    return null;
  }

  try {
    // Since we don't have filePath in the schema, we'll use audioUrl to determine the file path
    const fileName = `${audioId}.mp3`;
    const filePath = path.join(AUDIO_CACHE_DIR, fileName);
    return await fs.readFile(filePath);
  } catch {
    return null;
  }
}

// Get cache statistics
export async function getCacheStats() {
  const result = await db.select().from(audioContent);
  const totalFiles = result.length;
  const totalSize = result.reduce((sum, item) => sum + (item.fileSize || 0), 0);
  
  return {
    totalFiles,
    cacheSize: totalSize,
    timestamp: new Date().toISOString()
  };
}

// Clear all cached audio
export async function clearCache() {
  try {
    await fs.rmdir(AUDIO_CACHE_DIR, { recursive: true });
    await fs.mkdir(AUDIO_CACHE_DIR, { recursive: true });
    await db.delete(audioContent);
    return { cleared: true };
  } catch (error) {
    console.error('Cache clear error:', error);
    throw new Error('Failed to clear cache');
  }
}

// Main audio service object
export const audioService = {
  storeAudioMetadata,
  getAudio,
  getCacheStats,
  clearCache,
  generateGhatAudio,
  getAudioStatus,
  deleteGhatAudio
};
