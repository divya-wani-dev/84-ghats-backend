#!/usr/bin/env python3
"""
Python TTS Service using gTTS (Google Text-to-Speech)
This service provides text-to-speech functionality using Google's TTS API
"""

import os
import uuid
import json
import logging
from pathlib import Path
from typing import Dict, Any, Optional
from datetime import datetime
import tempfile
import asyncio
from concurrent.futures import ThreadPoolExecutor
import threading
import time

from gtts import gTTS
from gtts.lang import tts_langs
import aiofiles
from aiohttp import web, web_request
import aiohttp_cors

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Configuration
AUDIO_CACHE_DIR = Path("audio-cache")
MAX_CACHE_SIZE = 1000  # Maximum number of files to keep in cache
CLEANUP_INTERVAL = 3600  # Cache cleanup interval in seconds (1 hour)

class TTSService:
    def __init__(self, cache_dir: Path = AUDIO_CACHE_DIR):
        self.cache_dir = cache_dir
        self.cache_dir.mkdir(exist_ok=True)
        self.executor = ThreadPoolExecutor(max_workers=4)
        self.last_cleanup = time.time()
        
    def generate_audio(self, text: str, language: str = 'en', slow: bool = False) -> str:
        """Generate audio file using gTTS"""
        try:
            # Create unique filename based on text content and parameters
            content_hash = str(uuid.uuid5(uuid.NAMESPACE_DNS, f"{text}{language}{slow}"))
            filename = f"{content_hash}.mp3"
            filepath = self.cache_dir / filename
            
            # Check if file already exists in cache
            if filepath.exists():
                logger.info(f"Using cached audio: {filename}")
                return str(filepath)
            
            # Generate new audio
            logger.info(f"Generating new audio: {filename}")
            tts = gTTS(text=text, lang=language, slow=slow)
            tts.save(str(filepath))
            
            # Schedule cache cleanup if needed
            self._schedule_cleanup()
            
            return str(filepath)
            
        except Exception as e:
            logger.error(f"Error generating audio: {str(e)}")
            raise
    
    def get_supported_languages(self) -> Dict[str, str]:
        """Get list of supported languages"""
        return tts_langs()
    
    def _schedule_cleanup(self):
        """Clean up old cache files if needed"""
        current_time = time.time()
        if current_time - self.last_cleanup > CLEANUP_INTERVAL:
            self.last_cleanup = current_time
            threading.Thread(target=self._cleanup_cache, daemon=True).start()
    
    def _cleanup_cache(self):
        """Remove oldest files if cache is too large"""
        try:
            files = list(self.cache_dir.glob("*.mp3"))
            if len(files) > MAX_CACHE_SIZE:
                # Sort by modification time (oldest first)
                files.sort(key=lambda f: f.stat().st_mtime)
                
                # Remove oldest files
                files_to_remove = files[MAX_CACHE_SIZE // 2:]  # Remove half of files
                for file in files_to_remove:
                    try:
                        file.unlink()
                        logger.info(f"Removed old cache file: {file.name}")
                    except Exception as e:
                        logger.warning(f"Failed to remove cache file {file.name}: {e}")
                        
        except Exception as e:
            logger.error(f"Error during cache cleanup: {e}")

# Global TTS service instance
tts_service = TTSService()

async def handle_tts_request(request: web_request.Request) -> web.Response:
    """Handle TTS generation request"""
    try:
        data = await request.json()
        text = data.get('text', '')
        language = data.get('language', 'en')
        slow = data.get('slow', False)
        
        if not text:
            return web.json_response(
                {'error': 'Text is required'}, 
                status=400
            )
        
        # Validate language
        supported_langs = tts_service.get_supported_languages()
        if language not in supported_langs:
            return web.json_response(
                {'error': f'Unsupported language: {language}'},
                status=400
            )
        
        # Generate audio
        audio_path = tts_service.generate_audio(text, language, slow)
        audio_id = Path(audio_path).stem
        
        # Get file info
        file_size = os.path.getsize(audio_path)
        duration = 0  # gTTS doesn't provide duration, we'll estimate
        
        return web.json_response({
            'success': True,
            'audioId': audio_id,
            'audioUrl': f'/audio-cache/{audio_id}.mp3',
            'duration': duration,
            'fileSize': file_size,
            'format': 'mp3',
            'language': language,
            'transcript': text
        })
        
    except Exception as e:
        logger.error(f"TTS generation error: {str(e)}")
        return web.json_response(
            {'error': 'Failed to generate TTS audio'},
            status=500
        )

async def handle_ghat_audio_request(request: web_request.Request) -> web.Response:
    """Handle ghat audio generation request"""
    try:
        ghat_id = request.match_info.get('ghatId')
        data = await request.json()
        text = data.get('transcript', '')
        language = data.get('language', 'en')
        
        if not text:
            return web.json_response(
                {'error': 'Transcript is required'},
                status=400
            )
        
        # Generate audio
        audio_path = tts_service.generate_audio(text, language)
        audio_id = Path(audio_path).stem
        
        # Get file info
        file_size = os.path.getsize(audio_path)
        
        return web.json_response({
            'success': True,
            'audioId': audio_id,
            'audioUrl': f'/audio-cache/{audio_id}.mp3',
            'duration': 0,  # gTTS doesn't provide duration
            'fileSize': file_size
        })
        
    except Exception as e:
        logger.error(f"Ghat audio generation error: {str(e)}")
        return web.json_response(
            {'error': 'Failed to generate ghat audio'},
            status=500
        )

async def handle_cache_stats(request: web_request.Request) -> web.Response:
    """Get cache statistics"""
    try:
        files = list(tts_service.cache_dir.glob("*.mp3"))
        stats = {
            'cacheSize': len(files),
            'timestamp': datetime.now().isoformat()
        }
        return web.json_response(stats)
    except Exception as e:
        logger.error(f"Cache stats error: {str(e)}")
        return web.json_response(
            {'error': 'Failed to get cache stats'},
            status=500
        )

async def handle_clear_cache(request: web_request.Request) -> web.Response:
    """Clear the cache"""
    try:
        # Remove all files in cache directory
        for file in tts_service.cache_dir.glob("*.mp3"):
            try:
                file.unlink()
            except Exception as e:
                logger.warning(f"Failed to remove {file.name}: {e}")
        
        return web.json_response({'message': 'Cache cleared successfully'})
    except Exception as e:
        logger.error(f"Cache clear error: {str(e)}")
        return web.json_response(
            {'error': 'Failed to clear cache'},
            status=500
        )

async def handle_get_audio_by_id(request: web_request.Request)
