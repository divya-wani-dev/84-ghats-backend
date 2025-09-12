import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import { fallbackTtsService } from './tts-fallback-service';

interface TTSServiceOptions {
  language?: string;
  speed?: number;
  voice?: string;
}

export class ServerTTSService {
  private static instance: ServerTTSService;
  private cache: Map<string, Buffer> = new Map();

  static getInstance(): ServerTTSService {
    if (!ServerTTSService.instance) {
      ServerTTSService.instance = new ServerTTSService();
    }
    return ServerTTSService.instance;
  }

  /**
   * Generate TTS audio using Google Translate TTS with fallback
   */
  async generateTTS(text: string, options: TTSServiceOptions = {}): Promise<Buffer> {
    const language = options.language || 'en';
    const speed = options.speed || 1.0;
    const voice = options.voice || 'default';

    const cacheKey = `${text}-${language}-${voice}-${speed}`;
    if (this.cache.has(cacheKey)) return this.cache.get(cacheKey)!;

    try {
      // Try Google TTS first
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(
        text
      )}&tl=${language}&client=tw-ob&ttsspeed=${speed}`;

      const response = await axios.get(url, {
        responseType: 'arraybuffer',
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Referer': 'https://translate.google.com/'
        },
        timeout: 10000
      });

      if (response.status !== 200) {
        throw new Error(`Google TTS failed: ${response.status}`);
      }

      const buffer = Buffer.from(response.data);
      this.cache.set(cacheKey, buffer);
      return buffer;
    } catch (error) {
      console.warn('Google TTS failed, using fallback:', error);
      
      // Use fallback synthetic audio
      const buffer = await fallbackTtsService.generateTTS(text, options);
      this.cache.set(cacheKey, buffer);
      return buffer;
    }
  }

  /**
   * Generate audio for a ghat description
   */
  async generateGhatAudio(
    ghatId: number,
    text: string,
    language: string = 'en'
  ): Promise<{ audioBuffer: Buffer; audioId: string }> {
    const audioBuffer = await this.generateTTS(text, { language });
    const audioId = uuidv4();
    return { audioBuffer, audioId };
  }

  /**
   * Clear cache
   */
  clearCache(): void {
    this.cache.clear();
  }

  /**
   * Get cache size
   */
  getCacheSize(): number {
    return this.cache.size;
  }
}

// Export singleton instance
export const ttsService = ServerTTSService.getInstance();

// Export standalone generateTTS function for compatibility
export async function generateTTS(
  text: string,
  options: TTSServiceOptions = {}
): Promise<Buffer> {
  return ttsService.generateTTS(text, options);
}
