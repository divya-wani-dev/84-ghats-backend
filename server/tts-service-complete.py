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
from typing import Dict, Any
from datetime import datetime

from gtts import gTTS
from gtts.lang import tts_langs
from aiohttp import web
import aiohttp_cors

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Configuration
AUDIO_CACHE_DIR = Path("audio-cache")
MAX_CACHE_SIZE = 1000

class TTSService:
    def __init__(self, cache_dir: Path = AUDIO_CACHE_DIR):
        self.cache_dir = cache_dir
        self.cache_dir.mkdir(exist_ok=True)
        
    def generate_audio(self, text: str, language: str = 'en', slow: bool = False) -> str:
        """Generate audio file using gTTS"""
        try:
            # Create unique filename
            content_hash = str(uuid.uuid5(uuid.NAMESPACE_DNS, f"{text}{language}{slow}"))
            filename = f"{content_hash}.mp3"
            filepath = self.cache_dir / filename
            
            if filepath.exists():
                logger.info(f"Using cached audio: {filename}")
                return str(filepath)
            
            logger.info(f"Generating new audio: {filename}")
            tts = gTTS(text=text, lang=language, slow=slow)
            tts.save(str(filepath))
            
            return str(filepath)
            
        except Exception as e:
            logger.error(f"Error generating audio: {str(e)}")
            raise
    
    def get_supported_languages(self) -> Dict[str, str]:
        """Get list of supported languages"""
        return tts_langs()

# Global TTS service instance
tts_service = TTSService()

async def handle_tts_request(request: web.Request) -> web.Response:
    """Handle TTS generation request"""
    try:
        data = await request.json()
        text = data.get('text', '')
        language = data.get('language', 'en')
        slow = data.get('slow', False)
        
        if not text:
            return web.json_response({'error': 'Text is required'}, status=400)
        
        supported_langs = tts_service.get_supported_languages()
        if language not in supported_langs:
            return web.json_response(
                {'error': f'Unsupported language: {language}'}, 
                status=400
            )
        
        audio_path = tts_service.generate_audio(text, language, slow)
        audio_id = Path(audio_path).stem
        
        file_size = os.path.getsize(audio_path)
        
        return web.json_response({
            'success': True,
            'audioId': audio_id,
            'audioUrl': f'/audio-cache/{audio_id}.mp3',
            'duration': 0,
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

async def handle_ghat_audio_request(request: web.Request) -> web.Response:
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
        
        audio_path = tts_service.generate_audio(text, language)
        audio_id = Path(audio_path).stem
        
        file_size = os.path.getsize(audio_path)
        
        return web.json_response({
            'success': True,
            'audioId': audio_id,
            'audioUrl': f'/audio-cache/{audio_id}.mp3',
            'duration': 0,
            'fileSize': file_size
        })
        
    except Exception as e:
        logger.error(f"Ghat audio generation error: {str(e)}")
        return web.json_response(
            {'error': 'Failed to generate ghat audio'},
            status=500
        )

async def handle_cache_stats(request: web.Request) -> web.Response:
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

async def handle_clear_cache(request: web.Request) -> web.Response:
    """Clear the cache"""
    try:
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

def create_app() -> web.Application:
    """Create and configure the aiohttp application"""
    app = web.Application()
    
    # Configure CORS
    cors = aiohttp_cors.setup(app, defaults={
        "*": aiohttp_cors.ResourceOptions(
            allow_credentials=True,
            expose_headers="*",
            allow_headers="*",
            allow_methods="*"
        )
    })
    
    # Add routes
    app.router.add_post('/api/audio/tts', handle_tts_request)
    app.router.add_post('/api/audio/ghat/{ghatId}', handle_ghat_audio_request)
    app.router.add_get('/api/audio/cache/stats', handle_cache_stats)
    app.router.add_delete('/api/audio/cache', handle_clear_cache)
    
    # Serve static files
    app.router.add_static('/audio-cache', str(AUDIO_CACHE_DIR))
    
    # Configure CORS for all routes
    for route in list(app.router.routes()):
        cors.add(route)
    
    return app

if __name__ == '__main__':
    app = create_app()
    web.run_app(app, host='localhost', port=8080)
